import Dexie from 'dexie'

const hasIndexedDB = typeof indexedDB !== 'undefined'

export const db = hasIndexedDB ? new Dexie('TasafKidsDB') : null

if (db) {
  db.version(1).stores({
    missions: '++id, worldId, missionId',
    progress: '++id, sessionId',
    settings: '++id, key',
  })

  db.version(2).stores({
    missions: '++id, &[worldId+missionId], worldId, missionId, completedAt',
    progress: '++id, sessionId',
    settings: '++id, &key',
    scores: '++id, &playerName, totalXP, missionsCompleted, updatedAt',
    levelsCache: '&cacheKey, version, cachedAt',
  })
}

export const initializeDB = async () => {
  if (!db) return
  const existingVolume = await db.settings.where('key').equals('volume').first()
  if (!existingVolume) {
    await db.settings.put({ key: 'volume', value: 0.7 })
  }
  const existingSfx = await db.settings.where('key').equals('sfxEnabled').first()
  if (!existingSfx) {
    await db.settings.put({ key: 'sfxEnabled', value: true })
  }
  const existingPlayer = await db.settings.where('key').equals('playerName').first()
  if (!existingPlayer) {
    await db.settings.put({ key: 'playerName', value: 'Petualang Cilik' })
  }
}

export const saveMissionProgress = async (
  worldId,
  missionId,
  stars,
  xp,
  score = 0,
  timestamp = Date.now()
) => {
  if (!db) return null
  const existing = await db.missions.where({ worldId, missionId }).first()
  if (existing) {
    const bestStars = Math.max(existing.stars || 0, stars)
    const bestXp = Math.max(existing.xp || 0, xp)
    const bestScore = Math.max(existing.score || 0, score)
    await db.missions.update(existing.id, {
      stars: bestStars,
      xp: bestXp,
      score: bestScore,
      completedAt: timestamp,
    })
    return existing.id
  }

  return db.missions.add({
    worldId,
    missionId,
    stars,
    xp,
    score,
    completedAt: timestamp,
  })
}

export const getMissionProgress = async (worldId, missionId) => {
  if (!db) return null
  return db.missions.where({ worldId, missionId }).first()
}

export const getAllMissionProgress = async (worldId) => {
  if (!db) return []
  if (worldId) {
    return db.missions.where('worldId').equals(worldId).toArray()
  }
  return db.missions.toArray()
}

export const getSetting = async (key) => {
  if (!db) return null
  return db.settings.where('key').equals(key).first()
}

export const updateSetting = async (key, value) => {
  if (!db) return null
  const existing = await db.settings.where('key').equals(key).first()
  if (existing) {
    return db.settings.update(existing.id, { value })
  }
  return db.settings.add({ key, value })
}

export const upsertLeaderboardScore = async ({
  playerName,
  avatar = 'explorer',
  totalXP = 0,
  missionsCompleted = 0,
  totalStars = 0,
}) => {
  if (!db || !playerName) return null
  const cleanName = playerName.trim() || 'Petualang Cilik'
  const existing = await db.scores.where('playerName').equals(cleanName).first()
  const payload = {
    playerName: cleanName,
    avatar,
    totalXP,
    missionsCompleted,
    totalStars,
    updatedAt: Date.now(),
  }
  if (existing) {
    await db.scores.update(existing.id, payload)
    return existing.id
  }
  return db.scores.add(payload)
}

export const getLocalLeaderboard = async (limit = 10) => {
  if (!db) return []
  const allScores = await db.scores.toArray()
  return allScores
    .sort((a, b) => (b.totalXP || 0) - (a.totalXP || 0))
    .slice(0, limit)
}

export const cacheLevelsLocal = async (levelsData, version = 1) => {
  if (!db) return null
  return db.levelsCache.put({
    cacheKey: 'default_levels',
    version,
    data: levelsData,
    cachedAt: Date.now(),
  })
}

export const getCachedLevelsLocal = async () => {
  if (!db) return null
  const entry = await db.levelsCache.get('default_levels')
  return entry?.data || null
}

export const clearAllData = async () => {
  if (!db) return
  await db.missions.clear()
  await db.progress.clear()
  await db.scores.clear()
}
