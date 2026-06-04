import Dexie from 'dexie'

export const db = new Dexie('TasafKidsDB')

db.version(1).stores({
  missions: '++id, worldId, missionId',
  progress: '++id, sessionId',
  settings: '++id, key',
})

// Initialize default settings
export const initializeDB = async () => {
  const settings = await db.settings.toArray()
  if (settings.length === 0) {
    await db.settings.put({
      key: 'volume',
      value: 1.0,
    })
    await db.settings.put({
      key: 'sfxEnabled',
      value: true,
    })
  }
}

// Mission data structure
export const saveMissionProgress = async (worldId, missionId, stars, xp, timestamp = Date.now()) => {
  return db.missions.put({
    worldId,
    missionId,
    stars,
    xp,
    timestamp,
  })
}

export const getMissionProgress = async (worldId, missionId) => {
  return db.missions.where({ worldId, missionId }).first()
}

export const getAllMissionProgress = async (worldId) => {
  return db.missions.where('worldId').equals(worldId).toArray()
}

export const getSetting = async (key) => {
  return db.settings.where('key').equals(key).first()
}

export const updateSetting = async (key, value) => {
  return db.settings.update(
    await db.settings.where('key').equals(key).first(),
    { value }
  )
}

// Clear all data (for reset/testing)
export const clearAllData = async () => {
  await db.missions.clear()
  await db.progress.clear()
}
