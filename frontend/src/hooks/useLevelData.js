import { useState, useEffect, useCallback } from 'react'
import levelsData from '@/data/levels.json'
import { cacheLevelsLocal, getCachedLevelsLocal } from '@/utils/db'
import { apiClient } from '@/services/api'
import { useAuthStore } from '@/store/authStore'

export const useLevelData = () => {
  const [levels, setLevels] = useState(levelsData.worlds || [])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const token = useAuthStore((s) => s.token)
  const tier = useAuthStore((s) => s.subscription?.tier)

  useEffect(() => {
    let mounted = true

    const syncLevels = async () => {
      try {
        const cached = await getCachedLevelsLocal()
        if (cached?.worlds?.length >= (levelsData.worlds || []).length && mounted) {
          setLevels(cached.worlds)
        } else {
          await cacheLevelsLocal(levelsData, 2)
        }

        // Attempt non-blocking remote level refresh when online & token exists
        if (typeof navigator !== 'undefined' && navigator.onLine && token) {
          const isPrem = useAuthStore.getState().isPremium()
          const remote = isPrem
            ? await apiClient.getAllPremiumLevels()
            : await apiClient.getFreeLevels()

          if (remote?.worlds?.length && mounted) {
            // Merge remote published worlds with bundled worlds so premium cards stay visible
            const mergedMap = new Map(
              (levelsData.worlds || []).map((w) => [w.id, w])
            )
            for (const w of remote.worlds) {
              if (w.id && Array.isArray(w.missions)) {
                mergedMap.set(w.id, {
                  ...mergedMap.get(w.id),
                  ...w,
                  tier: w.tier || w.required_tier || 'free',
                })
              }
            }
            const merged = Array.from(mergedMap.values())
            setLevels(merged)
            await cacheLevelsLocal({ worlds: merged }, 3)
          }
        }
      } catch {
        if (mounted) {
          setError(null) // Fallback to bundled/cached levels silently
        }
      } finally {
        if (mounted) {
          setLoading(false)
        }
      }
    }

    syncLevels()

    return () => {
      mounted = false
    }
  }, [token, tier])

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
