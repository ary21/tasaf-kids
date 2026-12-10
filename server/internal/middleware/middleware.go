package middleware

import (
	"net/http"
	"strings"
	"sync"
	"time"

	"github.com/ary21/tasaf-kids/server/internal/models"
	"github.com/ary21/tasaf-kids/server/internal/services"
	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

func CORS(allowedOrigins []string) gin.HandlerFunc {
	allowAll := len(allowedOrigins) == 0
	originSet := make(map[string]bool, len(allowedOrigins))
	for _, o := range allowedOrigins {
		if o == "*" {
			allowAll = true
		}
		originSet[o] = true
	}

	return func(c *gin.Context) {
		origin := c.GetHeader("Origin")
		if allowAll {
			c.Header("Access-Control-Allow-Origin", "*")
		} else if origin != "" && originSet[origin] {
			c.Header("Access-Control-Allow-Origin", origin)
			c.Header("Vary", "Origin")
		}
		c.Header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
		c.Header("Access-Control-Allow-Headers", "Origin, Content-Type, Authorization")
		c.Header("Access-Control-Allow-Credentials", "true")

		if c.Request.Method == http.MethodOptions {
			c.AbortWithStatus(http.StatusNoContent)
			return
		}
		c.Next()
	}
}

type ipBucket struct {
	count   int
	resetAt time.Time
}

func RateLimit(maxPerMinute int) gin.HandlerFunc {
	var mu sync.Mutex
	buckets := make(map[string]*ipBucket)

	return func(c *gin.Context) {
		ip := c.ClientIP()
		now := time.Now()

		mu.Lock()
		b, exists := buckets[ip]
		if !exists || now.After(b.resetAt) {
			b = &ipBucket{count: 0, resetAt: now.Add(time.Minute)}
			buckets[ip] = b
		}
		b.count++
		current := b.count
		mu.Unlock()

		if current > maxPerMinute {
			c.AbortWithStatusJSON(http.StatusTooManyRequests, gin.H{
				"error": "terlalu banyak permintaan, silakan coba sebentar lagi",
			})
			return
		}
		c.Next()
	}
}

// LoginAttemptGuard implements US-004: 5 failed login attempts -> 15 minute lock.
type LoginAttemptGuard struct {
	mu       sync.Mutex
	failures map[string]int
	lockedTo map[string]time.Time
}

func NewLoginAttemptGuard() *LoginAttemptGuard {
	return &LoginAttemptGuard{
		failures: make(map[string]int),
		lockedTo: make(map[string]time.Time),
	}
}

func (g *LoginAttemptGuard) IsLocked(key string) bool {
	g.mu.Lock()
	defer g.mu.Unlock()
	until, ok := g.lockedTo[key]
	if !ok {
		return false
	}
	if time.Now().After(until) {
		delete(g.lockedTo, key)
		delete(g.failures, key)
		return false
	}
	return true
}

func (g *LoginAttemptGuard) RecordFailure(key string) {
	g.mu.Lock()
	defer g.mu.Unlock()
	g.failures[key]++
	if g.failures[key] >= 5 {
		g.lockedTo[key] = time.Now().Add(15 * time.Minute)
	}
}

func (g *LoginAttemptGuard) Reset(key string) {
	g.mu.Lock()
	defer g.mu.Unlock()
	delete(g.failures, key)
	delete(g.lockedTo, key)
}

func JWTAuth(jwtSvc *services.JWTService) gin.HandlerFunc {
	return func(c *gin.Context) {
		authHeader := c.GetHeader("Authorization")
		if authHeader == "" || !strings.HasPrefix(authHeader, "Bearer ") {
			c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{"error": "unauthorized"})
			return
		}
		tokenStr := strings.TrimSpace(strings.TrimPrefix(authHeader, "Bearer "))
		claims, err := jwtSvc.ValidateToken(tokenStr, "access")
		if err != nil {
			c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{"error": "invalid or expired token"})
			return
		}
		c.Set("userID", claims.UserID)
		c.Set("userRole", claims.Role)
		c.Next()
	}
}

func AdminOnly() gin.HandlerFunc {
	return func(c *gin.Context) {
		role, _ := c.Get("userRole")
		if role != "admin" {
			c.AbortWithStatusJSON(http.StatusForbidden, gin.H{"error": "forbidden: admin access required"})
			return
		}
		c.Next()
	}
}

func RequirePremium(database *gorm.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		userIDVal, exists := c.Get("userID")
		if !exists {
			c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{"error": "unauthorized"})
			return
		}
		userID := userIDVal.(string)

		var sub models.Subscription
		if err := database.Where("user_id = ?", userID).First(&sub).Error; err != nil {
			c.AbortWithStatusJSON(http.StatusForbidden, gin.H{"error": "upgrade_required"})
			return
		}

		if !sub.IsActivePremium() {
			if sub.Tier == "premium" {
				// Expired premium -> auto downgrade to free (US-019)
				database.Model(&sub).Updates(map[string]interface{}{
					"tier":   "free",
					"status": "expired",
				})
			}
			c.AbortWithStatusJSON(http.StatusForbidden, gin.H{"error": "upgrade_required"})
			return
		}

		c.Next()
	}
}
