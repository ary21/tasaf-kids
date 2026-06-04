import { useState, useEffect } from 'react'
import { useGameStore } from '@/store/gameStore'
import { useLevelData } from '@/hooks/useLevelData'
import LevelSelect from '@/components/game/LevelSelect'
import WorldMap from '@/components/game/WorldMap'

export default function Home() {
  const [selectedWorld, setSelectedWorld] = useState(null)
  const { getAllWorlds } = useLevelData()
  const unlockedWorlds = useGameStore(state => state.unlockedWorlds)
  const totalXP = useGameStore(state => state.totalXP)
  const worlds = getAllWorlds()

  const handleSelectWorld = (worldId) => {
    if (unlockedWorlds.includes(worldId)) {
      setSelectedWorld(worldId)
    }
  }

  const handleBackToWorlds = () => {
    setSelectedWorld(null)
  }

  return (
    <div className="w-full h-screen flex flex-col bg-gradient-to-b from-indigo-500 to-purple-600 overflow-hidden">
      {/* Header */}
      <div className="px-4 pt-4 pb-2">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold text-white">Tasaf Kids</h1>
          <div className="bg-white/20 backdrop-blur px-3 py-1 rounded-full">
            <span className="text-white font-semibold text-sm">⭐ {totalXP} XP</span>
          </div>
        </div>
        <p className="text-indigo-100 text-sm mt-1">Cari, telusuri, temukan!</p>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        {selectedWorld ? (
          <LevelSelect 
            worldId={selectedWorld} 
            onBack={handleBackToWorlds}
          />
        ) : (
          <WorldMap 
            worlds={worlds}
            unlockedWorlds={unlockedWorlds}
            onSelectWorld={handleSelectWorld}
          />
        )}
      </div>
    </div>
  )
}
