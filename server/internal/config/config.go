package config

import (
	"os"
	"strings"
	"time"
)

type Config struct {
	Port              string
	AppEnv            string
	DBDriver          string // "postgres" (default in prod) or "sqlite" (local dev / testing)
	DBHost            string
	DBPort            string
	DBName            string
	DBUser            string
	DBPassword        string
	DBSSLMode         string
	DatabaseURL       string
	SQLitePath        string
	JWTSecret         string
	JWTExpiry         time.Duration
	RefreshExpiry     time.Duration
	MidtransServerKey string
	MidtransClientKey string
	MidtransEnv       string
	CORSOrigins       []string
	AdminEmail        string
}

func Load() *Config {
	jwtExp, err := time.ParseDuration(getEnv("JWT_EXPIRY", "24h"))
	if err != nil {
		jwtExp = 24 * time.Hour
	}
	refreshExp, err := time.ParseDuration(getEnv("JWT_REFRESH_EXPIRY", "720h"))
	if err != nil {
		refreshExp = 30 * 24 * time.Hour
	}

	originsRaw := getEnv("CORS_ORIGINS", "http://localhost:5173,https://tasaf-kids.app,https://www.tasaf-kids.app")
	var origins []string
	for _, o := range strings.Split(originsRaw, ",") {
		trimmed := strings.TrimSpace(o)
		if trimmed != "" {
			origins = append(origins, trimmed)
		}
	}

	return &Config{
		Port:              getEnv("PORT", "8080"),
		AppEnv:            getEnv("APP_ENV", "development"),
		DBDriver:          getEnv("DB_DRIVER", "postgres"),
		DBHost:            getEnv("DB_HOST", "127.0.0.1"),
		DBPort:            getEnv("DB_PORT", "5432"),
		DBName:            getEnv("DB_NAME", "tasafkids"),
		DBUser:            getEnv("DB_USER", "postgres"),
		DBPassword:        getEnv("DB_PASSWORD", "secret"),
		DBSSLMode:         getEnv("DB_SSLMODE", "disable"),
		DatabaseURL:       getEnv("DATABASE_URL", ""),
		SQLitePath:        getEnv("SQLITE_PATH", "tasafkids.db"),
		JWTSecret:         getEnv("JWT_SECRET", "tasaf-kids-dev-secret-change-in-production"),
		JWTExpiry:         jwtExp,
		RefreshExpiry:     refreshExp,
		MidtransServerKey: getEnv("MIDTRANS_SERVER_KEY", ""),
		MidtransClientKey: getEnv("MIDTRANS_CLIENT_KEY", ""),
		MidtransEnv:       getEnv("MIDTRANS_ENV", "sandbox"),
		CORSOrigins:       origins,
		AdminEmail:        getEnv("ADMIN_EMAIL", "admin@tasaf-kids.app"),
	}
}

func getEnv(key, fallback string) string {
	if val, ok := os.LookupEnv(key); ok && val != "" {
		return val
	}
	return fallback
}
