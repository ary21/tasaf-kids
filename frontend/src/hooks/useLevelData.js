import { useState, useEffect, useCallback } from 'react'
import levelsData from '@/data/levels.json'
import { cacheLevelsLocal, getCachedLevelsLocal } from '@/utils/db'

export const useLevelData = () => {
  const [levels, setLevels] = useState(levelsData.worlds || [])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    let mounted = true

    const syncLocalCache = async () => {
      try {
        const cached = await getCachedLevelsLocal()
        if (cached?.worlds && mounted) {
          setLevels(cached.worlds)
        }
        await cacheLevelsLocal(levelsData, 1)
      } catch (err) {
        if (mounted) {
          setError(null) // Fallback to bundled levelsData silently
        }
      } finally {
        if (mounted) {
          setLoading(false)
        }
      }
    }

    syncLocalCache()

    return () => {
      mounted = false
    }
  }, [])

  const getWorldById = useCallback(
    (worldId) => {
      return levels.find((w) => w.id === worldId) || null
    },
    [levels]
  )

  const getMissionById = useCallback(
    (worldId, missionId) => {
      if (worldId) {
        const world = getWorldById(worldId)
        if (world) {
          return world.missions.find((m) => m.id === missionId) || null
        }
      }
      for (const w of levels) {
        const found = w.missions.find((m) => m.id === missionId)
        if (found) return found
      }
      return null
    },
    [levels, getWorldById]
  )

  const getNextMission = useCallback(
    (worldId, missionId) => {
      const world = getWorldById(worldId)
      if (!world) return null
      const idx = world.missions.findIndex((m) => m.id === missionId)
      if (idx >= 0 && idx < world.missions.length - 1) {
        return { worldId: world.id, mission: world.missions[idx + 1] }
      }
      const worldIdx = levels.findIndex((w) => w.id === worldId)
      if (worldIdx >= 0 && worldIdx < levels.length - 1) {
        const nextWorld = levels[worldIdx + 1]
        if (nextWorld.missions?.length > 0) {
          return { worldId: nextWorld.id, mission: nextWorld.missions[0] }
        }
      }
      return null
    },
    [levels, getWorldById]
  )

  const getAllWorlds = useCallback(() => {
    return levels
  }, [levels])

  const getMissionsForWorld = useCallback(
    (worldId) => {
      const world = getWorldById(worldId)
      return world?.missions || []
    },
    [getWorldById]
  )

  return {
    levels,
    loading,
    error,
    getWorldById,
    getMissionById,
    getNextMission,
    getAllWorlds,
    getMissionsForWorld,
  }
}

export default useLevelData
