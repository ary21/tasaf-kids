import { create } from 'zustand'
import { immer } from 'zustand/middleware/immer'

export const useGameStore = create(
  immer((set, get) => ({
    // --- Core Game State ---
    currentWorld: null,
    currentMission: null,
    completedMissions: [],
    missionStars: {},
    totalXP: 0,
    unlockedWorlds: ['world_1'],
    unlockedCharacters: ['default'],
    selectedCharacter: 'default',

    // --- Session State ---
    isPlaying: false,
    sessionScore: 0,
    sessionStartTime: null,
    objectsCaught: 0,

    // --- Actions ---
    startMission: (worldId, missionId) => set(state => {
      state.currentWorld = worldId
      state.currentMission = missionId
      state.isPlaying = true
      state.sessionScore = 0
      state.sessionStartTime = Date.now()
      state.objectsCaught = 0
    }),

    catchObject: () => set(state => {
      state.objectsCaught += 1
      state.sessionScore += 10
    }),

    completeMission: (missionId, timeRemaining, maxTime) => set(state => {
      const ratio = timeRemaining / maxTime
      let stars
      if (ratio > 0.5) stars = 3
      else if (ratio > 0.25) stars = 2
      else stars = 1

      const xpGain = stars === 3 ? 200 : stars === 2 ? 150 : 100

      state.completedMissions.push(missionId)
      state.missionStars[missionId] = stars
      state.totalXP += xpGain
      state.isPlaying = false
      state.currentMission = null
    }),

    unlockWorld: (worldId) => set(state => {
      if (!state.unlockedWorlds.includes(worldId)) {
        state.unlockedWorlds.push(worldId)
      }
    }),

    reset: () => set(state => {
      state.isPlaying = false
      state.sessionScore = 0
      state.objectsCaught = 0
      state.currentMission = null
    }),

    selectCharacter: (characterId) => set(state => {
      state.selectedCharacter = characterId
    }),

    // Reset entire store (for testing)
    resetAll: () => set(state => {
      state.currentWorld = null
      state.currentMission = null
      state.completedMissions = []
      state.missionStars = {}
      state.totalXP = 0
      state.unlockedWorlds = ['world_1']
      state.unlockedCharacters = ['default']
      state.selectedCharacter = 'default'
      state.isPlaying = false
      state.sessionScore = 0
      state.sessionStartTime = null
      state.objectsCaught = 0
    }),
  }))
)
