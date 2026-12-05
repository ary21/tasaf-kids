import { useGameStore } from '@/store/gameStore'

export const useGameState = () => {
  const gameStore = useGameStore()

  const getMissionProgress = (_worldId, missionId) => {
    const id = missionId || _worldId
    return gameStore.missionStars[id] || 0
  }

  const isMissionCompleted = (_worldId, missionId) => {
    const id = missionId || _worldId
    return gameStore.completedMissions.includes(id)
  }

  const isWorldUnlocked = (worldId) => {
    return gameStore.unlockedWorlds.includes(worldId)
  }

  const getWorldProgress = (worldId) => {
    return gameStore.getWorldCompletedCount(worldId)
  }

  return {
    ...gameStore,
    getMissionProgress,
    isMissionCompleted,
    isWorldUnlocked,
    getWorldProgress,
  }
}
