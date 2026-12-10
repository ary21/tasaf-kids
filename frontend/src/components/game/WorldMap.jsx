import { useGameStore } from '@/store/gameStore'
import { useAuthStore } from '@/store/authStore'

const WORLD_ICONS = {
  world_1: '🏡',
  world_2: '🌳',
  world_3: '🛤️',
  world_4: '🌲',
  world_5: '🏙️',
  world_6: '🏖️',
}

export default function WorldMap({
  worlds,
  unlockedWorlds,
  onSelectWorld,
  onQuickPlay,
  onOpenPremium,
}) {
  const completedMissions = useGameStore((state) => state.completedMissions)
  const missionStars = useGameStore((state) => state.missionStars)
  const isPremium = useAuthStore((state) => state.isPremium())

  const freeWorlds = worlds.filter((w) => w.tier !== 'premium')
  const totalFreeMissions = freeWorlds.reduce(
    (acc, w) => acc + w.missions.length,
    0
  )

  return (
    <div className="w-full h-full flex flex-col px-4 py-4 gap-4 overflow-y-auto pb-24">
      {/* Hero Quick Play Card (US-001) */}
      <div className="bg-white/15 backdrop-blur-md border border-white/25 rounded-2xl p-4 flex items-center justify-between gap-3 shadow-lg">
        <div>
          <span className="inline-block text-xs font-bold uppercase tracking-wider bg-amber-400 text-slate-900 px-2.5 py-0.5 rounded-full mb-1">
            {isPremium
              ? '👑 Premium Aktif • Semua Dunia Terbuka'
              : `Gratis • ${totalFreeMissions} Misi Tersedia`}
          </span>
          <h2 className="text-white text-lg font-extrabold">Siap Berpetualang?</h2>
          <p className="text-indigo-100 text-xs">
            Bergerak aktif dan temukan objek seru di sekitarmu!
          </p>
        </div>
        <button
          type="button"
          onClick={onQuickPlay}
          className="bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 font-extrabold px-4 py-3 rounded-xl shadow-md active:scale-95 transition whitespace-nowrap text-sm min-h-[48px]"
        >
          🚀 Mulai Bermain
        </button>
      </div>

      <div className="flex items-center justify-between mt-1">
        <h2 className="text-white text-base font-bold">Pilih Dunia Eksplorasi</h2>
        <span className="text-indigo-100 text-xs">
          {completedMissions.filter((id) => id.startsWith('m')).length}/
          {worlds.reduce((acc, w) => acc + w.missions.length, 0)} Selesai
        </span>
      </div>

      <div className="grid grid-cols-1 gap-3">
        {worlds.map((world) => {
          const requiresPremium = world.tier === 'premium'
          const isPremiumLocked = requiresPremium && !isPremium
          const isUnlocked = requiresPremium
            ? isPremium
            : unlockedWorlds.includes(world.id)

          const completedCount = world.missions.filter((m) =>
            completedMissions.includes(m.id)
          ).length
          const earnedStars = world.missions.reduce(
            (sum, m) => sum + (missionStars[m.id] || 0),
            0
          )
          const totalMissions = world.missions.length
          const progress =
            totalMissions > 0
              ? Math.round((completedCount / totalMissions) * 100)
              : 0

          const handleCardClick = () => {
            if (isPremiumLocked) {
              onOpenPremium?.()
              return
            }
            if (isUnlocked) {
              onSelectWorld(world.id)
            }
          }

          return (
            <button
              key={world.id}
              type="button"
              data-testid={`world-${world.id}`}
              onClick={handleCardClick}
              disabled={!isUnlocked && !isPremiumLocked}
              className={`relative p-4 rounded-2xl transition-all transform active:scale-98 text-left ${
                isUnlocked
                  ? 'bg-white shadow-lg hover:shadow-xl cursor-pointer'
                  : isPremiumLocked
                  ? 'bg-gradient-to-r from-amber-50/90 to-indigo-50/90 border-2 border-amber-300 shadow cursor-pointer'
                  : 'bg-white/40 opacity-70 cursor-not-allowed'
              }`}
            >
              <div className="flex justify-between items-start gap-3">
                <div className="w-12 h-12 rounded-xl bg-indigo-50 flex items-center justify-center text-2xl shrink-0">
                  {WORLD_ICONS[world.id] || '🗺️'}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <h3
                      className={`font-bold text-base truncate ${
                        isUnlocked || isPremiumLocked
                          ? 'text-gray-900'
                          : 'text-gray-700'
                      }`}
                    >
                      {world.name}
                    </h3>
                    {requiresPremium && (
                      <span className="text-[10px] font-extrabold uppercase bg-amber-400 text-slate-950 px-2 py-0.5 rounded-full">
                        👑 Premium
                      </span>
                    )}
                  </div>
                  <p className="text-xs mt-0.5 text-gray-600">
                    {world.description}
                  </p>
                </div>

                {isUnlocked ? (
                  <div className="flex flex-col items-end gap-1 shrink-0">
                    <span className="text-xs font-bold bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full">
                      {completedCount}/{totalMissions} Misi
                    </span>
                    {earnedStars > 0 && (
                      <span className="text-xs font-semibold text-amber-600">
                        ⭐ {earnedStars}/{totalMissions * 3}
                      </span>
                    )}
                  </div>
                ) : isPremiumLocked ? (
                  <div className="flex flex-col items-end gap-1 shrink-0">
                    <span className="text-xl">🔒</span>
                    <span className="text-[11px] font-bold text-amber-700">
                      Buka Akses
                    </span>
                  </div>
                ) : (
                  <div className="flex flex-col items-end gap-1 shrink-0">
                    <span className="text-xl">🔒</span>
                    <span className="text-[11px] font-semibold text-gray-700">
                      Terkunci
                    </span>
                  </div>
                )}
              </div>

              {isUnlocked && (
                <div className="mt-3 w-full bg-gray-100 rounded-full h-2.5 overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-indigo-500 to-emerald-500 h-full transition-all duration-500"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              )}
            </button>
          )
        })}
      </div>

      <div className="mt-2 p-3 rounded-xl bg-white/10 text-indigo-100 text-xs text-center">
        💡 Selesaikan 3 misi di setiap dunia gratis untuk membuka dunia berikutnya!
      </div>
    </div>
  )
}
