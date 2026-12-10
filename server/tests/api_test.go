package tests

import (
	"bytes"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"testing"
	"time"

	"github.com/ary21/tasaf-kids/server/internal/config"
	"github.com/ary21/tasaf-kids/server/internal/db"
	"github.com/ary21/tasaf-kids/server/internal/models"
	"github.com/ary21/tasaf-kids/server/internal/router"
	"github.com/gin-gonic/gin"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
	"gorm.io/gorm"
)

func setupTestApp(t *testing.T) (*router.AppDependencies, *gorm.DB) {
	t.Helper()
	gin.SetMode(gin.TestMode)

	cfg := &config.Config{
		Port:          "8080",
		AppEnv:        "test",
		DBDriver:      "sqlite",
		SQLitePath:    ":memory:",
		JWTSecret:     "test-secret-key-256-bit",
		JWTExpiry:     time.Hour,
		RefreshExpiry: 24 * time.Hour,
		AdminEmail:    "admin@tasaf-kids.app",
		CORSOrigins:   []string{"*"},
	}

	database, err := db.Connect(cfg)
	require.NoError(t, err)
	require.NoError(t, db.SeedDefaultLevels(database))

	deps := router.Setup(database, cfg)
	return deps, database
}

func doJSON(engine *gin.Engine, method, path string, body interface{}, token string) *httptest.ResponseRecorder {
	var reader *bytes.Reader
	if body != nil {
		b, _ := json.Marshal(body)
		reader = bytes.NewReader(b)
	} else {
		reader = bytes.NewReader([]byte{})
	}
	req := httptest.NewRequest(method, path, reader)
	req.Header.Set("Content-Type", "application/json")
	if token != "" {
		req.Header.Set("Authorization", "Bearer "+token)
	}
	w := httptest.NewRecorder()
	engine.ServeHTTP(w, req)
	return w
}

func TestRegisterAndLoginFlow(t *testing.T) {
	deps, _ := setupTestApp(t)

	t.Run("successful registration creates user, free subscription, and default child profile", func(t *testing.T) {
		w := doJSON(deps.Engine, "POST", "/v1/auth/register", map[string]string{
			"email":      "budi@example.com",
			"password":   "securepass123",
			"username":   "Pak Budi",
			"child_name": "Raka",
		}, "")

		assert.Equal(t, http.StatusCreated, w.Code)

		var resp map[string]interface{}
		require.NoError(t, json.Unmarshal(w.Body.Bytes(), &resp))
		assert.NotEmpty(t, resp["token"])
		assert.NotEmpty(t, resp["refresh_token"])

		sub := resp["subscription"].(map[string]interface{})
		assert.Equal(t, "free", sub["tier"])

		children := resp["children"].([]interface{})
		assert.Len(t, children, 1)
		assert.Equal(t, "Raka", children[0].(map[string]interface{})["name"])
	})

	t.Run("duplicate email returns 409", func(t *testing.T) {
		w := doJSON(deps.Engine, "POST", "/v1/auth/register", map[string]string{
			"email":    "budi@example.com",
			"password": "securepass123",
			"username": "Budi2",
		}, "")
		assert.Equal(t, http.StatusConflict, w.Code)
	})

	t.Run("invalid email or short password returns 400", func(t *testing.T) {
		w1 := doJSON(deps.Engine, "POST", "/v1/auth/register", map[string]string{
			"email":    "not-an-email",
			"password": "securepass123",
			"username": "User",
		}, "")
		assert.Equal(t, http.StatusBadRequest, w1.Code)

		w2 := doJSON(deps.Engine, "POST", "/v1/auth/register", map[string]string{
			"email":    "valid@example.com",
			"password": "short",
			"username": "User",
		}, "")
		assert.Equal(t, http.StatusBadRequest, w2.Code)
	})

	t.Run("login and refresh token succeed", func(t *testing.T) {
		w := doJSON(deps.Engine, "POST", "/v1/auth/login", map[string]string{
			"email":    "budi@example.com",
			"password": "securepass123",
		}, "")
		assert.Equal(t, http.StatusOK, w.Code)

		var loginResp map[string]interface{}
		_ = json.Unmarshal(w.Body.Bytes(), &loginResp)
		refreshToken := loginResp["refresh_token"].(string)

		wRef := doJSON(deps.Engine, "POST", "/v1/auth/refresh", map[string]string{
			"refresh_token": refreshToken,
		}, "")
		assert.Equal(t, http.StatusOK, wRef.Code)
	})

	t.Run("brute-force guard locks after 5 wrong password attempts", func(t *testing.T) {
		for i := 0; i < 5; i++ {
			w := doJSON(deps.Engine, "POST", "/v1/auth/login", map[string]string{
				"email":    "budi@example.com",
				"password": "wrongpassword",
			}, "")
			assert.Equal(t, http.StatusUnauthorized, w.Code)
		}
		wLocked := doJSON(deps.Engine, "POST", "/v1/auth/login", map[string]string{
			"email":    "budi@example.com",
			"password": "securepass123",
		}, "")
		assert.Equal(t, http.StatusTooManyRequests, wLocked.Code)
	})
}

