package services

import (
	"encoding/json"
	"errors"
	"fmt"
	"time"

	"github.com/ary21/tasaf-kids/server/internal/cache"
	"github.com/ary21/tasaf-kids/server/internal/models"
	"gorm.io/gorm"
)

type ContentService struct {
	DB    *gorm.DB
	Cache *cache.MemoryCache
}

func NewContentService(database *gorm.DB, memCache *cache.MemoryCache) *ContentService {
	return &ContentService{
		DB:    database,
		Cache: memCache,
	}
}

func (s *ContentService) GetLevelsByTier(tier string) ([]models.Level, error) {
	cacheKey := fmt.Sprintf("levels:%s", tier)
	if s.Cache != nil {
		if cached, ok := s.Cache.Get(cacheKey); ok {
			var levels []models.Level
			if err := json.Unmarshal([]byte(cached), &levels); err == nil {
				return levels, nil
			}
		}
	}

	var levels []models.Level
	query := s.DB.Where("published_at IS NOT NULL AND is_draft = ? AND is_deleted = ?", false, false)
	if tier == "free" {
		query = query.Where("required_tier = ?", "free")
	}

	if err := query.Order("world_id ASC").Find(&levels).Error; err != nil {
		return nil, err
	}

	if s.Cache != nil {
		if data, err := json.Marshal(levels); err == nil {
			s.Cache.Set(cacheKey, string(data), time.Hour)
		}
	}

	return levels, nil
}

func (s *ContentService) GetPremiumCatalogSummaries() []map[string]interface{} {
	var premiumLevels []models.Level
	s.DB.Where("published_at IS NOT NULL AND is_draft = ? AND is_deleted = ? AND required_tier = ?", false, false, "premium").
		Order("world_id ASC").
		Find(&premiumLevels)

	summaries := make([]map[string]interface{}, 0, len(premiumLevels))
	for _, l := range premiumLevels {
		summaries = append(summaries, map[string]interface{}{
			"id":            l.WorldID,
			"name":          l.WorldName,
			"difficulty":    l.Difficulty,
			"tier":          "premium",
			"locked":        true,
			"mission_count": 3,
		})
	}
	return summaries
}

func (s *ContentService) PublishLevel(levelID, publishedBy string) (*models.Level, error) {
	var level models.Level
	if err := s.DB.First(&level, "id = ? AND is_deleted = ?", levelID, false).Error; err != nil {
		return nil, err
	}

	now := time.Now()
	nextVersion := level.Version + 1

	versionSnap := models.LevelVersion{
		LevelID:     level.ID,
		Version:     nextVersion,
		Content:     level.Content,
		PublishedBy: publishedBy,
		PublishedAt: now,
	}
	if err := s.DB.Create(&versionSnap).Error; err != nil {
		return nil, err
	}

	level.IsDraft = false
	level.Version = nextVersion
	level.PublishedAt = &now
	if err := s.DB.Save(&level).Error; err != nil {
		return nil, err
	}

	s.InvalidateCache()
	return &level, nil
}

func (s *ContentService) RollbackLevel(levelID string, targetVersion int, actor string) (*models.Level, error) {
	var level models.Level
	if err := s.DB.First(&level, "id = ? AND is_deleted = ?", levelID, false).Error; err != nil {
		return nil, err
	}

	var snap models.LevelVersion
	if err := s.DB.Where("level_id = ? AND version = ?", level.ID, targetVersion).First(&snap).Error; err != nil {
		return nil, errors.New("versi level tidak ditemukan")
	}

	now := time.Now()
	level.Content = snap.Content
	level.Version = level.Version + 1
	level.IsDraft = false
	level.PublishedAt = &now
	if err := s.DB.Save(&level).Error; err != nil {
		return nil, err
	}

	s.DB.Create(&models.LevelVersion{
		LevelID:     level.ID,
		Version:     level.Version,
		Content:     level.Content,
		PublishedBy: actor + " (rollback)",
		PublishedAt: now,
	})

	s.InvalidateCache()
	return &level, nil
}

func (s *ContentService) InvalidateCache() {
	if s.Cache != nil {
		s.Cache.Del("levels:free")
		s.Cache.Del("levels:premium")
	}
}
