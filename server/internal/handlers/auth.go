package handlers

import (
	"crypto/rand"
	"encoding/hex"
	"net/http"
	"strings"
	"time"

	"github.com/ary21/tasaf-kids/server/internal/config"
	"github.com/ary21/tasaf-kids/server/internal/middleware"
	"github.com/ary21/tasaf-kids/server/internal/models"
	"github.com/ary21/tasaf-kids/server/internal/services"
	"github.com/gin-gonic/gin"
	"golang.org/x/crypto/bcrypt"
	"gorm.io/gorm"
)

type AuthHandler struct {
	DB         *gorm.DB
	JWT        *services.JWTService
	Config     *config.Config
	LoginGuard *middleware.LoginAttemptGuard
}

func generateReferralCode(username string) string {
	b := make([]byte, 3)
	_, _ = rand.Read(b)
	prefix := strings.ToUpper(username)
	if len(prefix) > 4 {
		prefix = prefix[:4]
	}
	return prefix + "-" + strings.ToUpper(hex.EncodeToString(b))
}

func (h *AuthHandler) Register(c *gin.Context) {
	var req struct {
		Email        string `json:"email" binding:"required,email"`
		Password     string `json:"password" binding:"required,min=8"`
		Username     string `json:"username" binding:"required,min=3"`
		ChildName    string `json:"child_name"`
		ChildAvatar  string `json:"child_avatar"`
		ReferralCode string `json:"referral_code"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Format email tidak valid atau password minimal 8 karakter"})
		return
	}

	email := strings.ToLower(strings.TrimSpace(req.Email))

	var exists models.User
	if err := h.DB.Where("email = ?", email).First(&exists).Error; err == nil {
		c.JSON(http.StatusConflict, gin.H{"error": "email already registered"})
		return
	}

	hash, err := bcrypt.GenerateFromPassword([]byte(req.Password), 10)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to hash password"})
		return
	}

	role := "user"
	if h.Config != nil && strings.EqualFold(email, h.Config.AdminEmail) {
		role = "admin"
	}

	now := time.Now()
	user := models.User{
		Email:        email,
		PasswordHash: string(hash),
		Username:     strings.TrimSpace(req.Username),
		Role:         role,
		ReferralCode: generateReferralCode(req.Username),
		LastLoginAt:  &now,
	}

	subTier := "free"
	var subStart, subExp *time.Time

	// Optional referral code bonus (+14 days premium trial for both!)
	if strings.TrimSpace(req.ReferralCode) != "" {
		var referrer models.User
		code := strings.ToUpper(strings.TrimSpace(req.ReferralCode))
		if err := h.DB.Where("referral_code = ?", code).First(&referrer).Error; err == nil {
			user.ReferredBy = code
			subTier = "premium"
			exp := now.Add(14 * 24 * time.Hour)
			subStart = &now
			subExp = &exp

			// Reward referrer with +14 days premium
			var refSub models.Subscription
			if err := h.DB.Where("user_id = ?", referrer.ID).First(&refSub).Error; err == nil {
				base := now
				if refSub.ExpiresAt != nil && refSub.ExpiresAt.After(now) {
					base = *refSub.ExpiresAt
				}
				newRefExp := base.Add(14 * 24 * time.Hour)
				h.DB.Model(&refSub).Updates(map[string]interface{}{
					"tier":       "premium",
					"status":     "active",
					"expires_at": newRefExp,
				})
			}
		}
	}

	if err := h.DB.Create(&user).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to create user"})
		return
	}

	sub := models.Subscription{
		UserID:    user.ID,
		Tier:      subTier,
		Status:    "active",
		StartedAt: subStart,
		ExpiresAt: subExp,
	}
	h.DB.Create(&sub)

	childName := strings.TrimSpace(req.ChildName)
	if childName == "" {
		childName = user.Username
	}
	childAvatar := strings.TrimSpace(req.ChildAvatar)
	if childAvatar == "" {
		childAvatar = "default"
	}
	child := models.ChildProfile{
		ParentID: user.ID,
		Name:     childName,
		Avatar:   childAvatar,
		Age:      7,
	}
	h.DB.Create(&child)

	access, refresh, err := h.JWT.GenerateTokenPair(user.ID, user.Role)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to generate token"})
		return
	}

	c.JSON(http.StatusCreated, gin.H{
		"user":          user,
		"children":      []models.ChildProfile{child},
		"subscription":  sub,
		"token":         access,
		"refresh_token": refresh,
	})
}

func (h *AuthHandler) Login(c *gin.Context) {
	var req struct {
		Email    string `json:"email" binding:"required,email"`
		Password string `json:"password" binding:"required"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Format email atau password tidak valid"})
		return
	}

	email := strings.ToLower(strings.TrimSpace(req.Email))
	guardKey := email + "|" + c.ClientIP()

	if h.LoginGuard != nil && h.LoginGuard.IsLocked(guardKey) {
		c.JSON(http.StatusTooManyRequests, gin.H{
			"error": "Terlalu banyak percobaan gagal. Akun dikunci sementara selama 15 menit.",
		})
		return
	}

	var user models.User
	if err := h.DB.Where("email = ?", email).First(&user).Error; err != nil {
		if h.LoginGuard != nil {
			h.LoginGuard.RecordFailure(guardKey)
		}
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Email atau password salah"})
		return
	}

	if err := bcrypt.CompareHashAndPassword([]byte(user.PasswordHash), []byte(req.Password)); err != nil {
		if h.LoginGuard != nil {
			h.LoginGuard.RecordFailure(guardKey)
		}
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Email atau password salah"})
		return
	}

	if h.LoginGuard != nil {
		h.LoginGuard.Reset(guardKey)
	}

	now := time.Now()
	h.DB.Model(&user).Update("last_login_at", now)

	var children []models.ChildProfile
	h.DB.Where("parent_id = ?", user.ID).Order("created_at ASC").Find(&children)

	var sub models.Subscription
	if err := h.DB.Where("user_id = ?", user.ID).First(&sub).Error; err == nil {
		if sub.Tier == "premium" && !sub.IsActivePremium() {
			sub.Tier = "free"
			sub.Status = "expired"
			h.DB.Save(&sub)
		}
	}

	access, refresh, err := h.JWT.GenerateTokenPair(user.ID, user.Role)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to generate token"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"user":          user,
		"children":      children,
		"subscription":  sub,
		"token":         access,
		"refresh_token": refresh,
	})
}

