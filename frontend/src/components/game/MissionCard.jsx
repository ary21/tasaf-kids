const TYPE_META = {
  color_hunt: { icon: '🎨', label: 'Cari Warna' },
  ar_spawn: { icon: '✨', label: 'Tangkap AR' },
  time_attack: { icon: '⚡', label: 'Kejar Waktu' },
}

export default function MissionCard({ mission, stars = 0, onStart }) {
  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'easy':
        return 'bg-emerald-100 text-emerald-800'
      case 'medium':
        return 'bg-amber-100 text-amber-800'
      case 'hard':
        return 'bg-rose-100 text-rose-800'
      default:
        return 'bg-gray-100 text-gray-800'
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
  const typeInfo = TYPE_META[mission.type] || { icon: '🎯', label: 'Misi AR' }

  return (
    <div
      data-testid={`mission-${mission.id}`}
      className="bg-white rounded-2xl p-4 shadow-md hover:shadow-lg transition-all"
    >
      <div className="flex justify-between items-start gap-2 mb-2">
        <div className="flex items-start gap-2.5 flex-1">
          <span className="text-2xl mt-0.5">{typeInfo.icon}</span>
          <div className="flex-1">
            <div className="flex items-center gap-1.5">
              <h3 className="font-bold text-gray-900 text-base">
                {mission.title}
              </h3>
              {isCompleted && (
                <span className="text-emerald-600 text-xs font-extrabold">✓</span>
              )}
            </div>
            <p className="text-gray-600 text-xs mt-0.5">{mission.description}</p>
          </div>
        </div>

        {isCompleted && (
          <div className="flex gap-0.5 ml-1 shrink-0" aria-label={`${stars} bintang`}>
            {[1, 2, 3].map((i) =>
              i <= stars ? (
                <span key={i} data-testid="star-filled" className="text-lg">
                  ⭐
                </span>
              ) : (
                <span key={i} data-testid="star-empty" className="text-lg opacity-25 grayscale">
                  ⭐
                </span>
              )
            )}
          </div>
        )}
      </div>

      <div className="flex gap-2 mt-3 flex-wrap">
        <span
          className={`text-xs px-2.5 py-1 rounded-full font-semibold ${getDifficultyColor(
            mission.difficulty
          )}`}
        >
          {getDifficultyLabel(mission.difficulty)}
        </span>
        <span className="text-xs px-2.5 py-1 rounded-full bg-sky-100 text-sky-800 font-semibold">
          ⏱️ {mission.timeLimit}s
        </span>
        <span className="text-xs px-2.5 py-1 rounded-full bg-purple-100 text-purple-800 font-semibold">
          🎯 ×{mission.targetCount}
        </span>
        <span className="text-xs px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 font-semibold">
          +{rewardXP} XP
        </span>
      </div>

      <button
        type="button"
        onClick={() => onStart?.(mission.id)}
        className="w-full mt-3 bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-bold py-3 px-4 rounded-xl hover:shadow-lg transition-all active:scale-95 text-sm min-h-[48px]"
      >
        {isCompleted ? '🔄 Mulai Ulang' : '▶️ Mulai Misi'}
      </button>
    </div>
  )
}
