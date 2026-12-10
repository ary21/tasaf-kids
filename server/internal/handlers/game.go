package handlers

import (
	"net/http"
	"time"

	"github.com/ary21/tasaf-kids/server/internal/models"
	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

type GameHandler struct {
	DB *gorm.DB
}

func starsToXP(stars int) int {
	switch stars {
	case 3:
		return 200
	case 2:
		return 150
	case 1:
		return 100
	default:
		return 0
	}
}

func (h *GameHandler) GetProgress(c *gin.Context) {
	userID := c.GetString("userID")
	childID := c.Param("childId")

	var child models.ChildProfile
	if err := h.DB.Where("id = ? AND parent_id = ?", childID, userID).First(&child).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "profil anak tidak ditemukan"})
		return
	}

	var items []models.GameProgress
	h.DB.Where("child_id = ?", childID).Order("completed_at DESC").Find(&items)

	c.JSON(http.StatusOK, gin.H{
		"child":    child,
		"progress": items,
	})
}

type SyncItem struct {
	MissionID   string `json:"mission_id" binding:"required"`
	WorldID     string `json:"world_id" binding:"required"`
	Module      string `json:"module"`
	Score       int    `json:"score"`
	Stars       int    `json:"stars"`
	CompletedAt int64  `json:"completed_at"`
}

func (h *GameHandler) SyncProgress(c *gin.Context) {
	userID := c.GetString("userID")
	childID := c.Param("childId")

	var child models.ChildProfile
	if err := h.DB.Where("id = ? AND parent_id = ?", childID, userID).First(&child).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "profil anak tidak ditemukan"})
		return
	}

	var req struct {
		Items []SyncItem `json:"items" binding:"required"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	for _, item := range req.Items {
		stars := item.Stars
		if stars < 0 {
			stars = 0
		}
		if stars > 3 {
			stars = 3
		}
		module := item.Module
		if module == "" {
			module = "ar"
		}
		completedTime := time.Now()
		if item.CompletedAt > 0 {
			completedTime = time.UnixMilli(item.CompletedAt)
		}

		var existing models.GameProgress
		err := h.DB.Where("child_id = ? AND mission_id = ?", childID, item.MissionID).First(&existing).Error
		if err == nil {
			if stars > existing.Stars {
				existing.Stars = stars
			}
			if item.Score > existing.Score {
				existing.Score = item.Score
			}
			if completedTime.After(existing.CompletedAt) {
				existing.CompletedAt = completedTime
			}
			existing.WorldID = item.WorldID
			existing.Module = module
			h.DB.Save(&existing)
		} else {
			record := models.GameProgress{
				ChildID:     childID,
				MissionID:   item.MissionID,
				WorldID:     item.WorldID,
				Module:      module,
				Score:       item.Score,
				Stars:       stars,
				CompletedAt: completedTime,
			}
			h.DB.Create(&record)
		}
	}

	// Recalculate child TotalXP & LeaderboardEntry
	var allProgress []models.GameProgress
	h.DB.Where("child_id = ?", childID).Find(&allProgress)

	totalXP := 0
	totalScore := 0
	for _, p := range allProgress {
		totalXP += starsToXP(p.Stars)
		totalScore += p.Score
	}

	today := time.Now().Format("2006-01-02")
	yesterday := time.Now().Add(-24 * time.Hour).Format("2006-01-02")
	if child.LastPlayedDate != today {
		if child.LastPlayedDate == yesterday {
			child.StreakDays++
		} else {
			child.StreakDays = 1
		}
		child.LastPlayedDate = today
	}
	child.TotalXP = totalXP
	h.DB.Save(&child)

	var lb models.LeaderboardEntry
	if err := h.DB.Where("child_id = ?", child.ID).First(&lb).Error; err == nil {
		lb.ChildName = child.Name
		lb.Avatar = child.Avatar
		lb.TotalXP = totalXP
		lb.TotalScore = totalScore
		lb.MissionsCompleted = len(allProgress)
		lb.UpdatedAt = time.Now()
		h.DB.Save(&lb)
	} else {
		lb = models.LeaderboardEntry{
			ChildID:           child.ID,
			ChildName:         child.Name,
			Avatar:            child.Avatar,
			TotalXP:           totalXP,
			TotalScore:        totalScore,
			MissionsCompleted: len(allProgress),
			UpdatedAt:         time.Now(),
		}
		h.DB.Create(&lb)
	}

	c.JSON(http.StatusOK, gin.H{
		"synced_at": time.Now().UnixMilli(),
		"child":     child,
		"progress":  allProgress,
	})
}

func (h *GameHandler) GetLeaderboard(c *gin.Context) {
	var entries []models.LeaderboardEntry
	h.DB.Order("total_xp DESC, total_score DESC").Limit(100).Find(&entries)

	c.JSON(http.StatusOK, gin.H{
		"leaderboard": entries,
		"updated_at":  time.Now().UnixMilli(),
	})
}
