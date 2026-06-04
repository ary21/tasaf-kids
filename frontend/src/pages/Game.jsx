import { useState, useEffect } from 'react'
import { useGameStore } from '@/store/gameStore'
import { useLevelData } from '@/hooks/useLevelData'
import ARCanvas from '@/components/ar/ARCanvas'
import MissionHUD from '@/components/game/MissionHUD'
import RewardScreen from '@/components/game/RewardScreen'

export default function Game() {
  const currentWorld = useGameStore(state => state.currentWorld)
  const currentMission = useGameStore(state => state.currentMission)
  const [showReward, setShowReward] = useState(false)
  const [rewardData, setRewardData] = useState(null)
  const { getMissionById } = useLevelData()

  const mission = getMissionById(currentWorld, currentMission)

  const handleMissionComplete = (stars, xp) => {
    setRewardData({ stars, xp })
    setShowReward(true)
  }

  const handleRewardClose = () => {
    setShowReward(false)
    const { reset } = useGameStore.getState()
    reset()
  }

  if (!mission) {
    return <div className="text-white">Mission not found</div>
  }

  return (
    <div className="w-full h-screen relative bg-black overflow-hidden">
      {/* AR Canvas */}
      <ARCanvas 
        mission={mission}
        onComplete={handleMissionComplete}
      />

      {/* Mission HUD */}
      {!showReward && (
        <MissionHUD mission={mission} />
      )}

      {/* Reward Screen */}
      {showReward && rewardData && (
        <RewardScreen 
          stars={rewardData.stars}
          xp={rewardData.xp}
          mission={mission}
          onClose={handleRewardClose}
        />
      )}
    </div>
  )
}
