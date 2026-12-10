package main

import (
	"context"
	"log"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/ary21/tasaf-kids/server/internal/config"
	"github.com/ary21/tasaf-kids/server/internal/db"
	"github.com/ary21/tasaf-kids/server/internal/router"
)

func main() {
	cfg := config.Load()

	database, err := db.Connect(cfg)
	if err != nil {
		log.Fatalf("failed to connect database: %v", err)
	}

	if err := db.SeedDefaultLevels(database); err != nil {
		log.Printf("warning: failed to seed default levels: %v", err)
	}

	deps := router.Setup(database, cfg)

	srv := &http.Server{
		Addr:              ":" + cfg.Port,
		Handler:           deps.Engine,
		ReadHeaderTimeout: 5 * time.Second,
	}

	go func() {
		log.Printf("Tasaf Kids Go API listening on :%s (env=%s, db=%s)", cfg.Port, cfg.AppEnv, cfg.DBDriver)
		if err := srv.ListenAndServe(); err != nil && err != http.ErrServerClosed {
			log.Fatalf("server error: %v", err)
		}
	}()

	quit := make(chan os.Signal, 1)
	signal.Notify(quit, syscall.SIGINT, syscall.SIGTERM)
	<-quit

	log.Println("shutting down Tasaf Kids Go API gracefully...")
	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()
	if err := srv.Shutdown(ctx); err != nil {
		log.Printf("forced shutdown: %v", err)
	}
}
