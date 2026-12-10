import { useState } from 'react'
import { useAuthStore } from '@/store/authStore'
import { useGameStore } from '@/store/gameStore'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function AuthModal({ onClose, initialMode = 'login' }) {
  const [mode, setMode] = useState(initialMode) // 'login' | 'register'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [username, setUsername] = useState('')
  const [referralCode, setReferralCode] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  const login = useAuthStore((s) => s.login)
  const register = useAuthStore((s) => s.register)
  const syncProgressWithCloud = useAuthStore((s) => s.syncProgressWithCloud)
  const playerName = useGameStore((s) => s.playerName)
  const selectedCharacter = useGameStore((s) => s.selectedCharacter)
  const mergeRemoteProgress = useGameStore((s) => s.mergeRemoteProgress)

  const isEmailValid = email.length === 0 || EMAIL_REGEX.test(email)
  const passwordStrength =
    password.length >= 12
      ? { label: 'Kuat', color: 'bg-emerald-500', width: 'w-full' }
      : password.length >= 8
      ? { label: 'Cukup', color: 'bg-amber-500', width: 'w-2/3' }
      : { label: 'Min. 8 karakter', color: 'bg-rose-500', width: 'w-1/3' }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErrorMsg('')

    if (!EMAIL_REGEX.test(email)) {
      setErrorMsg('Format email tidak valid')
      return
    }
    if (password.length < 8) {
      setErrorMsg('Password minimal 8 karakter')
      return
    }
    if (mode === 'register' && username.trim().length < 3) {
      setErrorMsg('Nama orang tua minimal 3 karakter')
      return
    }

    setSubmitting(true)
    try {
      if (mode === 'register') {
        await register({
          email,
          password,
          username: username.trim(),
          child_name: playerName,
          child_avatar: selectedCharacter,
          referral_code: referralCode.trim(),
        })
      } else {
        await login({ email, password })
      }
      await syncProgressWithCloud(mergeRemoteProgress)
      onClose?.()
    } catch (err) {
      if (err.status === 409) {
        setErrorMsg('Email sudah terdaftar, silakan login')
      } else if (err.status === 401) {
        setErrorMsg('Email atau password salah')
      } else {
        setErrorMsg(
          err.message || 'Server belum terhubung. Pastikan backend Go aktif.'
        )
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div
      data-testid="auth-modal"
      className="fixed inset-0 bg-black/75 backdrop-blur-sm flex items-center justify-center z-50 p-4"
    >
      <div className="bg-white rounded-3xl p-6 max-w-sm w-full shadow-2xl">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-extrabold text-gray-900">
            {mode === 'login' ? '🔐 Masuk Akun Orang Tua' : '✨ Daftar Akun Gratis'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-gray-100 text-gray-600 font-bold"
          >
            ✕
          </button>
        </div>

        <p className="text-xs text-gray-500 mb-4">
          Simpan & sinkronkan progres bermain anak antar perangkat secara aman.
        </p>

        {errorMsg && (
          <div className="bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold px-3 py-2 rounded-xl mb-3">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          {mode === 'register' && (
            <label className="text-xs font-bold text-gray-700">
              Nama Orang Tua
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Contoh: Ibu Sari"
                className="mt-1 w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm text-gray-900"
              />
            </label>
          )}

          <label className="text-xs font-bold text-gray-700">
            Email
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="orangtua@email.com"
              className={`mt-1 w-full px-3.5 py-2.5 rounded-xl border text-sm text-gray-900 ${
                isEmailValid ? 'border-gray-300' : 'border-rose-500'
              }`}
            />
            {!isEmailValid && (
              <span className="text-[11px] text-rose-600">
                Format email tidak valid
              </span>
            )}
          </label>

          <label className="text-xs font-bold text-gray-700">
            Password
            <div className="relative mt-1">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimal 8 karakter"
                className="w-full px-3.5 py-2.5 pr-12 rounded-xl border border-gray-300 text-sm text-gray-900"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-gray-500 font-semibold"
              >
                {showPassword ? '🙈' : '👁️'}
              </button>
            </div>
            {mode === 'register' && password.length > 0 && (
              <div className="mt-1.5">
                <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${passwordStrength.color} ${passwordStrength.width} transition-all`}
                  />
                </div>
                <span className="text-[10px] text-gray-500">
                  Kekuatan: {passwordStrength.label}
                </span>
              </div>
            )}
          </label>

          {mode === 'register' && (
            <label className="text-xs font-bold text-gray-700">
              Kode Referral (Opsional — Bonus 14 Hari Premium)
              <input
                type="text"
                value={referralCode}
                onChange={(e) => setReferralCode(e.target.value)}
                placeholder="Contoh: BUDI-A1B2C3"
                className="mt-1 w-full px-3.5 py-2 rounded-xl border border-gray-200 text-sm text-gray-900 uppercase"
              />
            </label>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full mt-1 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-extrabold py-3 rounded-xl shadow active:scale-95 transition min-h-[48px]"
          >
            {submitting
              ? 'Memproses...'
              : mode === 'login'
              ? 'Masuk Sekarang'
              : 'Daftar & Simpan Progres'}
          </button>
        </form>

        <div className="mt-4 text-center text-xs text-gray-600">
          {mode === 'login' ? (
            <>
              Belum punya akun?{' '}
              <button
                type="button"
                onClick={() => {
                  setMode('register')
                  setErrorMsg('')
                }}
                className="text-indigo-600 font-bold underline"
              >
                Daftar Gratis
              </button>
            </>
          ) : (
            <>
              Sudah punya akun?{' '}
              <button
                type="button"
                onClick={() => {
                  setMode('login')
                  setErrorMsg('')
                }}
                className="text-indigo-600 font-bold underline"
              >
                Login di sini
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