func TestChildrenGameSyncAndLeaderboard(t *testing.T) {
	deps, _ := setupTestApp(t)

	reg := doJSON(deps.Engine, "POST", "/v1/auth/register", map[string]string{
		"email":      "ibu@example.com",
		"password":   "password123",
		"username":   "Ibu Sari",
		"child_name": "Alya",
	}, "")
	require.Equal(t, http.StatusCreated, reg.Code)

	var regData map[string]interface{}
	_ = json.Unmarshal(reg.Body.Bytes(), &regData)
	token := regData["token"].(string)
	children := regData["children"].([]interface{})
	childID := children[0].(map[string]interface{})["id"].(string)

	// Free tier cannot add 2nd child profile
	w2ndChild := doJSON(deps.Engine, "POST", "/v1/children", map[string]interface{}{
		"name":   "Adik",
		"avatar": "cat",
	}, token)
	assert.Equal(t, http.StatusForbidden, w2ndChild.Code)

	// Sync progress for AR and Logic Quest 3D missions
	wSync := doJSON(deps.Engine, "POST", "/v1/game/progress/"+childID+"/sync", map[string]interface{}{
		"items": []map[string]interface{}{
			{"mission_id": "m1_1", "world_id": "world_1", "module": "ar", "score": 30, "stars": 3},
			{"mission_id": "lq_1_1", "world_id": "unit_1", "module": "logic_quest", "score": 50, "stars": 2},
		},
	}, token)
	require.Equal(t, http.StatusOK, wSync.Code)

	var syncResp map[string]interface{}
	_ = json.Unmarshal(wSync.Body.Bytes(), &syncResp)
	childObj := syncResp["child"].(map[string]interface{})
	assert.Equal(t, float64(350), childObj["total_xp"]) // 200 + 150 XP

	// Check Global Leaderboard
	wLB := doJSON(deps.Engine, "GET", "/v1/game/leaderboard", nil, "")
	require.Equal(t, http.StatusOK, wLB.Code)
	var lbResp map[string]interface{}
	_ = json.Unmarshal(wLB.Body.Bytes(), &lbResp)
	lbEntries := lbResp["leaderboard"].([]interface{})
	require.Len(t, lbEntries, 1)
	assert.Equal(t, "Alya", lbEntries[0].(map[string]interface{})["child_name"])
}

func TestSubscriptionUpgradeWebhookAndContentGating(t *testing.T) {
	deps, database := setupTestApp(t)

	// Public free levels returns 3 free worlds
	wFree := doJSON(deps.Engine, "GET", "/v1/content/levels", nil, "")
	require.Equal(t, http.StatusOK, wFree.Code)
	var freeResp map[string]interface{}
	_ = json.Unmarshal(wFree.Body.Bytes(), &freeResp)
	assert.Len(t, freeResp["worlds"].([]interface{}), 3)
	assert.Len(t, freeResp["premium_preview"].([]interface{}), 3)

	// Register free user
	reg := doJSON(deps.Engine, "POST", "/v1/auth/register", map[string]string{
		"email":    "parent@example.com",
		"password": "password123",
		"username": "Parent",
	}, "")
	var regData map[string]interface{}
	_ = json.Unmarshal(reg.Body.Bytes(), &regData)
	token := regData["token"].(string)
	userID := regData["user"].(map[string]interface{})["id"].(string)

	// Free user blocked from /v1/content/levels/all
	wBlocked := doJSON(deps.Engine, "GET", "/v1/content/levels/all", nil, token)
	assert.Equal(t, http.StatusForbidden, wBlocked.Code)
	assert.Contains(t, wBlocked.Body.String(), "upgrade_required")

	// Initiate upgrade
	wUpg := doJSON(deps.Engine, "POST", "/v1/subscription/upgrade", nil, token)
	require.Equal(t, http.StatusOK, wUpg.Code)
	var upgData map[string]interface{}
	_ = json.Unmarshal(wUpg.Body.Bytes(), &upgData)
	orderID := upgData["order_id"].(string)

	// Midtrans webhook settlement
	wHook := doJSON(deps.Engine, "POST", "/v1/webhook/payment", map[string]string{
		"order_id":           orderID,
		"transaction_status": "settlement",
		"transaction_id":     "MID-TX-999",
	}, "")
	require.Equal(t, http.StatusOK, wHook.Code)

	// Now premium user can access all 6 worlds!
	wAll := doJSON(deps.Engine, "GET", "/v1/content/levels/all", nil, token)
	require.Equal(t, http.StatusOK, wAll.Code)
	var allResp map[string]interface{}
	_ = json.Unmarshal(wAll.Body.Bytes(), &allResp)
	assert.Len(t, allResp["worlds"].([]interface{}), 6)

	// Simulate expired subscription -> treated as free (403)
	past := time.Now().Add(-2 * time.Hour)
	database.Model(&models.Subscription{}).Where("user_id = ?", userID).Update("expires_at", &past)

	wExpired := doJSON(deps.Engine, "GET", "/v1/content/levels/all", nil, token)
	assert.Equal(t, http.StatusForbidden, wExpired.Code)
}

