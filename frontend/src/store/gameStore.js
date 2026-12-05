import { create } from 'zustand'
import { immer } from 'zustand/middleware/immer'
import levelsData from '@/data/levels.json'
import { calculateStars, calculateXP, getTotalXPFromMissions } from '@/utils/scoring'
import {
  getAllMissionProgress,
  getSetting,
  saveMissionProgress,
  updateSetting,
  upsertLeaderboardScore,
} from '@/utils/db'
import { audioManager } from '@/utils/audio'

const computeUnlockedWorlds = (completedMissions) => {
  const unlocked = ['world_1']
  const worlds = levelsData.worlds || []

  for (let i = 0; i < worlds.length - 1; i++) {
    const current = worlds[i]
    const next = worlds[i + 1]
    const doneInWorld = current.missions.filter((m) =>
      completedMissions.includes(m.id)
    ).length
    if (doneInWorld >= 3 && next && !unlocked.includes(next.id)) {
      unlocked.push(next.id)
    }
  }

  return unlocked
}

const findWorldForMission = (missionId) => {
  for (const world of levelsData.worlds || []) {
    if (world.missions.some((m) => m.id === missionId)) {
      return world.id
    }
  }
  return 'world_1'
}

export const useGameStore = create(
  immer((set, get) => ({
    // --- Core Game State ---
    currentWorld: null,
    currentMission: null,
    completedMissions: [],
    missionStars: {},
    totalXP: 0,
    unlockedWorlds: ['world_1'],
    unlockedCharacters: ['default', 'cat', 'robot', 'astronaut'],
    selectedCharacter: 'default',
    playerName: 'Petualang Cilik',
    sfxEnabled: true,
    cameraNoticeAccepted: false,
    preferVirtualMode: false,
    isHydrated: false,

    // --- Session State ---
    isPlaying: false,
    sessionScore: 0,
    sessionStartTime: null,
    objectsCaught: 0,
    lastResult: null, // { status: 'completed'|'gameover', missionId, worldId, stars, xpGain, caught, targetCount, unlockedNextWorld }

    // --- Selectors / Helpers ---
    getMissionProgress: (_worldId, missionId) => {
      const id = missionId || _worldId
      return get().missionStars[id] || 0
    },

    getWorldCompletedCount: (worldId) => {
      const world = (levelsData.worlds || []).find((w) => w.id === worldId)
      if (!world) return 0
      const completed = get().completedMissions
      return world.missions.filter((m) => completed.includes(m.id)).length
    },

    // --- Persistence Hydration ---
    hydrateFromDB: async () => {
      try {
        const [savedMissions, sfxSetting, nameSetting, avatarSetting] =
          await Promise.all([
            getAllMissionProgress(),
            getSetting('sfxEnabled'),
            getSetting('playerName'),
            getSetting('selectedCharacter'),
          ])

        const missionStars = {}
        const completedMissions = []

        for (const item of savedMissions || []) {
          if (item.missionId) {
            if (!completedMissions.includes(item.missionId)) {
              completedMissions.push(item.missionId)
            }
            missionStars[item.missionId] = Math.max(
              missionStars[item.missionId] || 0,
              item.stars || 1
            )
          }
        }

        const totalXP = getTotalXPFromMissions(missionStars)
        const unlockedWorlds = computeUnlockedWorlds(completedMissions)
        const sfxEnabled = sfxSetting ? Boolean(sfxSetting.value) : true
        const playerName = nameSetting?.value || 'Petualang Cilik'
        const selectedCharacter = avatarSetting?.value || 'default'

        audioManager.toggleSFX(sfxEnabled)

        set((state) => {
          state.completedMissions = completedMissions
          state.missionStars = missionStars
          state.totalXP = totalXP
          state.unlockedWorlds = unlockedWorlds
          state.sfxEnabled = sfxEnabled
          state.playerName = playerName
          state.selectedCharacter = selectedCharacter
          state.isHydrated = true
        })
      } catch (err) {
        console.error('Failed to hydrate game state:', err)
        set((state) => {
          state.isHydrated = true
        })
      }
    },

    // --- Actions ---
    startMission: (worldId, missionId) =>
      set((state) => {
        state.currentWorld = worldId
        state.currentMission = missionId
        state.isPlaying = true
        state.sessionScore = 0
        state.sessionStartTime = Date.now()
        state.objectsCaught = 0
        state.lastResult = null
      }),

    catchObject: () =>
      set((state) => {
        state.objectsCaught += 1
        state.sessionScore += 10
      }),

    completeMission: (missionId, timeRemaining, maxTime) => {
      const stars = calculateStars(timeRemaining, maxTime)
      const xpGain = calculateXP(stars)
      let snapshotForSave = null

      set((state) => {
        const worldId = state.currentWorld || findWorldForMission(missionId)
        const prevStars = state.missionStars[missionId] || 0
        const bestStars = Math.max(prevStars, stars)
        const prevXP = calculateXP(prevStars)
        const bestXP = calculateXP(bestStars)

        if (!state.completedMissions.includes(missionId)) {
          state.completedMissions.push(missionId)
        }
        state.missionStars[missionId] = bestStars
        state.totalXP += Math.max(0, bestXP - prevXP)

        const prevUnlockedCount = state.unlockedWorlds.length
        const nextUnlocked = computeUnlockedWorlds(state.completedMissions)
        nextUnlocked.forEach((wId) => {
          if (!state.unlockedWorlds.includes(wId)) {
            state.unlockedWorlds.push(wId)
          }
        })
        const unlockedNextWorld = state.unlockedWorlds.length > prevUnlockedCount

        state.lastResult = {
          status: 'completed',
          missionId,
          worldId,
          stars,
          xpGain,
          caught: state.objectsCaught,
          score: state.sessionScore,
          unlockedNextWorld,
        }
        state.isPlaying = false
        state.currentMission = null

        const totalStars = Object.values(state.missionStars).reduce(
          (sum, s) => sum + s,
          0
        )
        snapshotForSave = {
          worldId,
          missionId,
          bestStars,
          bestXP,
          score: state.sessionScore,
          playerName: state.playerName,
          avatar: state.selectedCharacter,
          totalXP: state.totalXP,
          missionsCompleted: state.completedMissions.length,
          totalStars,
        }
      })

      if (snapshotForSave) {
        saveMissionProgress(
          snapshotForSave.worldId,
          snapshotForSave.missionId,
          snapshotForSave.bestStars,
          snapshotForSave.bestXP,
          snapshotForSave.score
        ).catch(() => {})

        upsertLeaderboardScore({
          playerName: snapshotForSave.playerName,
          avatar: snapshotForSave.avatar,
          totalXP: snapshotForSave.totalXP,
          missionsCompleted: snapshotForSave.missionsCompleted,
          totalStars: snapshotForSave.totalStars,
        }).catch(() => {})
      }

      return { stars, xpGain }
    },

    failMission: (missionId, targetCount) =>
      set((state) => {
        const worldId = state.currentWorld || findWorldForMission(missionId)
        state.lastResult = {
          status: 'gameover',
          missionId,
          worldId,
          stars: 0,
          xpGain: 0,
          caught: state.objectsCaught,
          targetCount,
          unlockedNextWorld: false,
        }
        state.isPlaying = false
        state.currentMission = null
      }),

    clearResult: () =>
      set((state) => {
        state.lastResult = null
      }),

    unlockWorld: (worldId) =>
      set((state) => {
        if (!state.unlockedWorlds.includes(worldId)) {
          state.unlockedWorlds.push(worldId)
        }
      }),

    setPlayerProfile: (name, characterId) => {
      const cleanName = (name || '').trim() || 'Petualang Cilik'
      set((state) => {
        state.playerName = cleanName
        if (characterId) {
          state.selectedCharacter = characterId
        }
      })
      updateSetting('playerName', cleanName).catch(() => {})
      if (characterId) {
        updateSetting('selectedCharacter', characterId).catch(() => {})
      }
      const st = get()
      const totalStars = Object.values(st.missionStars).reduce(
        (sum, s) => sum + s,
        0
      )
      if (st.totalXP > 0 || st.completedMissions.length > 0) {
        upsertLeaderboardScore({
          playerName: cleanName,
          avatar: characterId || st.selectedCharacter,
          totalXP: st.totalXP,
          missionsCompleted: st.completedMissions.length,
          totalStars,
        }).catch(() => {})
      }
    },

    toggleSFX: () => {
      const next = !get().sfxEnabled
      audioManager.toggleSFX(next)
      set((state) => {
        state.sfxEnabled = next
      })
      updateSetting('sfxEnabled', next).catch(() => {})
    },

    acceptCameraNotice: () =>
      set((state) => {
        state.cameraNoticeAccepted = true
      }),

    setPreferVirtualMode: (prefer) =>
      set((state) => {
        state.preferVirtualMode = Boolean(prefer)
      }),

    reset: () =>
      set((state) => {
        state.isPlaying = false
        state.sessionScore = 0
        state.objectsCaught = 0
        state.currentMission = null
        state.lastResult = null
      }),

    selectCharacter: (characterId) => {
      set((state) => {
        state.selectedCharacter = characterId
      })
      updateSetting('selectedCharacter', characterId).catch(() => {})
    },

    // Reset entire store (for testing)
    resetAll: () =>
      set((state) => {
        state.currentWorld = null
        state.currentMission = null
        state.completedMissions = []
        state.missionStars = {}
        state.totalXP = 0
        state.unlockedWorlds = ['world_1']
        state.unlockedCharacters = ['default', 'cat', 'robot', 'astronaut']
        state.selectedCharacter = 'default'
        state.playerName = 'Petualang Cilik'
        state.sfxEnabled = true
        state.cameraNoticeAccepted = false
        state.preferVirtualMode = false
        state.isPlaying = false
        state.sessionScore = 0
        state.sessionStartTime = null
        state.objectsCaught = 0
        state.lastResult = null
      }),
  }))
)
