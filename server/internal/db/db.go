package db

import (
	"encoding/json"
	"fmt"
	"time"

	"github.com/ary21/tasaf-kids/server/internal/config"
	"github.com/ary21/tasaf-kids/server/internal/models"
	"github.com/glebarez/sqlite"
	"gorm.io/driver/postgres"
	"gorm.io/gorm"
	"gorm.io/gorm/logger"
)

func Connect(cfg *config.Config) (*gorm.DB, error) {
	gormCfg := &gorm.Config{
		Logger: logger.Default.LogMode(logger.Silent),
	}

	var dialector gorm.Dialector
	if cfg.DBDriver == "sqlite" {
		dialector = sqlite.Open(cfg.SQLitePath)
	} else {
		dsn := cfg.DatabaseURL
		if dsn == "" {
			dsn = fmt.Sprintf(
				"host=%s user=%s password=%s dbname=%s port=%s sslmode=%s",
				cfg.DBHost, cfg.DBUser, cfg.DBPassword, cfg.DBName, cfg.DBPort, cfg.DBSSLMode,
			)
		}
		dialector = postgres.Open(dsn)
	}

	database, err := gorm.Open(dialector, gormCfg)
	if err != nil {
		return nil, err
	}

	sqlDB, err := database.DB()
	if err == nil && cfg.DBDriver != "sqlite" {
		// Small VPS friendly connection pool limits
		sqlDB.SetMaxIdleConns(5)
		sqlDB.SetMaxOpenConns(20)
		sqlDB.SetConnMaxLifetime(30 * time.Minute)
	}

	if err := AutoMigrate(database); err != nil {
		return nil, err
	}

	return database, nil
}

func AutoMigrate(database *gorm.DB) error {
	return database.AutoMigrate(
		&models.User{},
		&models.ChildProfile{},
		&models.GameProgress{},
		&models.Level{},
		&models.LevelVersion{},
		&models.Subscription{},
		&models.LeaderboardEntry{},
	)
}

