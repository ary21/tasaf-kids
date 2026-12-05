import { useEffect } from 'react'
import { motion } from 'framer-motion'
import { calculateXP } from '@/utils/scoring'
import { audioManager } from '@/utils/audio'
import { useGameStore } from '@/store/gameStore'

const AVATAR_EMOJIS = {
  default: '🧒',
  cat: '🐱',
  robot: '🤖',
  astronaut: '🧑‍🚀',
  fox: '🦊',
  panda: '🐼',
}

export default function RewardScreen({
  stars,
  xp,
  mission,
  unlockedNextWorld = false,
  onNextMission,
  onReplay,
  onClose,
}) {
  const xpGain = xp ?? calculateXP(stars)
  const selectedCharacter = useGameStore((s) => s.selectedCharacter)
  const avatar = AVATAR_EMOJIS[selectedCharacter] || '🧒'

  useEffect(() => {
    audioManager.play(unlockedNextWorld ? 'levelUp' : 'success')
  }, [unlockedNextWorld])

  return (
    <div
      data-testid="reward-screen"
      className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center pointer-events-auto z-50 p-4"
    >
      <motion.div
        initial={{ scale: 0.85, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.25 }}
        className="bg-white rounded-3xl p-6 sm:p-8 max-w-sm w-full text-center shadow-2xl"
      >
        {/* Happy Avatar */}
        <div className="text-5xl mb-2">{avatar}🎉</div>

        {/* Sequential Stars (US-011) */}
        <div className="mb-4 flex justify-center gap-3 text-5xl">
          {[1, 2, 3].map((i) => {
            const earned = i <= stars
            return (
              <motion.span
                key={i}
                data-testid="star"
                data-filled={earned ? 'true' : 'false'}
                initial={{ scale: 0, rotate: -25 }}
                animate={{
                  scale: earned ? 1 : 0.65,
                  rotate: 0,
                  opacity: earned ? 1 : 0.25,
                }}
                transition={{ delay: i * 0.12, type: 'spring', stiffness: 260 }}
              >
                ⭐
              </motion.span>
            )
          })}
        </div>

        <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 mb-1">
          Misi Selesai!
        </h2>
        <p className="text-gray-600 text-sm mb-4">{mission?.title}</p>

        {unlockedNextWorld && (
          <div className="bg-amber-100 border border-amber-300 text-amber-900 font-bold text-xs px-3 py-2 rounded-xl mb-4">
            🔓 Dunia Baru Berhasil Terbuka!
          </div>
        )}

        {/* XP Gain */}
        <div className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-2xl p-4 mb-4 border border-indigo-100">
          <p className="text-gray-500 text-xs font-semibold uppercase">
            Hadiah Eksplorasi
          </p>
          <p className="text-4xl font-extrabold text-indigo-600 mt-0.5">
            +{xpGain} XP
          </p>
        </div>

        {/* Rating Message */}
        <div className="mb-5 text-sm">
          {stars === 3 && (
            <p className="text-emerald-600 font-bold">🏆 Luar Biasa Cepat!</p>
          )}
          {stars === 2 && (
            <p className="text-amber-600 font-bold">✨ Kerja Bagus Sekali!</p>
          )}
          {stars === 1 && (
            <p className="text-indigo-600 font-bold">👍 Hebat, Misi Tuntas!</p>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col gap-2.5">
          {onNextMission && (
            <button
              type="button"
              onClick={onNextMission}
              className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-bold py-3 px-4 rounded-xl shadow-md active:scale-95 transition min-h-[48px]"
            >
              ▶️ Lanjut Misi Berikutnya
            </button>
          )}

          <div className="flex gap-2.5">
            {onReplay && (
              <button
                type="button"
                onClick={onReplay}
                className="flex-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold py-3 px-3 rounded-xl transition active:scale-95 text-sm min-h-[48px]"
              >
                🔄 Ulangi
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-bold py-3 px-3 rounded-xl shadow active:scale-95 transition text-sm min-h-[48px]"
            >
              🏠 Ke Menu
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
