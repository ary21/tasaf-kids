import { useGameStore } from '@/store/gameStore'
import MissionCard from '@/components/game/MissionCard'
import { useLevelData } from '@/hooks/useLevelData'

export default function LevelSelect({ worldId, onBack }) {
  const { getWorldById } = useLevelData()
  const world = getWorldById(worldId)
  const missionStars = useGameStore((state) => state.missionStars)
  const startMission = useGameStore((state) => state.startMission)

  if (!world) {
    return <div className="text-white p-4">Dunia tidak ditemukan</div>
  }

  const handleStartMission = (missionId) => {
    startMission(worldId, missionId)
  }

  return (
    <div className="w-full h-full flex flex-col overflow-hidden pb-20">
      {/* Header */}
      <div className="px-4 pt-3 pb-3 flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          className="w-10 h-10 rounded-full bg-white/20 text-white text-xl flex items-center justify-center hover:bg-white/30 transition active:scale-95"
          aria-label="Kembali ke daftar dunia"
        >
          ←
        </button>
        <div>
          <h2 className="text-xl font-bold text-white">{world.name}</h2>
          <p className="text-indigo-100 text-xs">{world.description}</p>
        </div>
      </div>

      {/* Missions Grid */}
      <div className="flex-1 overflow-y-auto px-4 pb-6">
        <div className="grid grid-cols-1 gap-3 py-1">
          {world.missions.map((mission) => (
            <MissionCard
              key={mission.id}
              mission={mission}
              stars={missionStars[mission.id] || 0}
              onStart={handleStartMission}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
