package models

import (
	"time"

	"github.com/google/uuid"
	"gorm.io/gorm"
)

type User struct {
	ID           string         `gorm:"type:varchar(36);primaryKey" json:"id"`
	Email        string         `gorm:"type:varchar(255);uniqueIndex;not null" json:"email"`
	PasswordHash string         `gorm:"type:varchar(255);not null" json:"-"`
	Username     string         `gorm:"type:varchar(100);not null" json:"username"`
	Role         string         `gorm:"type:varchar(20);default:user" json:"role"`
	ReferralCode string         `gorm:"type:varchar(32);uniqueIndex" json:"referral_code"`
	ReferredBy   string         `gorm:"type:varchar(32)" json:"referred_by,omitempty"`
	IsVerified   bool           `gorm:"default:false" json:"is_verified"`
	LastLoginAt  *time.Time     `json:"last_login_at,omitempty"`
	CreatedAt    time.Time      `json:"created_at"`
	UpdatedAt    time.Time      `json:"updated_at"`
	Children     []ChildProfile `gorm:"foreignKey:ParentID" json:"children,omitempty"`
}

func (u *User) BeforeCreate(_ *gorm.DB) error {
	if u.ID == "" {
		u.ID = uuid.NewString()
	}
	if u.Role == "" {
		u.Role = "user"
	}
	return nil
}

type ChildProfile struct {
	ID             string    `gorm:"type:varchar(36);primaryKey" json:"id"`
	ParentID       string    `gorm:"type:varchar(36);index;not null" json:"parent_id"`
	Name           string    `gorm:"type:varchar(100);not null" json:"name"`
	Avatar         string    `gorm:"type:varchar(50);default:default" json:"avatar"`
	Age            int       `gorm:"default:7" json:"age"`
	TotalXP        int       `gorm:"default:0" json:"total_xp"`
	StreakDays     int       `gorm:"default:0" json:"streak_days"`
	LastPlayedDate string    `gorm:"type:varchar(20)" json:"last_played_date,omitempty"`
	CreatedAt      time.Time `json:"created_at"`
	UpdatedAt      time.Time `json:"updated_at"`
}

func (c *ChildProfile) BeforeCreate(_ *gorm.DB) error {
	if c.ID == "" {
		c.ID = uuid.NewString()
	}
	if c.Avatar == "" {
		c.Avatar = "default"
	}
	return nil
}

type GameProgress struct {
	ID          string    `gorm:"type:varchar(36);primaryKey" json:"id"`
	ChildID     string    `gorm:"type:varchar(36);uniqueIndex:idx_child_mission;not null" json:"child_id"`
	MissionID   string    `gorm:"type:varchar(50);uniqueIndex:idx_child_mission;not null" json:"mission_id"`
	WorldID     string    `gorm:"type:varchar(50);not null" json:"world_id"`
	Module      string    `gorm:"type:varchar(30);default:ar" json:"module"`
	Score       int       `gorm:"default:0" json:"score"`
	Stars       int       `gorm:"default:0" json:"stars"`
	CompletedAt time.Time `json:"completed_at"`
}

func (g *GameProgress) BeforeCreate(_ *gorm.DB) error {
	if g.ID == "" {
		g.ID = uuid.NewString()
	}
	if g.Module == "" {
		g.Module = "ar"
	}
	if g.CompletedAt.IsZero() {
		g.CompletedAt = time.Now()
	}
	return nil
}

type Level struct {
	ID           string     `gorm:"type:varchar(36);primaryKey" json:"id"`
	WorldID      string     `gorm:"type:varchar(50);uniqueIndex;not null" json:"world_id"`
	WorldName    string     `gorm:"type:varchar(100);not null" json:"world_name"`
	Difficulty   string     `gorm:"type:varchar(20);not null" json:"difficulty"`
	RequiredTier string     `gorm:"type:varchar(20);default:free;index" json:"required_tier"`
	Version      int        `gorm:"default:1" json:"version"`
	IsDraft      bool       `json:"is_draft"`
	IsDeleted    bool       `json:"-"`
	Content      string     `gorm:"type:text;not null" json:"content"`
	CreatedBy    string     `gorm:"type:varchar(36)" json:"created_by,omitempty"`
	PublishedAt  *time.Time `json:"published_at,omitempty"`
	CreatedAt    time.Time  `json:"created_at"`
	UpdatedAt    time.Time  `json:"updated_at"`
}

func (l *Level) BeforeCreate(_ *gorm.DB) error {
	if l.ID == "" {
		l.ID = uuid.NewString()
	}
	if l.RequiredTier == "" {
		l.RequiredTier = "free"
	}
	if l.Version == 0 {
		l.Version = 1
	}
	return nil
}

type LevelVersion struct {
	ID          string    `gorm:"type:varchar(36);primaryKey" json:"id"`
	LevelID     string    `gorm:"type:varchar(36);index;not null" json:"level_id"`
	Version     int       `gorm:"not null" json:"version"`
	Content     string    `gorm:"type:text;not null" json:"content"`
	PublishedBy string    `gorm:"type:varchar(100)" json:"published_by"`
	PublishedAt time.Time `json:"published_at"`
}

func (lv *LevelVersion) BeforeCreate(_ *gorm.DB) error {
	if lv.ID == "" {
		lv.ID = uuid.NewString()
	}
	if lv.PublishedAt.IsZero() {
		lv.PublishedAt = time.Now()
	}
	return nil
}

type Subscription struct {
	ID        string     `gorm:"type:varchar(36);primaryKey" json:"id"`
	UserID    string     `gorm:"type:varchar(36);uniqueIndex;not null" json:"user_id"`
	Tier      string     `gorm:"type:varchar(20);default:free" json:"tier"`
	Status    string     `gorm:"type:varchar(20);default:active" json:"status"`
	OrderID   string     `gorm:"type:varchar(100);index" json:"order_id,omitempty"`
	PaymentID string     `gorm:"type:varchar(100)" json:"payment_id,omitempty"`
	StartedAt *time.Time `json:"started_at,omitempty"`
	ExpiresAt *time.Time `gorm:"index" json:"expires_at,omitempty"`
	CreatedAt time.Time  `json:"created_at"`
	UpdatedAt time.Time  `json:"updated_at"`
}

func (s *Subscription) BeforeCreate(_ *gorm.DB) error {
	if s.ID == "" {
		s.ID = uuid.NewString()
	}
	if s.Tier == "" {
		s.Tier = "free"
	}
	if s.Status == "" {
		s.Status = "active"
	}
	return nil
}

func (s *Subscription) IsActivePremium() bool {
	if s.Tier != "premium" {
		return false
	}
	if s.ExpiresAt != nil && s.ExpiresAt.Before(time.Now()) {
		return false
	}
	return true
}

type LeaderboardEntry struct {
	ID                string    `gorm:"type:varchar(36);primaryKey" json:"id"`
	ChildID           string    `gorm:"type:varchar(36);uniqueIndex;not null" json:"child_id"`
	ChildName         string    `gorm:"type:varchar(100);not null" json:"child_name"`
	Avatar            string    `gorm:"type:varchar(50);default:default" json:"avatar"`
	TotalScore        int       `gorm:"default:0;index" json:"total_score"`
	TotalXP           int       `gorm:"default:0;index" json:"total_xp"`
	MissionsCompleted int       `gorm:"default:0" json:"missions_completed"`
	UpdatedAt         time.Time `json:"updated_at"`
}

func (le *LeaderboardEntry) BeforeCreate(_ *gorm.DB) error {
	if le.ID == "" {
		le.ID = uuid.NewString()
	}
	return nil
}
