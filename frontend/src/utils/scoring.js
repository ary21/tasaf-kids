/**
 * Scoring utilities
 */

export const calculateStars = (timeRemaining, maxTime) => {
  if (maxTime === 0) return 1
  const ratio = timeRemaining / maxTime
  if (ratio >= 0.5) return 3
  if (ratio >= 0.25) return 2
  return 1
}

export const calculateXP = (stars) => {
  switch (stars) {
    case 3:
      return 200
    case 2:
      return 150
    case 1:
      return 100
    default:
      return 0
  }
}

export const isWorldUnlocked = (worldId, completedMissions, worldConfig = {}) => {
  const worldRequirements = worldConfig[worldId]?.requires || []
  if (worldRequirements.length === 0) return true
  return worldRequirements.every(mission => completedMissions.includes(mission))
}

export const calculateStreakBonus = (streak) => {
  if (streak < 3) return 0
  if (streak < 7) return 50
  if (streak < 14) return 100
  return 150
}

export const getTotalXPFromMissions = (missionStars = {}) => {
  return Object.values(missionStars).reduce((total, stars) => {
    return total + calculateXP(stars)
  }, 0)
}
