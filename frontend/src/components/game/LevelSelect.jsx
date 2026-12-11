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
      {/* Header (Reference Screen 2 Style) */}
      <div className="px-4 pt-2 pb-3 flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          className="w-10 h-10 rounded-full bg-sky-900/45 border border-sky-200/40 text-white text-xl flex items-center justify-center hover:bg-sky-900/65 transition active:scale-95 backdrop-blur-md"
          aria-label="Kembali ke daftar dunia"
        >
          ←
        </button>
        <div className="min-w-0">
          <h2 className="text-lg sm:text-xl font-extrabold text-white drop-shadow-sm truncate">
            {world.name}
          </h2>
          <p className="text-sky-100 text-xs truncate">{world.description}</p>
        </div>
      </div>

      <div className="px-4 pb-1">
        <p className="text-white/95 font-extrabold text-sm">Daftar Misi</p>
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
