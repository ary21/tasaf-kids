package handlers

import (
	"bytes"
	"crypto/sha512"
	"encoding/base64"
	"encoding/hex"
	"encoding/json"
	"fmt"
	"net/http"
	"strings"
	"time"

	"github.com/ary21/tasaf-kids/server/internal/config"
	"github.com/ary21/tasaf-kids/server/internal/models"
	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

const MonthlyPriceIDR = 14000

type SubscriptionHandler struct {
	DB     *gorm.DB
	Config *config.Config
}

func (h *SubscriptionHandler) GetMySubscription(c *gin.Context) {
	userID := c.GetString("userID")

	var sub models.Subscription
	if err := h.DB.Where("user_id = ?", userID).First(&sub).Error; err != nil {
		sub = models.Subscription{
			UserID: userID,
			Tier:   "free",
			Status: "active",
		}
		h.DB.Create(&sub)
	}

	if sub.Tier == "premium" && !sub.IsActivePremium() {
		sub.Tier = "free"
		sub.Status = "expired"
		h.DB.Save(&sub)
	}

	daysRemaining := 0
	expiringSoon := false
	if sub.IsActivePremium() && sub.ExpiresAt != nil {
		daysRemaining = int(time.Until(*sub.ExpiresAt).Hours()/24) + 1
		if daysRemaining <= 3 {
			expiringSoon = true
		}
	}

	var user models.User
	h.DB.First(&user, "id = ?", userID)

	c.JSON(http.StatusOK, gin.H{
		"subscription":   sub,
		"is_premium":     sub.IsActivePremium(),
		"days_remaining": daysRemaining,
		"expiring_soon":  expiringSoon,
		"price_idr":      MonthlyPriceIDR,
		"referral_code":  user.ReferralCode,
	})
}

func (h *SubscriptionHandler) InitiateUpgrade(c *gin.Context) {
	userID := c.GetString("userID")
	var user models.User
	if err := h.DB.First(&user, "id = ?", userID).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "user not found"})
		return
	}

	orderID := fmt.Sprintf("TASAF-%s-%d", userID[:8], time.Now().Unix())

	var sub models.Subscription
	if err := h.DB.Where("user_id = ?", userID).First(&sub).Error; err != nil {
		sub = models.Subscription{UserID: userID, Tier: "free", Status: "pending"}
		h.DB.Create(&sub)
	}
	sub.OrderID = orderID
	h.DB.Save(&sub)

	// If Midtrans Server Key is configured, create a live/sandbox Snap token
	if h.Config != nil && strings.TrimSpace(h.Config.MidtransServerKey) != "" {
		snapURL := "https://app.sandbox.midtrans.com/snap/v1/transactions"
		if h.Config.MidtransEnv == "production" {
			snapURL = "https://app.midtrans.com/snap/v1/transactions"
		}

		payload := map[string]interface{}{
			"transaction_details": map[string]interface{}{
				"order_id":     orderID,
				"gross_amount": MonthlyPriceIDR,
			},
			"customer_details": map[string]interface{}{
				"first_name": user.Username,
				"email":      user.Email,
			},
			"item_details": []map[string]interface{}{
				{
					"id":       "tasaf_premium_monthly",
					"price":    MonthlyPriceIDR,
					"quantity": 1,
					"name":     "Tasaf Kids Premium (30 Hari)",
				},
			},
		}
		bodyBytes, _ := json.Marshal(payload)
		req, _ := http.NewRequest(http.MethodPost, snapURL, bytes.NewReader(bodyBytes))
		authToken := base64.StdEncoding.EncodeToString([]byte(h.Config.MidtransServerKey + ":"))
		req.Header.Set("Authorization", "Basic "+authToken)
		req.Header.Set("Content-Type", "application/json")
		req.Header.Set("Accept", "application/json")

		client := &http.Client{Timeout: 10 * time.Second}
		resp, err := client.Do(req)
		if err == nil && resp != nil {
			defer resp.Body.Close()
			var snapResp map[string]interface{}
			_ = json.NewDecoder(resp.Body).Decode(&snapResp)
			if resp.StatusCode >= 200 && resp.StatusCode < 300 {
				c.JSON(http.StatusOK, gin.H{
					"mode":         h.Config.MidtransEnv,
					"order_id":     orderID,
					"amount_idr":   MonthlyPriceIDR,
					"snap_token":   snapResp["token"],
					"redirect_url": snapResp["redirect_url"],
				})
				return
			}
		}
	}

	// Local / Sandbox simulation mode when Midtrans key is not set yet
	c.JSON(http.StatusOK, gin.H{
		"mode":         "sandbox_simulation",
		"order_id":     orderID,
		"amount_idr":   MonthlyPriceIDR,
		"snap_token":   "SIM-SNAP-" + orderID,
		"redirect_url": "",
		"message":      "Mode simulasi sandbox aktif (set MIDTRANS_SERVER_KEY di .env untuk Midtrans Snap asli)",
	})
}

