import { useState, useCallback } from 'react'
import levelsData from '@/data/levels.json'

export const useLevelData = () => {
  const [levels] = useState(levelsData.worlds)
  const [loading] = useState(false)
  const [error] = useState(null)

  const getWorldById = useCallback((worldId) => {
    return levels.find(w => w.id === worldId)
  }, [levels])

  const getMissionById = useCallback((worldId, missionId) => {
    const world = getWorldById(worldId)
    if (!world) return null
    return world.missions.find(m => m.id === missionId)
  }, [getWorldById])

  const getAllWorlds = useCallback(() => {
    return levels
  }, [levels])

  const getMissionsForWorld = useCallback((worldId) => {
    const world = getWorldById(worldId)
    return world?.missions || []
  }, [getWorldById])

  return {
    levels,
    loading,
    error,
    getWorldById,
    getMissionById,
    getAllWorlds,
    getMissionsForWorld,
  }
}
