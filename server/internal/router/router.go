package router

import (
	"net/http"
	"time"

	"github.com/ary21/tasaf-kids/server/internal/cache"
	"github.com/ary21/tasaf-kids/server/internal/config"
	"github.com/ary21/tasaf-kids/server/internal/handlers"
	"github.com/ary21/tasaf-kids/server/internal/middleware"
	"github.com/ary21/tasaf-kids/server/internal/services"
	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

type AppDependencies struct {
	Engine         *gin.Engine
	JWTService     *services.JWTService
	ContentService *services.ContentService
	Cache          *cache.MemoryCache
}

func Setup(database *gorm.DB, cfg *config.Config) *AppDependencies {
	if cfg.AppEnv == "production" {
		gin.SetMode(gin.ReleaseMode)
	}

	r := gin.New()
	r.Use(gin.Recovery(), middleware.CORS(cfg.CORSOrigins), middleware.RateLimit(240))

	memCache := cache.NewMemoryCache()
	jwtSvc := services.NewJWTService(cfg.JWTSecret, cfg.JWTExpiry, cfg.RefreshExpiry)
	contentSvc := services.NewContentService(database, memCache)
	loginGuard := middleware.NewLoginAttemptGuard()

	authH := &handlers.AuthHandler{
		DB:         database,
		JWT:        jwtSvc,
		Config:     cfg,
		LoginGuard: loginGuard,
	}
	childH := &handlers.ChildHandler{DB: database}
	gameH := &handlers.GameHandler{DB: database}
	contentH := &handlers.ContentHandler{Service: contentSvc}
	subH := &handlers.SubscriptionHandler{DB: database, Config: cfg}
	adminH := &handlers.AdminHandler{DB: database, ContentService: contentSvc}

	r.GET("/health", func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{
			"status":    "ok",
			"service":   "tasaf-kids-api",
			"timestamp": time.Now().Unix(),
		})
	})

	api := r.Group("/v1")

	// Public Auth routes
	auth := api.Group("/auth")
	{
		auth.POST("/register", authH.Register)
		auth.POST("/login", authH.Login)
		auth.POST("/refresh", authH.RefreshToken)
		auth.POST("/logout", authH.Logout)
	}

	// Public Content & Global Leaderboard view
	api.GET("/content/levels", contentH.GetPublishedLevels)
	api.GET("/game/leaderboard", gameH.GetLeaderboard)

	// Midtrans Payment Webhook
	api.POST("/webhook/payment", subH.HandleWebhook)

	// Authenticated Parent/Player routes
	authed := api.Group("")
	authed.Use(middleware.JWTAuth(jwtSvc))
	{
		authed.GET("/auth/me", authH.Me)

		children := authed.Group("/children")
		{
			children.GET("", childH.List)
			children.POST("", childH.Create)
			children.GET("/:id", childH.Get)
			children.PUT("/:id", childH.Update)
			children.DELETE("/:id", childH.Delete)
		}

		game := authed.Group("/game")
		{
			game.GET("/progress/:childId", gameH.GetProgress)
			game.POST("/progress/:childId/sync", gameH.SyncProgress)
		}

		sub := authed.Group("/subscription")
		{
			sub.GET("", subH.GetMySubscription)
			sub.POST("/upgrade", subH.InitiateUpgrade)
			sub.POST("/cancel", subH.Cancel)
		}

		// Premium-gated full levels catalog
		authed.GET("/content/levels/all", middleware.RequirePremium(database), contentH.GetAllLevels)
	}

	// Admin CMS routes
	admin := api.Group("/admin")
	admin.Use(middleware.JWTAuth(jwtSvc), middleware.AdminOnly())
	{
		admin.GET("/levels", adminH.ListLevels)
		admin.GET("/levels/:id/versions", adminH.ListLevelVersions)
		admin.POST("/levels", adminH.CreateLevel)
		admin.PUT("/levels/:id", adminH.UpdateLevel)
		admin.POST("/levels/:id/publish", adminH.PublishLevel)
		admin.POST("/levels/:id/unpublish", adminH.UnpublishLevel)
		admin.POST("/levels/:id/rollback", adminH.RollbackLevel)
		admin.DELETE("/levels/:id", adminH.DeleteLevel)
		admin.GET("/stats", adminH.GetStats)
		admin.GET("/users", adminH.ListUsers)
	}

	return &AppDependencies{
		Engine:         r,
		JWTService:     jwtSvc,
		ContentService: contentSvc,
		Cache:          memCache,
	}
}
