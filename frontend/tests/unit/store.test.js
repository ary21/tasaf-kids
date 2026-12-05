import { describe, it, expect, beforeEach } from 'vitest'
import { useGameStore } from '@/store/gameStore'

describe('gameStore', () => {
  beforeEach(() => {
    useGameStore.getState().resetAll()
  })

  describe('startMission', () => {
    it('should set isPlaying to true', () => {
      useGameStore.getState().startMission('world_1', 'm1_1')
      expect(useGameStore.getState().isPlaying).toBe(true)
    })

    it('should set currentMission and currentWorld', () => {
      useGameStore.getState().startMission('world_1', 'm1_1')
      const state = useGameStore.getState()
      expect(state.currentMission).toBe('m1_1')
      expect(state.currentWorld).toBe('world_1')
    })

    it('should reset sessionScore to 0', () => {
      useGameStore.setState({ sessionScore: 500 })
      useGameStore.getState().startMission('world_1', 'm1_1')
      expect(useGameStore.getState().sessionScore).toBe(0)
    })
  })

  describe('completeMission', () => {
    it('should award 3 stars when time remaining > 50%', () => {
      useGameStore.getState().startMission('world_1', 'm1_1')
      useGameStore.getState().completeMission('m1_1', 100, 180) // 55% remaining
      expect(useGameStore.getState().missionStars['m1_1']).toBe(3)
      expect(useGameStore.getState().totalXP).toBe(200)
    })

    it('should award 2 stars when time remaining 25–50%', () => {
      useGameStore.getState().startMission('world_1', 'm1_1')
      useGameStore.getState().completeMission('m1_1', 60, 180) // 33% remaining
      expect(useGameStore.getState().missionStars['m1_1']).toBe(2)
      expect(useGameStore.getState().totalXP).toBe(150)
    })

    it('should award 1 star when time remaining < 25%', () => {
      useGameStore.getState().startMission('world_1', 'm1_1')
      useGameStore.getState().completeMission('m1_1', 30, 180) // 16% remaining
      expect(useGameStore.getState().missionStars['m1_1']).toBe(1)
      expect(useGameStore.getState().totalXP).toBe(100)
    })

    it('should add mission to completedMissions and store lastResult', () => {
      useGameStore.getState().startMission('world_1', 'm1_1')
      useGameStore.getState().completeMission('m1_1', 100, 180)
      const state = useGameStore.getState()
      expect(state.completedMissions).toContain('m1_1')
      expect(state.lastResult?.status).toBe('completed')
      expect(state.lastResult?.stars).toBe(3)
    })

    it('should auto-unlock world_2 after completing all 3 missions in world_1', () => {
      useGameStore.getState().completeMission('m1_1', 100, 180)
      useGameStore.getState().completeMission('m1_2', 100, 180)
      expect(useGameStore.getState().unlockedWorlds).not.toContain('world_2')

      useGameStore.getState().completeMission('m1_3', 80, 120)
      expect(useGameStore.getState().unlockedWorlds).toContain('world_2')
      expect(useGameStore.getState().lastResult?.unlockedNextWorld).toBe(true)
    })

    it('should keep highest star rating on replay', () => {
      useGameStore.getState().completeMission('m1_1', 120, 180) // 3 stars
      useGameStore.getState().completeMission('m1_1', 10, 180) // 1 star replay
      expect(useGameStore.getState().missionStars['m1_1']).toBe(3)
      expect(useGameStore.getState().totalXP).toBe(200)
    })
  })

  describe('failMission', () => {
    it('should record gameover status without marking mission completed', () => {
      useGameStore.getState().startMission('world_1', 'm1_1')
      useGameStore.getState().catchObject()
      useGameStore.getState().failMission('m1_1', 3)
      const state = useGameStore.getState()
      expect(state.isPlaying).toBe(false)
      expect(state.completedMissions).not.toContain('m1_1')
      expect(state.lastResult?.status).toBe('gameover')
      expect(state.lastResult?.caught).toBe(1)
    })
  })

  describe('catchObject', () => {
    it('should increment objectsCaught and sessionScore', () => {
      useGameStore.getState().catchObject()
      const state = useGameStore.getState()
      expect(state.objectsCaught).toBe(1)
      expect(state.sessionScore).toBe(10)
    })
  })

  describe('unlockWorld', () => {
    it('should add world to unlockedWorlds', () => {
      useGameStore.getState().unlockWorld('world_2')
      expect(useGameStore.getState().unlockedWorlds).toContain('world_2')
    })

    it('should not duplicate if world already unlocked', () => {
      useGameStore.getState().unlockWorld('world_1')
      useGameStore.getState().unlockWorld('world_1')
      expect(
        useGameStore.getState().unlockedWorlds.filter((w) => w === 'world_1')
          .length
      ).toBe(1)
    })
  })
})
