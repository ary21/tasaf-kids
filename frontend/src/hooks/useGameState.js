import { useGameStore } from '@/store/gameStore'

export const useGameState = () => {
  const gameStore = useGameStore()
  
  const getMissionProgress = (worldId, missionId) => {
    const key = `${worldId}_${missionId}`
    return gameStore.missionStars[key] || 0
  }

  const isMissionCompleted = (worldId, missionId) => {
    const key = `${worldId}_${missionId}`
    return gameStore.completedMissions.includes(key)
  }

  const isWorldUnlocked = (worldId) => {
    return gameStore.unlockedWorlds.includes(worldId)
  }

  const getWorldProgress = (worldId) => {
    const completed = gameStore.completedMissions.filter(m => m.startsWith(worldId))
    return completed.length
  }

  return {
    ...gameStore,
    getMissionProgress,
    isMissionCompleted,
    isWorldUnlocked,
    getWorldProgress,
  }
}
