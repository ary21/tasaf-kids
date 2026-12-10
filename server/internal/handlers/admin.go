package handlers

import (
	"encoding/json"
	"net/http"
	"strings"
	"time"

	"github.com/ary21/tasaf-kids/server/internal/models"
	"github.com/ary21/tasaf-kids/server/internal/services"
	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

type AdminHandler struct {
	DB             *gorm.DB
	ContentService *services.ContentService
}

func (h *AdminHandler) ListLevels(c *gin.Context) {
	var levels []models.Level
	h.DB.Where("is_deleted = ?", false).Order("world_id ASC").Find(&levels)

	c.JSON(http.StatusOK, gin.H{"levels": levels})
}

func (h *AdminHandler) ListLevelVersions(c *gin.Context) {
	id := c.Param("id")
	var versions []models.LevelVersion
	h.DB.Where("level_id = ?", id).Order("version DESC").Find(&versions)
	c.JSON(http.StatusOK, gin.H{"versions": versions})
}

func (h *AdminHandler) CreateLevel(c *gin.Context) {
	adminID := c.GetString("userID")
	var req struct {
		WorldID      string `json:"world_id" binding:"required"`
		WorldName    string `json:"world_name" binding:"required"`
		Difficulty   string `json:"difficulty" binding:"required"`
		RequiredTier string `json:"required_tier"`
		Content      string `json:"content" binding:"required"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Semua field wajib diisi"})
		return
	}

	var js map[string]interface{}
	if err := json.Unmarshal([]byte(req.Content), &js); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Format JSON konten misi tidak valid"})
		return
	}

	tier := strings.ToLower(strings.TrimSpace(req.RequiredTier))
	if tier != "premium" {
		tier = "free"
	}

	lvl := models.Level{
		WorldID:      strings.TrimSpace(req.WorldID),
		WorldName:    strings.TrimSpace(req.WorldName),
		Difficulty:   strings.TrimSpace(req.Difficulty),
		RequiredTier: tier,
		Version:      1,
		IsDraft:      true,
		Content:      req.Content,
		CreatedBy:    adminID,
	}

	if err := h.DB.Create(&lvl).Error; err != nil {
		c.JSON(http.StatusConflict, gin.H{"error": "world_id sudah digunakan"})
		return
	}

	c.JSON(http.StatusCreated, gin.H{"level": lvl})
}

func (h *AdminHandler) UpdateLevel(c *gin.Context) {
	id := c.Param("id")
	var lvl models.Level
	if err := h.DB.First(&lvl, "id = ? AND is_deleted = ?", id, false).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "level tidak ditemukan"})
		return
	}

	var req struct {
		WorldName    string `json:"world_name"`
		Difficulty   string `json:"difficulty"`
		RequiredTier string `json:"required_tier"`
		Content      string `json:"content"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if strings.TrimSpace(req.Content) != "" {
		var js map[string]interface{}
		if err := json.Unmarshal([]byte(req.Content), &js); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Format JSON konten misi tidak valid"})
			return
		}
		lvl.Content = req.Content
	}
	if strings.TrimSpace(req.WorldName) != "" {
		lvl.WorldName = strings.TrimSpace(req.WorldName)
	}
	if strings.TrimSpace(req.Difficulty) != "" {
		lvl.Difficulty = strings.TrimSpace(req.Difficulty)
	}
	if req.RequiredTier == "free" || req.RequiredTier == "premium" {
		lvl.RequiredTier = req.RequiredTier
	}

	// Editing returns level to DRAFT state until re-published (US-022)
	lvl.IsDraft = true
	h.DB.Save(&lvl)
	h.ContentService.InvalidateCache()

	c.JSON(http.StatusOK, gin.H{"level": lvl})
}

func (h *AdminHandler) PublishLevel(c *gin.Context) {
	id := c.Param("id")
	adminID := c.GetString("userID")

	lvl, err := h.ContentService.PublishLevel(id, adminID)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"level": lvl})
}

func (h *AdminHandler) UnpublishLevel(c *gin.Context) {
	id := c.Param("id")
	var lvl models.Level
	if err := h.DB.First(&lvl, "id = ? AND is_deleted = ?", id, false).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "level tidak ditemukan"})
		return
	}

	lvl.IsDraft = true
	h.DB.Save(&lvl)
	h.ContentService.InvalidateCache()

	c.JSON(http.StatusOK, gin.H{"level": lvl})
}

func (h *AdminHandler) RollbackLevel(c *gin.Context) {
	id := c.Param("id")
	adminID := c.GetString("userID")
	var req struct {
		Version int `json:"version" binding:"required"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "version wajib diisi"})
		return
	}

	lvl, err := h.ContentService.RollbackLevel(id, req.Version, adminID)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"level": lvl})
}

func (h *AdminHandler) DeleteLevel(c *gin.Context) {
	id := c.Param("id")
	var lvl models.Level
	if err := h.DB.First(&lvl, "id = ? AND is_deleted = ?", id, false).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "level tidak ditemukan"})
		return
	}

	// Soft delete preserves existing child completion records (US-023)
	lvl.IsDraft = true
	lvl.IsDeleted = true
	h.DB.Save(&lvl)
	h.ContentService.InvalidateCache()

	c.JSON(http.StatusOK, gin.H{"message": "level berhasil diarsipkan"})
}

func (h *AdminHandler) GetStats(c *gin.Context) {
	var totalUsers, totalChildren, activePremium int64
	h.DB.Model(&models.User{}).Count(&totalUsers)
	h.DB.Model(&models.ChildProfile{}).Count(&totalChildren)

	now := time.Now()
	h.DB.Model(&models.Subscription{}).
		Where("tier = ? AND (expires_at IS NULL OR expires_at > ?)", "premium", now).
		Count(&activePremium)

	today := now.Format("2006-01-02")
	var dau int64
	h.DB.Model(&models.ChildProfile{}).Where("last_played_date = ?", today).Count(&dau)

	type MissionCount struct {
		MissionID string `json:"mission_id"`
		WorldID   string `json:"world_id"`
		Module    string `json:"module"`
		Count     int64  `json:"completions"`
	}
	var topMissions []MissionCount
	h.DB.Model(&models.GameProgress{}).
		Select("mission_id, world_id, module, count(*) as count").
		Group("mission_id, world_id, module").
		Order("count DESC").
		Limit(10).
		Scan(&topMissions)

	c.JSON(http.StatusOK, gin.H{
		"total_users":         totalUsers,
		"total_children":      totalChildren,
		"dau":                 dau,
		"premium_subscribers": activePremium,
		"monthly_revenue_idr": activePremium * MonthlyPriceIDR,
		"top_missions":        topMissions,
	})
}

func (h *AdminHandler) ListUsers(c *gin.Context) {
	var users []models.User
	h.DB.Preload("Children").Order("created_at DESC").Limit(100).Find(&users)
	c.JSON(http.StatusOK, gin.H{"users": users})
}
