package handlers

import (
	"encoding/json"
	"net/http"

	"github.com/ary21/tasaf-kids/server/internal/models"
	"github.com/ary21/tasaf-kids/server/internal/services"
	"github.com/gin-gonic/gin"
)

type ContentHandler struct {
	Service *services.ContentService
}

func decodeWorlds(levels []models.Level) []map[string]interface{} {
	worlds := make([]map[string]interface{}, 0, len(levels))
	for _, l := range levels {
		var parsed map[string]interface{}
		if err := json.Unmarshal([]byte(l.Content), &parsed); err == nil {
			parsed["version"] = l.Version
			parsed["required_tier"] = l.RequiredTier
			worlds = append(worlds, parsed)
		}
	}
	return worlds
}

func (h *ContentHandler) GetPublishedLevels(c *gin.Context) {
	levels, err := h.Service.GetLevelsByTier("free")
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "gagal memuat level"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"tier":            "free",
		"worlds":          decodeWorlds(levels),
		"premium_preview": h.Service.GetPremiumCatalogSummaries(),
	})
}

func (h *ContentHandler) GetAllLevels(c *gin.Context) {
	levels, err := h.Service.GetLevelsByTier("premium")
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "gagal memuat level premium"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"tier":   "premium",
		"worlds": decodeWorlds(levels),
	})
}
