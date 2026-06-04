import { useGameStore } from '@/store/gameStore'
import { calculateXP } from '@/utils/scoring'

export default function RewardScreen({ stars, xp, mission, onClose }) {
  const xpGain = calculateXP(stars)

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center pointer-events-auto z-50">
      <div className="bg-white rounded-2xl p-8 max-w-sm mx-4 text-center animate-bounce-in">
        {/* Stars Display */}
        <div className="mb-6 flex justify-center gap-4 text-5xl animate-bounce">
          {[1, 2, 3].map(i => (
            <span key={i} className={i <= stars ? 'scale-100' : 'scale-50 opacity-30'}>
              ⭐
            </span>
          ))}
        </div>

        {/* Title */}
        <h2 className="text-3xl font-bold text-gray-900 mb-2">Misi Selesai!</h2>

        {/* Mission Name */}
        <p className="text-gray-600 mb-6">{mission.title}</p>

        {/* XP Reward */}
        <div className="bg-gradient-to-r from-indigo-100 to-purple-100 rounded-lg p-4 mb-6">
          <p className="text-gray-600 text-sm mb-1">Bonus XP</p>
          <p className="text-4xl font-bold text-indigo-600">+{xpGain} XP</p>
        </div>

        {/* Star Rating */}
        <div className="bg-gray-50 rounded-lg p-4 mb-6">
          {stars === 3 && <p className="text-green-600 font-bold">🏆 Sempurna!</p>}
          {stars === 2 && <p className="text-yellow-600 font-bold">✨ Sangat Baik!</p>}
          {stars === 1 && <p className="text-orange-600 font-bold">👍 Selesai!</p>}
        </div>

        {/* Continue Button */}
        <button
          onClick={onClose}
          className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-bold py-3 px-4 rounded-lg hover:shadow-lg transition-all active:scale-95"
        >
          Lanjutkan
        </button>
      </div>
    </div>
  )
}
