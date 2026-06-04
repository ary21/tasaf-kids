import { useState, useEffect } from 'react'
import { useGameStore } from '@/store/gameStore'
import MissionCard from '@/components/game/MissionCard'
import { useLevelData } from '@/hooks/useLevelData'

export default function LevelSelect({ worldId, onBack }) {
  const { getWorldById } = useLevelData()
  const world = getWorldById(worldId)
  const { getMissionProgress, startMission } = useGameStore()

  if (!world) {
    return <div className="text-white p-4">World not found</div>
  }

  const handleStartMission = (missionId) => {
    startMission(worldId, missionId)
  }

  return (
    <div className="w-full h-full flex flex-col bg-gradient-to-b from-indigo-500 to-purple-600 overflow-hidden">
      {/* Header */}
      <div className="px-4 pt-4 pb-3 flex items-center gap-3">
        <button
          onClick={onBack}
          className="text-white text-2xl hover:opacity-75 transition"
          aria-label="Back to worlds"
        >
          ←
        </button>
        <div>
          <h2 className="text-xl font-bold text-white">{world.name}</h2>
          <p className="text-indigo-100 text-xs">{world.description}</p>
        </div>
      </div>

      {/* Missions Grid */}
      <div className="flex-1 overflow-y-auto px-4 pb-4">
        <div className="grid grid-cols-1 gap-3 py-2">
          {world.missions.map((mission) => (
            <MissionCard
              key={mission.id}
              mission={mission}
              stars={getMissionProgress(worldId, mission.id)}
              onStart={() => handleStartMission(mission.id)}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