func (h *SubscriptionHandler) HandleWebhook(c *gin.Context) {
	var payload struct {
		OrderID           string `json:"order_id" binding:"required"`
		TransactionStatus string `json:"transaction_status" binding:"required"`
		FraudStatus       string `json:"fraud_status"`
		StatusCode        string `json:"status_code"`
		GrossAmount       string `json:"gross_amount"`
		TransactionID     string `json:"transaction_id"`
		SignatureKey      string `json:"signature_key"`
	}

	if err := c.ShouldBindJSON(&payload); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid webhook payload"})
		return
	}

	// Verify Midtrans SHA-512 signature when MIDTRANS_SERVER_KEY is configured
	if h.Config != nil && strings.TrimSpace(h.Config.MidtransServerKey) != "" {
		raw := payload.OrderID + payload.StatusCode + payload.GrossAmount + h.Config.MidtransServerKey
		sum := sha512.Sum512([]byte(raw))
		expectedSig := hex.EncodeToString(sum[:])
		if !strings.EqualFold(expectedSig, payload.SignatureKey) {
			c.JSON(http.StatusForbidden, gin.H{"error": "invalid signature"})
			return
		}
	}

	var sub models.Subscription
	if err := h.DB.Where("order_id = ?", payload.OrderID).First(&sub).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "order not found"})
		return
	}

	now := time.Now()
	status := strings.ToLower(payload.TransactionStatus)

	if status == "settlement" || (status == "capture" && payload.FraudStatus != "challenge") {
		base := now
		if sub.IsActivePremium() && sub.ExpiresAt != nil && sub.ExpiresAt.After(now) {
			base = *sub.ExpiresAt
		}
		exp := base.Add(30 * 24 * time.Hour)
		sub.Tier = "premium"
		sub.Status = "active"
		sub.StartedAt = &now
		sub.ExpiresAt = &exp
		if payload.TransactionID != "" {
			sub.PaymentID = payload.TransactionID
		} else {
			sub.PaymentID = "PAY-" + payload.OrderID
		}
		h.DB.Save(&sub)
	} else if status == "cancel" || status == "deny" || status == "expire" {
		if !sub.IsActivePremium() {
			sub.Status = "failed"
			h.DB.Save(&sub)
		}
	}

	c.JSON(http.StatusOK, gin.H{
		"status":       "ok",
		"subscription": sub,
	})
}

func (h *SubscriptionHandler) Cancel(c *gin.Context) {
	userID := c.GetString("userID")
	var sub models.Subscription
	if err := h.DB.Where("user_id = ?", userID).First(&sub).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "subscription not found"})
		return
	}

	sub.Status = "cancelled"
	h.DB.Save(&sub)

	c.JSON(http.StatusOK, gin.H{
		"message":      "Perpanjangan otomatis dibatalkan. Akses premium tetap berlaku hingga masa aktif berakhir.",
		"subscription": sub,
	})
}
