package handlers

import (
	"net/http"
	"strings"

	"github.com/ary21/tasaf-kids/server/internal/models"
	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

type ChildHandler struct {
	DB *gorm.DB
}

func (h *ChildHandler) List(c *gin.Context) {
	userID := c.GetString("userID")
	var children []models.ChildProfile
	h.DB.Where("parent_id = ?", userID).Order("created_at ASC").Find(&children)
	c.JSON(http.StatusOK, gin.H{"children": children})
}

func (h *ChildHandler) Create(c *gin.Context) {
	userID := c.GetString("userID")
	var req struct {
		Name   string `json:"name" binding:"required,min=1"`
		Avatar string `json:"avatar"`
		Age    int    `json:"age"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Nama profil anak wajib diisi"})
		return
	}

	// Check tier limit: Free = 1 profile, Premium = 3 profiles (US-005)
	var sub models.Subscription
	maxProfiles := 1
	if err := h.DB.Where("user_id = ?", userID).First(&sub).Error; err == nil && sub.IsActivePremium() {
		maxProfiles = 3
	}

	var existingCount int64
	h.DB.Model(&models.ChildProfile{}).Where("parent_id = ?", userID).Count(&existingCount)
	if int(existingCount) >= maxProfiles {
		c.JSON(http.StatusForbidden, gin.H{
			"error":        "profile_limit_reached",
			"max_profiles": maxProfiles,
			"message":      "Upgrade ke Premium untuk membuat hingga 3 profil anak",
		})
		return
	}

	avatar := strings.TrimSpace(req.Avatar)
	if avatar == "" {
		avatar = "default"
	}
	age := req.Age
	if age <= 0 {
		age = 7
	}

	child := models.ChildProfile{
		ParentID: userID,
		Name:     strings.TrimSpace(req.Name),
		Avatar:   avatar,
		Age:      age,
	}
	if err := h.DB.Create(&child).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "gagal membuat profil anak"})
		return
	}

	c.JSON(http.StatusCreated, gin.H{"child": child})
}

func (h *ChildHandler) Get(c *gin.Context) {
	userID := c.GetString("userID")
	id := c.Param("id")

	var child models.ChildProfile
	if err := h.DB.Where("id = ? AND parent_id = ?", id, userID).First(&child).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "profil anak tidak ditemukan"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"child": child})
}

func (h *ChildHandler) Update(c *gin.Context) {
	userID := c.GetString("userID")
	id := c.Param("id")

	var child models.ChildProfile
	if err := h.DB.Where("id = ? AND parent_id = ?", id, userID).First(&child).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "profil anak tidak ditemukan"})
		return
	}

	var req struct {
		Name   string `json:"name"`
		Avatar string `json:"avatar"`
		Age    int    `json:"age"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if strings.TrimSpace(req.Name) != "" {
		child.Name = strings.TrimSpace(req.Name)
	}
	if strings.TrimSpace(req.Avatar) != "" {
		child.Avatar = strings.TrimSpace(req.Avatar)
	}
	if req.Age > 0 {
		child.Age = req.Age
	}

	h.DB.Save(&child)
	h.DB.Model(&models.LeaderboardEntry{}).Where("child_id = ?", child.ID).Updates(map[string]interface{}{
		"child_name": child.Name,
		"avatar":     child.Avatar,
	})

	c.JSON(http.StatusOK, gin.H{"child": child})
}

func (h *ChildHandler) Delete(c *gin.Context) {
	userID := c.GetString("userID")
	id := c.Param("id")

	var child models.ChildProfile
	if err := h.DB.Where("id = ? AND parent_id = ?", id, userID).First(&child).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "profil anak tidak ditemukan"})
		return
	}

	h.DB.Where("child_id = ?", child.ID).Delete(&models.GameProgress{})
	h.DB.Where("child_id = ?", child.ID).Delete(&models.LeaderboardEntry{})
	h.DB.Delete(&child)

	c.JSON(http.StatusOK, gin.H{"message": "profil anak dihapus"})
}