func SeedDefaultLevels(database *gorm.DB) error {
	var count int64
	if err := database.Model(&models.Level{}).Count(&count).Error; err != nil {
		return err
	}
	if count > 0 {
		return nil
	}

	now := time.Now()
	defaults := []struct {
		WorldID    string
		WorldName  string
		Difficulty string
		Tier       string
		Payload    map[string]interface{}
	}{
		{
			WorldID:    "world_1",
			WorldName:  "Rumah & Sekitar",
			Difficulty: "easy",
			Tier:       "free",
			Payload: map[string]interface{}{
				"id":          "world_1",
				"name":        "Rumah & Sekitar",
				"description": "Petualangan di rumah dan halaman sekitar",
				"tier":        "free",
				"missions": []map[string]interface{}{
					{"id": "m1_1", "title": "Cari 3 Warna Merah", "description": "Temukan 3 objek berwarna merah di sekitarmu", "type": "color_hunt", "targetColor": "#FF0000", "targetCount": 3, "timeLimit": 180, "difficulty": "easy"},
					{"id": "m1_2", "title": "Tangkap Awan 3D", "description": "Tangkap 5 awan yang terbang di langit", "type": "ar_spawn", "object": "cloud", "targetCount": 5, "timeLimit": 180, "difficulty": "easy"},
					{"id": "m1_3", "title": "Cari 5 Bintang Biru", "description": "Tap semua bintang yang muncul di AR", "type": "ar_spawn", "object": "star", "targetCount": 5, "timeLimit": 120, "difficulty": "medium"},
				},
			},
		},
		{
			WorldID:    "world_2",
			WorldName:  "Halaman & Kebun",
			Difficulty: "medium",
			Tier:       "free",
			Payload: map[string]interface{}{
				"id":          "world_2",
				"name":        "Halaman & Kebun",
				"description": "Eksplorasi halaman dan taman di sekitarmu",
				"tier":        "free",
				"missions": []map[string]interface{}{
					{"id": "m2_1", "title": "Cari Warna Hijau", "description": "Scan 3 objek hijau di sekitarmu", "type": "color_hunt", "targetColor": "#00FF00", "targetCount": 3, "timeLimit": 180, "difficulty": "easy"},
					{"id": "m2_2", "title": "Tangkap Bola Terbang", "description": "Tangkap 8 bola yang terbang acak", "type": "ar_spawn", "object": "ball", "targetCount": 8, "timeLimit": 150, "difficulty": "medium"},
					{"id": "m2_3", "title": "Tantangan Bintang", "description": "Kumpulkan 10 bintang dalam 60 detik", "type": "time_attack", "object": "star", "targetCount": 10, "timeLimit": 60, "difficulty": "hard"},
				},
			},
		},
		{
			WorldID:    "world_3",
			WorldName:  "Jalan & Lingkungan",
			Difficulty: "medium",
			Tier:       "free",
			Payload: map[string]interface{}{
				"id":          "world_3",
				"name":        "Jalan & Lingkungan",
				"description": "Petualangan di sekitar jalan dan lingkungan rumah",
				"tier":        "free",
				"missions": []map[string]interface{}{
					{"id": "m3_1", "title": "Cari Warna Biru", "description": "Temukan 4 objek berwarna biru", "type": "color_hunt", "targetColor": "#0000FF", "targetCount": 4, "timeLimit": 200, "difficulty": "medium"},
					{"id": "m3_2", "title": "Tangkap Harta Karun", "description": "Kumpulkan 12 harta karun yang bersinar", "type": "ar_spawn", "object": "treasure", "targetCount": 12, "timeLimit": 180, "difficulty": "hard"},
					{"id": "m3_3", "title": "Kristal Penjaga", "description": "Tangkap 5 kristal mistis dalam 90 detik", "type": "time_attack", "object": "crystal", "targetCount": 5, "timeLimit": 90, "difficulty": "hard"},
				},
			},
		},
		{
			WorldID:    "world_4",
			WorldName:  "Taman & Alam",
			Difficulty: "medium",
			Tier:       "premium",
			Payload: map[string]interface{}{
				"id":          "world_4",
				"name":        "Taman & Alam",
				"description": "Petualangan seru di alam terbuka dan pepohonan rindang",
				"tier":        "premium",
				"missions": []map[string]interface{}{
					{"id": "m4_1", "title": "Eksplorasi Daun Rimba", "description": "Temukan 5 warna hijau alami di taman", "type": "color_hunt", "targetColor": "#00FF00", "targetCount": 5, "timeLimit": 150, "difficulty": "medium"},
					{"id": "m4_2", "title": "Hujan Bintang Hutan", "description": "Tangkap 10 bintang hutan yang melayang", "type": "ar_spawn", "object": "star", "targetCount": 10, "timeLimit": 120, "difficulty": "medium"},
					{"id": "m4_3", "title": "Kristal Embun Pagi", "description": "Kumpulkan 8 kristal embun sebelum menguap", "type": "time_attack", "object": "crystal", "targetCount": 8, "timeLimit": 75, "difficulty": "hard"},
				},
			},
		},
		{
			WorldID:    "world_5",
			WorldName:  "Kota & Bangunan",
			Difficulty: "hard",
			Tier:       "premium",
			Payload: map[string]interface{}{
				"id":          "world_5",
				"name":        "Kota & Bangunan",
				"description": "Misi cepat di antara arsitektur dan rambu kota",
				"tier":        "premium",
				"missions": []map[string]interface{}{
					{"id": "m5_1", "title": "Detektif Rambu Merah", "description": "Temukan 5 benda merah mencolok di sekitar bangunan", "type": "color_hunt", "targetColor": "#FF0000", "targetCount": 5, "timeLimit": 140, "difficulty": "medium"},
					{"id": "m5_2", "title": "Peti Rahasia Kota", "description": "Buka 12 peti harta tersembunyi di udara", "type": "ar_spawn", "object": "treasure", "targetCount": 12, "timeLimit": 140, "difficulty": "hard"},
					{"id": "m5_3", "title": "Kejar Bola Energi", "description": "Tangkap 12 bola energi dalam 60 detik", "type": "time_attack", "object": "ball", "targetCount": 12, "timeLimit": 60, "difficulty": "hard"},
				},
			},
		},
		{
			WorldID:    "world_6",
			WorldName:  "Pantai & Air",
			Difficulty: "hard",
			Tier:       "premium",
			Payload: map[string]interface{}{
				"id":          "world_6",
				"name":        "Pantai & Air",
				"description": "Jelajahi nuansa samudra biru dan harta karun pesisir",
				"tier":        "premium",
				"missions": []map[string]interface{}{
					{"id": "m6_1", "title": "Samudra Biru", "description": "Scan 5 objek berwarna biru cerah", "type": "color_hunt", "targetColor": "#0000FF", "targetCount": 5, "timeLimit": 140, "difficulty": "medium"},
					{"id": "m6_2", "title": "Awan Pelaut", "description": "Tangkap 10 awan putih di atas cakrawala", "type": "ar_spawn", "object": "cloud", "targetCount": 10, "timeLimit": 120, "difficulty": "hard"},
					{"id": "m6_3", "title": "Permata Atlantis", "description": "Kumpulkan 12 kristal laut dalam 75 detik", "type": "time_attack", "object": "crystal", "targetCount": 12, "timeLimit": 75, "difficulty": "hard"},
				},
			},
		},
	}

	for _, item := range defaults {
		raw, _ := json.Marshal(item.Payload)
		lvl := models.Level{
			WorldID:      item.WorldID,
			WorldName:    item.WorldName,
			Difficulty:   item.Difficulty,
			RequiredTier: item.Tier,
			Version:      1,
			IsDraft:      false,
			Content:      string(raw),
			PublishedAt:  &now,
		}
		if err := database.Create(&lvl).Error; err != nil {
			return err
		}
		database.Create(&models.LevelVersion{
			LevelID:     lvl.ID,
			Version:     1,
			Content:     string(raw),
			PublishedBy: "system-seed",
			PublishedAt: now,
		})
	}

	return nil
}
