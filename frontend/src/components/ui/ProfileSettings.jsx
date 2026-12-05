import { useState } from 'react'
import { useGameStore } from '@/store/gameStore'

const AVATARS = [
  { id: 'default', emoji: '🧒', label: 'Petualang' },
  { id: 'cat', emoji: '🐱', label: 'Kucing' },
  { id: 'robot', emoji: '🤖', label: 'Robot' },
  { id: 'astronaut', emoji: '🧑‍🚀', label: 'Astronot' },
  { id: 'fox', emoji: '🦊', label: 'Rubah' },
  { id: 'panda', emoji: '🐼', label: 'Panda' },
]

export default function ProfileSettings({ installPromptEvent, onInstalled }) {
  const playerName = useGameStore((s) => s.playerName)
  const selectedCharacter = useGameStore((s) => s.selectedCharacter)
  const sfxEnabled = useGameStore((s) => s.sfxEnabled)
  const preferVirtualMode = useGameStore((s) => s.preferVirtualMode)
  const setPlayerProfile = useGameStore((s) => s.setPlayerProfile)
  const toggleSFX = useGameStore((s) => s.toggleSFX)
  const setPreferVirtualMode = useGameStore((s) => s.setPreferVirtualMode)

  const [nameInput, setNameInput] = useState(playerName)
  const [savedNotice, setSavedNotice] = useState(false)

  const handleSaveProfile = (e) => {
    e.preventDefault()
    setPlayerProfile(nameInput, selectedCharacter)
    setSavedNotice(true)
    setTimeout(() => setSavedNotice(false), 1800)
  }

  const handleInstallClick = async () => {
    if (!installPromptEvent) return
    installPromptEvent.prompt()
    const choice = await installPromptEvent.userChoice
    if (choice?.outcome === 'accepted') {
      onInstalled?.()
    }
  }

  return (
    <div
      data-testid="profile-settings"
      className="w-full h-full px-4 py-4 pb-24 overflow-y-auto flex flex-col gap-4"
    >
      <div className="text-center">
        <h2 className="text-white text-xl font-extrabold">⚙️ Profil & Pengaturan</h2>
        <p className="text-indigo-100 text-xs mt-0.5">
          Sesuaikan karakter dan pengalaman bermainmu
        </p>
      </div>

      {/* Child Profile Card (US-005) */}
      <form
        onSubmit={handleSaveProfile}
        className="bg-white rounded-2xl p-4 shadow-lg flex flex-col gap-3"
      >
        <label className="text-xs font-bold text-gray-700 uppercase">
          Nama Petualang
          <input
            type="text"
            maxLength={24}
            value={nameInput}
            onChange={(e) => setNameInput(e.target.value)}
            placeholder="Masukkan namamu..."
            className="mt-1 w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-gray-900 font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </label>

        <div>
          <p className="text-xs font-bold text-gray-700 uppercase mb-2">
            Pilih Avatar
          </p>
          <div className="grid grid-cols-3 gap-2">
            {AVATARS.map((av) => {
              const active = selectedCharacter === av.id
              return (
                <button
                  key={av.id}
                  type="button"
                  onClick={() => setPlayerProfile(nameInput, av.id)}
                  className={`p-2.5 rounded-xl border-2 flex flex-col items-center gap-0.5 transition ${
                    active
                      ? 'border-indigo-600 bg-indigo-50'
                      : 'border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  <span className="text-2xl">{av.emoji}</span>
                  <span className="text-[11px] font-semibold text-gray-700">
                    {av.label}
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        <button
          type="submit"
          className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 rounded-xl transition active:scale-95 text-sm min-h-[44px]"
        >
          {savedNotice ? '✓ Profil Tersimpan!' : 'Simpan Profil'}
        </button>
      </form>

      {/* Audio & Mode Toggles (US-027 & US-025) */}
      <div className="bg-white rounded-2xl p-4 shadow-lg flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <div>
            <p className="font-bold text-gray-900 text-sm">🔊 Efek Suara</p>
            <p className="text-xs text-gray-500">Suara saat tangkap objek & menang</p>
          </div>
          <button
            type="button"
            data-testid="toggle-sfx-btn"
            onClick={toggleSFX}
            className={`px-4 py-2 rounded-full font-bold text-xs transition min-h-[40px] ${
              sfxEnabled
                ? 'bg-emerald-500 text-white'
                : 'bg-gray-200 text-gray-700'
            }`}
          >
            {sfxEnabled ? 'Aktif' : 'Mati'}
          </button>
        </div>

        <hr className="border-gray-100" />

        <div className="flex items-center justify-between">
          <div>
            <p className="font-bold text-gray-900 text-sm">🌌 Mode Virtual</p>
            <p className="text-xs text-gray-500">Main tanpa membuka kamera</p>
          </div>
          <button
            type="button"
            onClick={() => setPreferVirtualMode(!preferVirtualMode)}
            className={`px-4 py-2 rounded-full font-bold text-xs transition min-h-[40px] ${
              preferVirtualMode
                ? 'bg-indigo-600 text-white'
                : 'bg-gray-200 text-gray-700'
            }`}
          >
            {preferVirtualMode ? 'Virtual' : 'Kamera AR'}
          </button>
        </div>
      </div>

      {/* Install PWA Card (US-002) */}
      {installPromptEvent && (
        <div className="bg-gradient-to-r from-amber-400 to-orange-500 rounded-2xl p-4 shadow-lg text-slate-950 flex items-center justify-between gap-3">
          <div>
            <p className="font-extrabold text-sm">📲 Pasang di Layar Utama</p>
            <p className="text-xs opacity-90">
              Buka cepat & main kapan saja tanpa internet!
            </p>
          </div>
          <button
            type="button"
            onClick={handleInstallClick}
            className="bg-slate-950 text-white font-bold px-4 py-2.5 rounded-xl text-xs whitespace-nowrap min-h-[44px]"
          >
            Install App
          </button>
        </div>
      )}
    </div>
  )
}
