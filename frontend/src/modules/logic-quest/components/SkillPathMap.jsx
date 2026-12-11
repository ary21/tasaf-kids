import { useGameStore } from '@/store/gameStore'
import { useAuthStore } from '@/store/authStore'

const ZIGZAG_OFFSETS = ['translate-x-0', '-translate-x-8', 'translate-x-8', 'translate-x-0']

export default function SkillPathMap({ units, onSelectStage, onOpenPremium }) {
  const completedMissions = useGameStore((s) => s.completedMissions)
  const missionStars = useGameStore((s) => s.missionStars)
  const isPremium = useAuthStore((s) => s.isPremium())

  // Flatten stages to determine Duolingo-style progressive unlock frontier
  const allStages = units.flatMap((u) =>
    u.stages.map((st) => ({ ...st, unitId: u.id, unitTier: u.tier }))
  )

  const isStageUnlocked = (stageIdx, unitTier) => {
    if (unitTier === 'premium' && !isPremium) return false
    if (stageIdx === 0) return true
    const prevStage = allStages[stageIdx - 1]
    return completedMissions.includes(prevStage.id)
  }

  let globalIdx = -1

  return (
    <div
      data-testid="logic-skill-path"
      className="w-full h-full overflow-y-auto px-4 py-4 pb-28 flex flex-col gap-6"
    >
      <div className="text-center">
        <span className="inline-block bg-sky-900/45 border border-sky-200/35 text-white text-[11px] font-extrabold px-3 py-1 rounded-full mb-1 backdrop-blur-md">
          🪐 Ekspedisi Planet Logika 3D • Usia 5–10 Tahun
        </span>
        <h2 className="text-white text-xl font-extrabold drop-shadow-sm">
          Petualangan Logika 3D
        </h2>
        <p className="text-sky-100 text-xs">
          Jelajahi tiap planet bertahap dari mudah ke mahir!
        </p>
      </div>

      {units.map((unit) => {
        const unitPremiumLocked = unit.tier === 'premium' && !isPremium
        const unitCompletedCount = unit.stages.filter((s) =>
          completedMissions.includes(s.id)
        ).length

        return (
          <section key={unit.id} className="flex flex-col items-center">
            {/* Duolingo-style Unit Header Card */}
            <div
              className={`w-full max-w-md rounded-2xl p-4 bg-gradient-to-r ${unit.themeColor} text-white shadow-lg border border-white/25 mb-5`}
            >
              <div className="flex justify-between items-start gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-extrabold uppercase tracking-wider bg-black/25 px-2.5 py-0.5 rounded-full">
                      Unit {unit.number} • {unit.ageRange}
                    </span>
                    {unit.tier === 'premium' && (
                      <span className="text-[10px] font-extrabold uppercase bg-amber-300 text-slate-950 px-2 py-0.5 rounded-full">
                        👑 Premium
                      </span>
                    )}
                  </div>
                  <h3 className="text-lg font-extrabold mt-1">
                    {unit.icon} {unit.title}
                  </h3>
                  <p className="text-xs text-white/90">{unit.subtitle}</p>
                </div>
                <span className="text-xs font-extrabold bg-white/20 px-2.5 py-1 rounded-xl shrink-0">
                  {unitCompletedCount}/{unit.stages.length}
                </span>
              </div>
            </div>

            {/* Winding Vertical Stage Nodes */}
            <div className="flex flex-col items-center gap-5 py-1">
              {unit.stages.map((stage, localIdx) => {
                globalIdx += 1
                const currentGlobalIdx = globalIdx
                const stars = missionStars[stage.id] || 0
                const done = completedMissions.includes(stage.id)
                const unlocked = isStageUnlocked(currentGlobalIdx, unit.tier)
                const isFrontier = unlocked && !done
                const offsetClass =
                  ZIGZAG_OFFSETS[localIdx % ZIGZAG_OFFSETS.length]

                const handleTap = () => {
                  if (unitPremiumLocked) {
                    onOpenPremium?.()
                    return
                  }
                  if (unlocked) {
                    onSelectStage(unit, stage)
                  }
                }

                return (
                  <div
                    key={stage.id}
                    className={`flex flex-col items-center transform ${offsetClass}`}
                  >
                    {isFrontier && (
                      <div className="mb-1.5 bg-white text-indigo-700 font-extrabold text-[11px] px-3 py-1 rounded-full shadow animate-bounce">
                        MULAI! 👇
                      </div>
                    )}

                    <button
                      type="button"
                      data-testid={`logic-node-${stage.id}`}
                      onClick={handleTap}
                      disabled={!unlocked && !unitPremiumLocked}
                      className={`w-20 h-20 rounded-full border-b-8 flex flex-col items-center justify-center shadow-xl transition active:translate-y-1 ${
                        unlocked
                          ? `${unit.nodeColor} text-white cursor-pointer`
                          : unitPremiumLocked
                          ? 'bg-amber-400/90 border-amber-600 text-slate-950 cursor-pointer'
                          : 'bg-white/25 border-white/20 text-white/60 cursor-not-allowed'
                      }`}
                    >
                      <span className="text-2xl">
                        {done
                          ? '🏆'
                          : unlocked
                          ? '▶️'
                          : unitPremiumLocked
                          ? '👑'
                          : '🔒'}
                      </span>
                      <span className="text-[11px] font-extrabold">
                        {unit.number}-{localIdx + 1}
                      </span>
                    </button>

                    <p className="text-white text-xs font-bold mt-1.5 text-center max-w-[140px]">
                      {stage.title}
                    </p>

                    {/* Earned Stars Row */}
                    <div className="flex gap-0.5 mt-0.5 h-4">
                      {[1, 2, 3].map((i) => (
                        <span
                          key={i}
                          className={`text-xs ${
                            i <= stars ? 'opacity-100' : 'opacity-25 grayscale'
                          }`}
                        >
                          ⭐
                        </span>
                      ))}
                    </div>
                  </div>
                )
              })}
            </div>
          </section>
        )
      })}
    </div>
  )
}
