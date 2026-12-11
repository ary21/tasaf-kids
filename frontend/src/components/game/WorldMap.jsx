import { useGameStore } from '@/store/gameStore'
import { useAuthStore } from '@/store/authStore'

const WORLD_THEMES = {
  world_1: {
    icon: '🏡',
    planetBadge: '🪐',
    thumbBg: 'from-emerald-300 via-teal-400 to-sky-500',
    hillColor: 'bg-emerald-500/70',
  },
  world_2: {
    icon: '🌳',
    planetBadge: '🌿',
    thumbBg: 'from-lime-300 via-emerald-400 to-teal-600',
    hillColor: 'bg-green-600/70',
  },
  world_3: {
    icon: '🛸',
    planetBadge: '✨',
    thumbBg: 'from-sky-300 via-cyan-400 to-blue-600',
    hillColor: 'bg-blue-700/65',
  },
  world_4: {
    icon: '🌲',
    planetBadge: '🌙',
    thumbBg: 'from-teal-300 via-emerald-500 to-cyan-700',
    hillColor: 'bg-emerald-700/70',
  },
  world_5: {
    icon: '🤖',
    planetBadge: '🛰️',
    thumbBg: 'from-cyan-300 via-sky-500 to-indigo-600',
    hillColor: 'bg-indigo-700/70',
  },
  world_6: {
    icon: '🏝️',
    planetBadge: '☀️',
    thumbBg: 'from-amber-200 via-sky-400 to-blue-600',
    hillColor: 'bg-amber-400/80',
  },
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
  const totalAllMissions = worlds.reduce((acc, w) => acc + w.missions.length, 0)
  const completedARCount = completedMissions.filter((id) =>
    id.startsWith('m')
  ).length
  const overallProgress =
    totalAllMissions > 0
      ? Math.min(100, Math.round((completedARCount / totalAllMissions) * 100))
      : 0

  return (
    <div className="w-full h-full flex flex-col px-4 py-3 gap-3.5 overflow-y-auto pb-24">
      <div className="flex items-center justify-between">
        <h2 className="text-white text-lg font-extrabold drop-shadow-sm">
          Area Petualangan Planet
        </h2>
        <span className="text-sky-100 text-xs font-bold bg-sky-900/35 px-2.5 py-0.5 rounded-full border border-sky-200/30">
          {completedARCount}/{totalAllMissions} Misi
        </span>
      </div>

      {/* Warm Amber/Orange Hero Banner with Progress Bar (matches reference image Screen 1!) */}
      <div className="bg-gradient-to-r from-amber-400 via-orange-400 to-orange-500 border border-amber-200/70 rounded-2xl p-4 shadow-xl">
        <div className="flex items-center justify-between gap-3">
          <div className="flex-1 min-w-0">
            <span className="inline-block text-[11px] font-extrabold uppercase tracking-wider bg-slate-950/15 text-slate-950 px-2.5 py-0.5 rounded-full mb-1">
              {isPremium
                ? '👑 Semua Planet Terbuka'
                : `Gratis • ${totalFreeMissions} Misi Tersedia`}
            </span>
            <h3 className="text-slate-950 text-base sm:text-lg font-extrabold leading-tight">
              Selesaikan Misi Eksplorasi!
            </h3>
            <div className="mt-2 w-full bg-amber-950/20 rounded-full h-2.5 overflow-hidden">
              <div
                className="bg-yellow-200 h-full rounded-full transition-all duration-500"
                style={{ width: `${Math.max(12, overallProgress)}%` }}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={onQuickPlay}
            className="bg-sky-600 hover:bg-sky-500 text-white font-extrabold px-4 py-3 rounded-xl shadow-md active:scale-95 transition whitespace-nowrap text-xs sm:text-sm min-h-[48px] border border-sky-300/50"
          >
            🚀 Mulai Bermain
          </button>
        </div>
      </div>

      {/* Planetary World Cards with Illustrated Left Thumbnail + Frosted Blue Glass */}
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

          const theme = WORLD_THEMES[world.id] || WORLD_THEMES.world_1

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
              className={`relative p-3 rounded-2xl transition-all transform active:scale-98 text-left backdrop-blur-md border ${
                isUnlocked
                  ? 'bg-sky-900/45 hover:bg-sky-900/55 border-sky-200/40 shadow-xl cursor-pointer'
                  : isPremiumLocked
                  ? 'bg-sky-950/45 hover:bg-sky-900/50 border-amber-300/70 shadow-lg cursor-pointer'
                  : 'bg-sky-950/30 border-sky-200/20 opacity-70 cursor-not-allowed'
              }`}
            >
              <div className="flex items-center gap-3.5">
                {/* Left Illustrated Biome/Planet Thumbnail (Reference UI Style) */}
                <div
                  className={`w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-b ${theme.thumbBg} relative overflow-hidden flex items-center justify-center shrink-0 shadow-inner border border-white/40`}
                >
                  <span className="absolute top-1 right-1.5 text-xs opacity-90">
                    {theme.planetBadge}
                  </span>
                  <div
                    className={`absolute -bottom-3 inset-x-0 h-7 rounded-t-full ${theme.hillColor}`}
                  />
                  <span className="relative z-10 text-3xl drop-shadow">
                    {theme.icon}
                  </span>
                </div>

                {/* Title & Progress Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <h3 className="font-extrabold text-base text-white truncate drop-shadow-sm">
                      {world.name}
                    </h3>
                    {requiresPremium && (
                      <span className="text-[10px] font-extrabold uppercase bg-amber-400 text-slate-950 px-2 py-0.5 rounded-full">
                        👑 Premium
                      </span>
                    )}
                  </div>
                  <p className="text-xs mt-0.5 text-sky-100/90 line-clamp-2">
                    {world.description}
                  </p>

                  {isUnlocked && (
                    <div className="mt-2.5 flex items-center gap-2">
                      <div className="flex-1 bg-sky-950/55 rounded-full h-2 overflow-hidden border border-sky-300/20">
                        <div
                          className="bg-gradient-to-r from-amber-300 to-emerald-400 h-full transition-all duration-500"
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                      <span className="text-[11px] font-extrabold text-sky-100 shrink-0">
                        {completedCount}/{totalMissions}
                      </span>
                    </div>
                  )}
                </div>

                {/* Right Status Badge */}
                {isUnlocked ? (
                  <div className="flex flex-col items-end gap-1 shrink-0">
                    {earnedStars > 0 ? (
                      <span className="text-xs font-extrabold bg-amber-400/25 border border-amber-300/50 text-amber-200 px-2 py-1 rounded-xl">
                        ⭐ {earnedStars}
                      </span>
                    ) : (
                      <span className="w-8 h-8 rounded-full bg-sky-400/30 border border-sky-200/40 flex items-center justify-center text-white text-xs font-bold">
                        ▶
                      </span>
                    )}
                  </div>
                ) : isPremiumLocked ? (
                  <div className="flex flex-col items-center gap-0.5 shrink-0">
                    <span className="text-lg">🔒</span>
                    <span className="text-[10px] font-extrabold text-amber-300">
                      Buka
                    </span>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-0.5 shrink-0">
                    <span className="text-lg">🔒</span>
                  </div>
                )}
              </div>
            </button>
          )
        })}
      </div>

      <div className="mt-1 p-3 rounded-2xl bg-sky-950/35 border border-sky-200/25 text-sky-100 text-xs text-center backdrop-blur-sm">
        🪐 Selesaikan 3 misi di setiap planet gratis untuk membuka planet berikutnya!
      </div>
    </div>
  )
}
