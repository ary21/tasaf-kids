import { useEffect, useCallback } from 'react'
import { useGameStore } from '@/store/gameStore'
import { useLevelData } from '@/hooks/useLevelData'
import { useTimer } from '@/hooks/useTimer'
import { audioManager } from '@/utils/audio'
import ARCanvas from '@/components/ar/ARCanvas'
import MissionHUD from '@/components/game/MissionHUD'
import RewardScreen from '@/components/game/RewardScreen'
import GameOverScreen from '@/components/game/GameOverScreen'

export default function Game() {
  const currentWorld = useGameStore((state) => state.currentWorld)
  const currentMission = useGameStore((state) => state.currentMission)
  const isPlaying = useGameStore((state) => state.isPlaying)
  const lastResult = useGameStore((state) => state.lastResult)
  const cameraNoticeAccepted = useGameStore((state) => state.cameraNoticeAccepted)
  const preferVirtualMode = useGameStore((state) => state.preferVirtualMode)
  const unlockedWorlds = useGameStore((state) => state.unlockedWorlds)

  const { getMissionById, getNextMission } = useLevelData()

  const activeMissionId = currentMission || lastResult?.missionId
  const activeWorldId = currentWorld || lastResult?.worldId
  const mission = getMissionById(activeWorldId, activeMissionId)

  const handleTimeExpire = useCallback(() => {
    if (!mission) return
    const state = useGameStore.getState()
    if (!state.isPlaying) return
    if (state.objectsCaught >= mission.targetCount) {
      state.completeMission(mission.id, 0, mission.timeLimit)
    } else {
      state.failMission(mission.id, mission.targetCount)
    }
  }, [mission])

  const handleTick = useCallback((nextRemaining) => {
    if (nextRemaining > 0 && nextRemaining <= 10) {
      audioManager.play('tick')
    }
  }, [])

  const { remaining, start, pause, reset: resetTimer } = useTimer(
    mission?.timeLimit || 180,
    {
      onExpire: handleTimeExpire,
      onTick: handleTick,
      autoStart: false,
    }
  )

  // Start timer only once player is past camera prompt and actively playing
  useEffect(() => {
    if (!mission) return
    if (isPlaying && (cameraNoticeAccepted || preferVirtualMode)) {
      start()
    } else {
      pause()
    }
  }, [isPlaying, cameraNoticeAccepted, preferVirtualMode, mission, start, pause])

  // Reset timer whenever active mission changes
  useEffect(() => {
    if (mission && isPlaying) {
      resetTimer(mission.timeLimit)
      if (cameraNoticeAccepted || preferVirtualMode) {
        start()
      }
    }
  }, [currentMission, mission, isPlaying, cameraNoticeAccepted, preferVirtualMode, resetTimer, start])

  const handleTargetReached = useCallback(() => {
    if (!mission) return
    pause()
    useGameStore.getState().completeMission(mission.id, remaining, mission.timeLimit)
  }, [mission, pause, remaining])

  const handleExitToMenu = () => {
    pause()
    useGameStore.getState().reset()
  }

  const handleReplay = () => {
    if (!mission || !activeWorldId) return
    resetTimer(mission.timeLimit)
    useGameStore.getState().startMission(activeWorldId, mission.id)
  }

  const nextMissionEntry =
    mission && activeWorldId ? getNextMission(activeWorldId, mission.id) : null
  const canPlayNext =
    nextMissionEntry && unlockedWorlds.includes(nextMissionEntry.worldId)

  const handleNextMission = () => {
    if (!canPlayNext) return
    resetTimer(nextMissionEntry.mission.timeLimit)
    useGameStore
      .getState()
      .startMission(nextMissionEntry.worldId, nextMissionEntry.mission.id)
  }

  if (!mission) {
    return (
      <div className="w-full h-screen flex flex-col items-center justify-center bg-slate-900 text-white p-4">
        <p className="mb-4 font-bold">Misi tidak ditemukan</p>
        <button
          type="button"
          onClick={handleExitToMenu}
          className="bg-indigo-600 px-5 py-2.5 rounded-xl font-bold"
        >
          Kembali ke Menu
        </button>
      </div>
    )
  }

  return (
    <div className="w-full h-screen relative bg-black overflow-hidden">
      {/* AR / Virtual Gameplay Canvas */}
      {isPlaying && (
        <ARCanvas mission={mission} onTargetReached={handleTargetReached} />
      )}

      {/* Mission HUD */}
      {!lastResult && (
        <MissionHUD
          mission={mission}
          timeRemaining={remaining}
          onExit={handleExitToMenu}
        />
      )}

      {/* Reward Screen (US-011) */}
      {lastResult?.status === 'completed' && (
        <RewardScreen
          stars={lastResult.stars}
          xp={lastResult.xpGain}
          mission={mission}
          unlockedNextWorld={lastResult.unlockedNextWorld}
          onNextMission={canPlayNext ? handleNextMission : null}
          onReplay={handleReplay}
          onClose={handleExitToMenu}
        />
      )}

      {/* Game Over Screen (US-012) */}
      {lastResult?.status === 'gameover' && (
        <GameOverScreen
          mission={mission}
          caught={lastResult.caught}
          onRetry={handleReplay}
          onClose={handleExitToMenu}
        />
      )}
    </div>
  )
}
