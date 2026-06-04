export default function MissionCard({ mission, stars, onStart }) {
  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'easy':
        return 'bg-green-100 text-green-800'
      case 'medium':
        return 'bg-yellow-100 text-yellow-800'
      case 'hard':
        return 'bg-red-100 text-red-800'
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

  return (
    <div className="bg-white rounded-lg p-4 shadow-md hover:shadow-lg transition-all transform active:scale-95">
      <div className="flex justify-between items-start mb-2">
        <div className="flex-1">
          <h3 className="font-bold text-gray-900 text-base">{mission.title}</h3>
          <p className="text-gray-600 text-xs mt-1">{mission.description}</p>
        </div>
        {isCompleted && (
          <div className="flex gap-0.5 ml-2">
            {[1, 2, 3].map(i => (
              <span
                key={i}
                className={i <= stars ? 'text-lg' : 'text-gray-300 opacity-30'}
              >
                ⭐
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="flex gap-2 mt-3 flex-wrap">
        <span className={`text-xs px-2 py-1 rounded-full font-semibold ${getDifficultyColor(mission.difficulty)}`}>
          {getDifficultyLabel(mission.difficulty)}
        </span>
        <span className="text-xs px-2 py-1 rounded-full bg-blue-100 text-blue-800 font-semibold">
          {mission.timeLimit}s
        </span>
        <span className="text-xs px-2 py-1 rounded-full bg-purple-100 text-purple-800 font-semibold">
          ×{mission.targetCount}
        </span>
      </div>

      <button
        onClick={onStart}
        className="w-full mt-3 bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-bold py-2 px-4 rounded-lg hover:shadow-lg transition-all active:scale-95 text-sm touch-target"
      >
        {isCompleted ? '🔄 Ulangi' : '▶️ Mulai'}
      </button>
    </div>
  )
}
