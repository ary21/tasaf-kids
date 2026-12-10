-- 000001_init_schema.up.sql
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS users (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email         VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  username      VARCHAR(100) NOT NULL,
  role          VARCHAR(20) DEFAULT 'user',
  referral_code VARCHAR(32) UNIQUE,
  referred_by   VARCHAR(32),
  is_verified   BOOLEAN DEFAULT false,
  last_login_at TIMESTAMP,
  created_at    TIMESTAMP DEFAULT NOW(),
  updated_at    TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS child_profiles (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  parent_id        UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name             VARCHAR(100) NOT NULL,
  avatar           VARCHAR(50) DEFAULT 'default',
  age              INT DEFAULT 7,
  total_xp         INT DEFAULT 0,
  streak_days      INT DEFAULT 0,
  last_played_date VARCHAR(20),
  created_at       TIMESTAMP DEFAULT NOW(),
  updated_at       TIMESTAMP DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_children_parent ON child_profiles(parent_id);

CREATE TABLE IF NOT EXISTS game_progress (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  child_id     UUID NOT NULL REFERENCES child_profiles(id) ON DELETE CASCADE,
  mission_id   VARCHAR(50) NOT NULL,
  world_id     VARCHAR(50) NOT NULL,
  module       VARCHAR(30) DEFAULT 'ar',
  score        INT DEFAULT 0,
  stars        SMALLINT DEFAULT 0 CHECK (stars BETWEEN 0 AND 3),
  completed_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(child_id, mission_id)
);
CREATE INDEX IF NOT EXISTS idx_progress_child ON game_progress(child_id, completed_at DESC);

CREATE TABLE IF NOT EXISTS levels (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  world_id      VARCHAR(50) UNIQUE NOT NULL,
  world_name    VARCHAR(100) NOT NULL,
  difficulty    VARCHAR(20) NOT NULL,
  required_tier VARCHAR(20) DEFAULT 'free',
  version       INT DEFAULT 1,
  is_draft      BOOLEAN DEFAULT true,
  is_deleted    BOOLEAN DEFAULT false,
  content       JSONB NOT NULL,
  created_by    UUID REFERENCES users(id),
  published_at  TIMESTAMP,
  created_at    TIMESTAMP DEFAULT NOW(),
  updated_at    TIMESTAMP DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_levels_tier ON levels(required_tier) WHERE published_at IS NOT NULL AND is_deleted = false;

CREATE TABLE IF NOT EXISTS level_versions (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  level_id     UUID NOT NULL REFERENCES levels(id) ON DELETE CASCADE,
  version      INT NOT NULL,
  content      JSONB NOT NULL,
  published_by VARCHAR(100),
  published_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS subscriptions (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  tier       VARCHAR(20) DEFAULT 'free',
  status     VARCHAR(20) DEFAULT 'active',
  order_id   VARCHAR(100),
  payment_id VARCHAR(100),
  started_at TIMESTAMP,
  expires_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_sub_user ON subscriptions(user_id);
CREATE INDEX IF NOT EXISTS idx_sub_expiry ON subscriptions(expires_at);

CREATE TABLE IF NOT EXISTS leaderboard (
  id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  child_id           UUID NOT NULL UNIQUE REFERENCES child_profiles(id) ON DELETE CASCADE,
  child_name         VARCHAR(100) NOT NULL,
  avatar             VARCHAR(50) DEFAULT 'default',
  total_score        INT DEFAULT 0,
  total_xp           INT DEFAULT 0,
  missions_completed INT DEFAULT 0,
  updated_at         TIMESTAMP DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_lb_xp ON leaderboard(total_xp DESC, total_score DESC);
