import { useGameStore } from '@/store/gameStore'

export default function WorldMap({ worlds, unlockedWorlds, onSelectWorld }) {
  return (
    <div className="w-full h-full flex flex-col px-4 py-6 gap-3 overflow-y-auto">
      <div className="text-center mb-2">
        <h2 className="text-white text-lg font-bold">Pilih World</h2>
        <p className="text-indigo-100 text-sm">Jelajahi dunia dan selesaikan misi</p>
      </div>

      <div className="grid grid-cols-1 gap-3">
        {worlds.map((world) => {
          const isUnlocked = unlockedWorlds.includes(world.id)
          const completedCount = useGameStore(state =>
            state.completedMissions.filter(m => m.startsWith(world.id)).length
          )
          const totalMissions = world.missions.length
          const progress = Math.round((completedCount / totalMissions) * 100)

          return (
            <button
              key={world.id}
              onClick={() => onSelectWorld(world.id)}
              disabled={!isUnlocked}
              className={`relative p-4 rounded-xl transition-all transform active:scale-95 ${
                isUnlocked
                  ? 'bg-white shadow-lg hover:shadow-xl cursor-pointer'
                  : 'bg-gray-300 opacity-50 cursor-not-allowed'
              }`}
            >
              <div className="flex justify-between items-start">
                <div className="text-left flex-1">
                  <h3 className={`font-bold text-lg ${isUnlocked ? 'text-gray-900' : 'text-gray-500'}`}>
                    {world.name}
                  </h3>
                  <p className={`text-sm ${isUnlocked ? 'text-gray-600' : 'text-gray-400'}`}>
                    {world.description}
                  </p>
                </div>

                {isUnlocked && (
                  <div className="flex flex-col items-end gap-2">
                    <span className="text-2xl">{isUnlocked ? '🔓' : '🔒'}</span>
                    <div className="text-xs font-semibold text-indigo-600">
                      {completedCount}/{totalMissions}
                    </div>
                  </div>
                )}

                {!isUnlocked && (
                  <span className="text-2xl">🔒</span>
                )}
              </div>

              {isUnlocked && (
                <div className="mt-3 w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-indigo-500 to-purple-500 h-full transition-all"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              )}
            </button>
          )
        })}
      </div>

      <div className="mt-6 pt-4 border-t border-indigo-300 text-indigo-100 text-xs text-center">
        <p>💡 Selesaikan 3 misi di setiap world untuk unlock world berikutnya</p>
      </div>
    </div>
  )
}
