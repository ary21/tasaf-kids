import { useEffect } from 'react'
import { motion } from 'framer-motion'
import { audioManager } from '@/utils/audio'

export default function GameOverScreen({
  mission,
  caught = 0,
  onRetry,
  onClose,
}) {
  useEffect(() => {
    audioManager.play('gameOver')
  }, [])

  return (
    <div
      data-testid="gameover-screen"
      className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center pointer-events-auto z-50 p-4"
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.25 }}
        className="bg-white rounded-3xl p-7 max-w-sm w-full text-center shadow-2xl"
      >
        <div className="text-6xl mb-3">⏰😊</div>
        <h2 className="text-2xl font-extrabold text-gray-900 mb-2">
          Waktu Habis!
        </h2>
        <p className="text-gray-600 text-sm mb-5">
          Kamu berhasil mengumpulkan{' '}
          <span className="font-bold text-indigo-600">
            {caught} dari {mission?.targetCount || 0}
          </span>{' '}
          objek! Yuk coba sekali lagi, pasti bisa!
        </p>

        <div className="flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onRetry}
            className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-extrabold py-3.5 px-4 rounded-xl shadow-lg active:scale-95 transition min-h-[48px]"
          >
            🔄 Coba Lagi
          </button>

          <button
            type="button"
            onClick={onClose}
            className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold py-3 px-4 rounded-xl transition active:scale-95 text-sm min-h-[48px]"
          >
            🏠 Kembali ke Menu
          </button>
        </div>
      </motion.div>
    </div>
  )
}
