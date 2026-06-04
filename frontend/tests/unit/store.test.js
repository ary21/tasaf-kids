import { describe, it, expect, beforeEach } from 'vitest'
import { useGameStore } from '@/store/gameStore'

describe('gameStore', () => {
  beforeEach(() => {
    useGameStore.getState().resetAll()
  })

  describe('startMission', () => {
    it('should set isPlaying to true', () => {
      const state = useGameStore.getState()
      state.startMission('world_1', 'm1_1')
      expect(state.isPlaying).toBe(true)
    })

    it('should set currentMission and currentWorld', () => {
      const state = useGameStore.getState()
      state.startMission('world_1', 'm1_1')
      expect(state.currentMission).toBe('m1_1')
      expect(state.currentWorld).toBe('world_1')
    })

    it('should reset sessionScore to 0', () => {
      const state = useGameStore.getState()
      state.sessionScore = 500
      state.startMission('world_1', 'm1_1')
      expect(state.sessionScore).toBe(0)
    })
  })

  describe('completeMission', () => {
    it('should award 3 stars when time remaining > 50%', () => {
      const state = useGameStore.getState()
      state.startMission('world_1', 'm1_1')
      state.completeMission('m1_1', 100, 180) // 55% remaining
      expect(state.missionStars['m1_1']).toBe(3)
    })

    it('should award 2 stars when time remaining 25–50%', () => {
      const state = useGameStore.getState()
      state.startMission('world_1', 'm1_1')
      state.completeMission('m1_1', 60, 180) // 33% remaining
      expect(state.missionStars['m1_1']).toBe(2)
    })

    it('should award 1 star when time remaining < 25%', () => {
      const state = useGameStore.getState()
      state.startMission('world_1', 'm1_1')
      state.completeMission('m1_1', 30, 180) // 16% remaining
      expect(state.missionStars['m1_1']).toBe(1)
    })

    it('should add mission to completedMissions', () => {
      const state = useGameStore.getState()
      state.completeMission('m1_1', 100, 180)
      expect(state.completedMissions).toContain('m1_1')
    })
  })

  describe('catchObject', () => {
    it('should increment objectsCaught and sessionScore', () => {
      const state = useGameStore.getState()
      state.objectsCaught = 0
      state.sessionScore = 0
      state.catchObject()
      expect(state.objectsCaught).toBe(1)
      expect(state.sessionScore).toBe(10)
    })
  })

  describe('unlockWorld', () => {
    it('should add world to unlockedWorlds', () => {
      const state = useGameStore.getState()
      state.unlockWorld('world_2')
      expect(state.unlockedWorlds).toContain('world_2')
    })

    it('should not duplicate if world already unlocked', () => {
      const state = useGameStore.getState()
      state.unlockWorld('world_1')
      state.unlockWorld('world_1')
      expect(state.unlockedWorlds.filter(w => w === 'world_1').length).toBe(1)
    })
  })
})
