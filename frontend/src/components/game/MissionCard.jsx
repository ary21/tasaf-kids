const TYPE_META = {
  color_hunt: {
    icon: '🎨',
    label: 'Cari Warna',
    thumb: 'from-amber-300 via-orange-400 to-rose-500',
  },
  ar_spawn: {
    icon: '🪐',
    label: 'Tangkap 3D',
    thumb: 'from-cyan-300 via-sky-400 to-blue-600',
  },
  time_attack: {
    icon: '⚡',
    label: 'Kejar Waktu',
    thumb: 'from-yellow-300 via-amber-400 to-orange-500',
  },
}

export default function MissionCard({ mission, stars = 0, onStart }) {
  const getDifficultyStyle = (difficulty) => {
    switch (difficulty) {
      case 'easy':
        return 'bg-emerald-400/25 text-emerald-100 border border-emerald-300/40'
      case 'medium':
        return 'bg-amber-400/25 text-amber-100 border border-amber-300/40'
      case 'hard':
        return 'bg-rose-400/25 text-rose-100 border border-rose-300/40'
      default:
        return 'bg-sky-400/25 text-sky-100 border border-sky-300/40'
    }
  }

  const getDifficultyLabel = (difficulty) => {
    const labels = {
      easy: 'Mudah',
      medium: 'Sedang',
      hard: 'Sulit',
    }
    return labels[difficulty] || difficulty
  }

  const isCompleted = stars > 0
  const rewardXP = mission.rewardXP || 100
  const typeInfo = TYPE_META[mission.type] || {
    icon: '🎯',
    label: 'Misi AR',
    thumb: 'from-sky-300 to-blue-500',
  }

  return (
    <div
      data-testid={`mission-${mission.id}`}
      className="bg-sky-900/45 backdrop-blur-md border border-sky-200/35 rounded-2xl p-4 shadow-xl hover:bg-sky-900/55 transition-all text-white"
    >
      <div className="flex justify-between items-start gap-3 mb-2.5">
        <div className="flex items-start gap-3 flex-1 min-w-0">
          {/* Illustrated Square Thumbnail (matches Screen 2 reference!) */}
          <div
            className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${typeInfo.thumb} flex items-center justify-center text-2xl shrink-0 shadow-inner border border-white/40`}
          >
            {typeInfo.icon}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5">
              <h3 className="font-extrabold text-white text-base leading-snug">
                {mission.title}
              </h3>
              {isCompleted && (
                <span className="bg-emerald-400 text-slate-950 w-4 h-4 rounded-full inline-flex items-center justify-center text-[10px] font-extrabold shrink-0">
                  ✓
                </span>
              )}
            </div>
            <p className="text-sky-100/90 text-xs mt-0.5 leading-relaxed">
              {mission.description}
            </p>
          </div>
        </div>

        {isCompleted && (
          <div
            className="flex gap-0.5 ml-1 shrink-0"
            aria-label={`${stars} bintang`}
          >
            {[1, 2, 3].map((i) =>
              i <= stars ? (
                <span key={i} data-testid="star-filled" className="text-lg">
                  ⭐
                </span>
              ) : (
                <span
                  key={i}
                  data-testid="star-empty"
                  className="text-lg opacity-25 grayscale"
                >
                  ⭐
                </span>
              )
            )}
          </div>
        )}
      </div>

      <div className="flex gap-2 mt-2 flex-wrap">
        <span
          className={`text-xs px-2.5 py-0.5 rounded-full font-bold ${getDifficultyStyle(
            mission.difficulty
          )}`}
        >
          {getDifficultyLabel(mission.difficulty)}
        </span>
        <span className="text-xs px-2.5 py-0.5 rounded-full bg-sky-400/20 border border-sky-200/30 text-sky-100 font-bold">
          ⏱️ {mission.timeLimit}s
        </span>
        <span className="text-xs px-2.5 py-0.5 rounded-full bg-sky-400/20 border border-sky-200/30 text-sky-100 font-bold">
          🎯 ×{mission.targetCount}
        </span>
        <span className="text-xs px-2.5 py-0.5 rounded-full bg-amber-400/25 border border-amber-300/45 text-amber-200 font-extrabold">
          ★ +{rewardXP} XP
        </span>
      </div>

      <button
        type="button"
        onClick={() => onStart?.(mission.id)}
        className="w-full mt-3.5 bg-gradient-to-r from-sky-400 to-blue-500 hover:from-sky-300 hover:to-blue-400 text-white font-extrabold py-3 px-4 rounded-xl shadow-md border border-sky-200/50 transition-all active:scale-95 text-sm min-h-[48px]"
      >
        {isCompleted ? '🔄 Mulai Ulang' : '▶️ Mulai Misi'}
      </button>
    </div>
  )
}