func TestAdminCMSPublishRollbackAndStats(t *testing.T) {
	deps, _ := setupTestApp(t)

	// Register admin user (matches cfg.AdminEmail)
	regAdmin := doJSON(deps.Engine, "POST", "/v1/auth/register", map[string]string{
		"email":    "admin@tasaf-kids.app",
		"password": "adminpassword123",
		"username": "AdminTasaf",
	}, "")
	require.Equal(t, http.StatusCreated, regAdmin.Code)
	var adminData map[string]interface{}
	_ = json.Unmarshal(regAdmin.Body.Bytes(), &adminData)
	adminToken := adminData["token"].(string)

	// Create draft level
	wCreate := doJSON(deps.Engine, "POST", "/v1/admin/levels", map[string]string{
		"world_id":      "world_7",
		"world_name":    "Festival Nusantara",
		"difficulty":    "medium",
		"required_tier": "free",
		"content":       `{"id":"world_7","name":"Festival Nusantara","missions":[]}`,
	}, adminToken)
	require.Equal(t, http.StatusCreated, wCreate.Code)
	var createResp map[string]interface{}
	_ = json.Unmarshal(wCreate.Body.Bytes(), &createResp)
	levelObj := createResp["level"].(map[string]interface{})
	levelID := levelObj["id"].(string)
	assert.Equal(t, true, levelObj["is_draft"])

	// Draft should not appear in public free levels yet (still 3)
	wPublicBefore := doJSON(deps.Engine, "GET", "/v1/content/levels", nil, "")
	var beforeData map[string]interface{}
	_ = json.Unmarshal(wPublicBefore.Body.Bytes(), &beforeData)
	assert.Len(t, beforeData["worlds"].([]interface{}), 3)

	// Publish draft -> version becomes 2, cache invalidated, public free worlds becomes 4
	wPub := doJSON(deps.Engine, "POST", "/v1/admin/levels/"+levelID+"/publish", nil, adminToken)
	require.Equal(t, http.StatusOK, wPub.Code)
	assert.True(t, deps.Cache.WasDeleted("levels:free"))

	wPublicAfter := doJSON(deps.Engine, "GET", "/v1/content/levels", nil, "")
	var afterData map[string]interface{}
	_ = json.Unmarshal(wPublicAfter.Body.Bytes(), &afterData)
	assert.Len(t, afterData["worlds"].([]interface{}), 4)

	// Edit & publish v3, then rollback to v2
	doJSON(deps.Engine, "PUT", "/v1/admin/levels/"+levelID, map[string]string{
		"content": `{"id":"world_7","name":"Festival Nusantara V3","missions":[]}`,
	}, adminToken)
	doJSON(deps.Engine, "POST", "/v1/admin/levels/"+levelID+"/publish", nil, adminToken)

	wRollback := doJSON(deps.Engine, "POST", "/v1/admin/levels/"+levelID+"/rollback", map[string]int{
		"version": 2,
	}, adminToken)
	require.Equal(t, http.StatusOK, wRollback.Code)
	assert.Contains(t, wRollback.Body.String(), `"Festival Nusantara"`)

	// Stats endpoint
	wStats := doJSON(deps.Engine, "GET", "/v1/admin/stats", nil, adminToken)
	require.Equal(t, http.StatusOK, wStats.Code)
	assert.Contains(t, wStats.Body.String(), "monthly_revenue_idr")
}
