// Game constants
export const WORLDS = {
  WORLD_1: 'world_1',
  WORLD_2: 'world_2',
  WORLD_3: 'world_3',
  WORLD_4: 'world_4',
  WORLD_5: 'world_5',
  WORLD_6: 'world_6',
}

export const FREE_WORLDS = [
  WORLDS.WORLD_1,
  WORLDS.WORLD_2,
  WORLDS.WORLD_3,
]

export const PREMIUM_WORLDS = [
  WORLDS.WORLD_4,
  WORLDS.WORLD_5,
  WORLDS.WORLD_6,
]

export const MISSION_TYPES = {
  COLOR_HUNT: 'color_hunt',
  AR_SPAWN: 'ar_spawn',
  PHYSICS_CATCH: 'physics_catch',
  SHAPE_FIND: 'shape_find',
  DISTANCE_WALK: 'distance_walk',
  AR_PUZZLE: 'ar_puzzle',
  TIME_ATTACK: 'time_attack',
  BOSS_HUNT: 'boss_hunt',
}

export const MISSION_DIFFICULTY = {
  EASY: 'easy',
  MEDIUM: 'medium',
  HARD: 'hard',
}

export const TIER_TYPES = {
  FREE: 'free',
  PREMIUM: 'premium',
}

// Timer defaults (in seconds)
export const DEFAULT_MISSION_TIME = 180 // 3 minutes
export const TIME_ATTACK_DURATION = 60 // 1 minute

// Star thresholds (time remaining ratio)
export const STAR_THRESHOLDS = {
  THREE_STAR: 0.5, // > 50% time remaining
  TWO_STAR: 0.25,  // > 25% time remaining
  ONE_STAR: 0,     // < 25% time remaining
}

// XP rewards
export const XP_REWARDS = {
  THREE_STAR: 200,
  TWO_STAR: 150,
  ONE_STAR: 100,
}

// Colors for missions
export const MISSION_COLORS = {
  RED: '#FF0000',
  GREEN: '#00FF00',
  BLUE: '#0000FF',
  YELLOW: '#FFFF00',
  PURPLE: '#800080',
  ORANGE: '#FFA500',
}

// AR Configuration
export const AR_CONFIG = {
  MARKER_SIZE: 1,
  OBJECT_SCALE: 1.0,
  SPAWN_DISTANCE: 5,
  MAX_OBJECTS_VISIBLE: 10,
}

// UI Configuration
export const UI_CONFIG = {
  TOUCH_TARGET_MIN: 48, // px
  ANIMATION_DURATION: 300, // ms
}