func (h *AuthHandler) RefreshToken(c *gin.Context) {
	var req struct {
		RefreshToken string `json:"refresh_token" binding:"required"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "refresh_token required"})
		return
	}

	claims, err := h.JWT.ValidateToken(req.RefreshToken, "refresh")
	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "invalid or expired refresh token"})
		return
	}

	var user models.User
	if err := h.DB.First(&user, "id = ?", claims.UserID).Error; err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "user not found"})
		return
	}

	access, refresh, err := h.JWT.GenerateTokenPair(user.ID, user.Role)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to generate token"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"token":         access,
		"refresh_token": refresh,
	})
}

func (h *AuthHandler) Me(c *gin.Context) {
	userID := c.GetString("userID")
	var user models.User
	if err := h.DB.First(&user, "id = ?", userID).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "user not found"})
		return
	}
	var children []models.ChildProfile
	h.DB.Where("parent_id = ?", userID).Order("created_at ASC").Find(&children)

	var sub models.Subscription
	h.DB.Where("user_id = ?", userID).First(&sub)
	if sub.Tier == "premium" && !sub.IsActivePremium() {
		sub.Tier = "free"
		sub.Status = "expired"
		h.DB.Save(&sub)
	}

	c.JSON(http.StatusOK, gin.H{
		"user":         user,
		"children":     children,
		"subscription": sub,
	})
}

func (h *AuthHandler) Logout(c *gin.Context) {
	c.JSON(http.StatusOK, gin.H{"message": "logged out"})
}
