import { useState } from 'react'
import { motion } from 'framer-motion'
import { useAuthStore } from '@/store/authStore'

export default function PremiumPrompt({ onClose, onRequireAuth }) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated())
  const isPremium = useAuthStore((s) => s.isPremium())
  const upgradeToPremiumSandboxOrSnap = useAuthStore(
    (s) => s.upgradeToPremiumSandboxOrSnap
  )
  const activateLocalDemoPremium = useAuthStore(
    (s) => s.activateLocalDemoPremium
  )

  const [loading, setLoading] = useState(false)
  const [notice, setNotice] = useState('')

  const handleUpgrade = async () => {
    if (!isAuthenticated) {
      onRequireAuth?.()
      return
    }
    setLoading(true)
    setNotice('')
    try {
      const res = await upgradeToPremiumSandboxOrSnap()
      if (res.simulated) {
        setNotice('🎉 Pembayaran Sandbox berhasil! Semua konten Premium terbuka.')
        setTimeout(() => onClose?.(), 1100)
      } else {
        setNotice('Halaman pembayaran Midtrans telah dibuka.')
      }
    } catch {
      // Fallback for offline local testing without running Go server
      activateLocalDemoPremium()
      setNotice('🎉 Mode Demo Premium Lokal diaktifkan!')
      setTimeout(() => onClose?.(), 1000)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      data-testid="premium-prompt"
      className="fixed inset-0 bg-black/75 backdrop-blur-sm flex items-center justify-center z-50 p-4"
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-white rounded-3xl p-6 max-w-sm w-full shadow-2xl"
      >
        <div className="text-center mb-4">
          <div className="text-5xl mb-2">👑</div>
          <h3 className="text-2xl font-extrabold text-gray-900">
            Tasaf Kids Premium
          </h3>
          <p className="text-xs text-gray-500 mt-1">
            Buka seluruh petualangan AR & semua Unit Logic Quest 3D!
          </p>
        </div>

        <div className="bg-gradient-to-br from-indigo-50 to-purple-50 border border-indigo-100 rounded-2xl p-4 mb-4">
          <div className="flex items-baseline justify-center gap-1 mb-3">
            <span className="text-3xl font-extrabold text-indigo-700">
              Rp 14.000
            </span>
            <span className="text-xs font-semibold text-gray-500">/ bulan</span>
          </div>

          <ul className="text-xs text-gray-700 space-y-2 font-medium">
            <li>✅ Buka semua **World 4–6+ AR** (Taman, Kota, Pantai)</li>
            <li>✅ Buka **Unit 4–5 Logic Quest 3D** (Loops & Sensor Pintar)</li>
            <li>✅ Hingga **3 Profil Anak** dalam 1 akun orang tua</li>
            <li>✅ Sinkronisasi cloud lintas HP & Global Leaderboard</li>
            <li>✅ Bebas iklan 100% & aman untuk anak</li>
          </ul>
        </div>

        {notice && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold p-3 rounded-xl mb-3 text-center">
            {notice}
          </div>
        )}

        {isPremium ? (
          <div className="text-center text-emerald-600 font-bold text-sm mb-3">
            ✓ Akunmu sudah Premium Aktif!
          </div>
        ) : (
          <button
            type="button"
            disabled={loading}
            onClick={handleUpgrade}
            className="w-full bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 font-extrabold py-3.5 rounded-xl shadow-lg active:scale-95 transition mb-2.5 min-h-[48px]"
          >
            {loading
              ? 'Memproses...'
              : isAuthenticated
              ? '🚀 Upgrade Sekarang (Rp 14.000)'
              : '🔐 Login / Daftar untuk Upgrade'}
          </button>
        )}

        {!isAuthenticated && !isPremium && (
          <button
            type="button"
            onClick={() => {
              activateLocalDemoPremium()
              onClose?.()
            }}
            className="w-full bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold py-2.5 rounded-xl text-xs mb-2 min-h-[40px]"
          >
            🧪 Coba Simulasi Premium Offline (Demo)
          </button>
        )}

        <button
          type="button"
          onClick={onClose}
          className="w-full text-gray-500 font-semibold py-2 text-xs"
        >
          Nanti Saja
        </button>
      </motion.div>
    </div>
  )
}
