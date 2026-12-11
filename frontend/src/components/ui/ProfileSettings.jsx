import { useState } from 'react'
import { useGameStore } from '@/store/gameStore'
import { useAuthStore } from '@/store/authStore'
import { apiClient } from '@/services/api'

const AVATARS = [
  { id: 'default', emoji: '🧒', label: 'Petualang' },
  { id: 'cat', emoji: '🐱', label: 'Kucing' },
  { id: 'robot', emoji: '🤖', label: 'Robot' },
  { id: 'astronaut', emoji: '🧑‍🚀', label: 'Astronot' },
  { id: 'fox', emoji: '🦊', label: 'Rubah' },
  { id: 'panda', emoji: '🐼', label: 'Panda' },
]

export default function ProfileSettings({
  installPromptEvent,
  onInstalled,
  onOpenAuth,
  onOpenPremium,
  onOpenAdmin,
}) {
  const playerName = useGameStore((s) => s.playerName)
  const selectedCharacter = useGameStore((s) => s.selectedCharacter)
  const sfxEnabled = useGameStore((s) => s.sfxEnabled)
  const preferVirtualMode = useGameStore((s) => s.preferVirtualMode)
  const setPlayerProfile = useGameStore((s) => s.setPlayerProfile)
  const toggleSFX = useGameStore((s) => s.toggleSFX)
  const setPreferVirtualMode = useGameStore((s) => s.setPreferVirtualMode)
  const mergeRemoteProgress = useGameStore((s) => s.mergeRemoteProgress)

  const user = useAuthStore((s) => s.user)
  const childrenProfiles = useAuthStore((s) => s.children)
  const activeChildId = useAuthStore((s) => s.activeChildId)
  const subscription = useAuthStore((s) => s.subscription)
  const syncStatus = useAuthStore((s) => s.syncStatus)
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated())
  const isPremium = useAuthStore((s) => s.isPremium())
  const isAdmin = useAuthStore((s) => s.isAdmin())
  const logout = useAuthStore((s) => s.logout)
  const selectChildProfile = useAuthStore((s) => s.selectChildProfile)
  const addChildProfile = useAuthStore((s) => s.addChildProfile)
  const syncProgressWithCloud = useAuthStore((s) => s.syncProgressWithCloud)

  const [nameInput, setNameInput] = useState(playerName)
  const [newChildName, setNewChildName] = useState('')
  const [profileErr, setProfileErr] = useState('')
  const [savedNotice, setSavedNotice] = useState(false)

  const handleSaveProfile = async (e) => {
    e.preventDefault()
    setPlayerProfile(nameInput, selectedCharacter)
    if (isAuthenticated && activeChildId) {
      apiClient
        .updateChild(activeChildId, {
          name: nameInput,
          avatar: selectedCharacter,
        })
        .catch(() => {})
    }
    setSavedNotice(true)
    setTimeout(() => setSavedNotice(false), 1800)
  }

  const handleAddChild = async (e) => {
    e.preventDefault()
    setProfileErr('')
    if (!newChildName.trim()) return
    try {
      const child = await addChildProfile({
        name: newChildName.trim(),
        avatar: 'cat',
      })
      setPlayerProfile(child.name, child.avatar)
      setNameInput(child.name)
      setNewChildName('')
    } catch (err) {
      if (err.status === 403) {
        setProfileErr('Akun Free maksimal 1 profil anak. Upgrade ke Premium untuk 3 profil!')
      } else {
        setProfileErr(err.message)
      }
    }
  }

  const handleSwitchChild = (child) => {
    selectChildProfile(child.id)
    setPlayerProfile(child.name, child.avatar)
    setNameInput(child.name)
    syncProgressWithCloud(mergeRemoteProgress)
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
        <h2 className="text-white text-xl font-extrabold drop-shadow-sm">
          ⚙️ Profil & Pengaturan
        </h2>
        <p className="text-sky-100 text-xs mt-0.5">
          Kelola karakter anak, sinkronisasi cloud, & langganan
        </p>
      </div>

      {/* Parent Cloud Account & Subscription Card (Stage 2 & 3) */}
      <div className="bg-white rounded-2xl p-4 shadow-lg flex flex-col gap-3">
        {isAuthenticated ? (
          <>
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-xs font-bold text-indigo-600 uppercase">
                  Akun Orang Tua
                </p>
                <p className="font-extrabold text-gray-900 text-sm">
                  {user?.username} ({user?.email})
                </p>
                <div className="flex items-center gap-2 mt-1 flex-wrap">
                  <span
                    className={`text-[11px] font-extrabold px-2.5 py-0.5 rounded-full ${
                      isPremium
                        ? 'bg-amber-400 text-slate-950'
                        : 'bg-gray-100 text-gray-700'
                    }`}
                  >
                    {isPremium ? '👑 Premium Aktif' : '🌱 Tier Gratis'}
                  </span>
                  {subscription?.expires_at && isPremium && (
                    <span className="text-[11px] text-gray-500">
                      s.d.{' '}
                      {new Date(subscription.expires_at).toLocaleDateString(
                        'id-ID'
                      )}
                    </span>
                  )}
                  {syncStatus === 'synced' && (
                    <span className="text-[11px] text-emerald-600 font-bold">
                      ✓ Tersinkron
                    </span>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={logout}
                className="text-xs font-bold text-rose-600 bg-rose-50 px-3 py-1.5 rounded-xl"
              >
                Keluar
              </button>
            </div>

            {user?.referral_code && (
              <div className="bg-indigo-50 rounded-xl p-2.5 flex items-center justify-between">
                <span className="text-xs text-indigo-900">
                  🎁 Kode Referral (+14 hr Premium):
                </span>
                <span className="font-mono font-extrabold text-xs text-indigo-700">
                  {user.referral_code}
                </span>
              </div>
            )}

            {/* Child Profile Switcher (US-005) */}
            {childrenProfiles.length > 0 && (
              <div>
                <p className="text-xs font-bold text-gray-600 mb-1.5">
                  Profil Anak ({childrenProfiles.length}/{isPremium ? 3 : 1})
                </p>
                <div className="flex gap-2 flex-wrap">
                  {childrenProfiles.map((ch) => (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => handleSwitchChild(ch)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                        ch.id === activeChildId
                          ? 'bg-indigo-600 text-white border-indigo-600'
                          : 'bg-gray-50 text-gray-700 border-gray-200'
                      }`}
                    >
                      {ch.name}
                    </button>
                  ))}
                </div>

                {childrenProfiles.length < 3 && (
                  <form onSubmit={handleAddChild} className="flex gap-2 mt-2">
                    <input
                      type="text"
                      value={newChildName}
                      onChange={(e) => setNewChildName(e.target.value)}
                      placeholder="Tambah profil anak..."
                      className="flex-1 px-3 py-1.5 rounded-xl border border-gray-200 text-xs text-gray-900"
                    />
                    <button
                      type="submit"
                      className="bg-indigo-100 text-indigo-700 font-bold px-3 py-1.5 rounded-xl text-xs"
                    >
                      + Tambah
                    </button>
                  </form>
                )}
                {profileErr && (
                  <p className="text-[11px] text-rose-600 mt-1 font-semibold">
                    {profileErr}
                  </p>
                )}
              </div>
            )}

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => syncProgressWithCloud(mergeRemoteProgress)}
                className="flex-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold py-2 rounded-xl text-xs"
              >
                {syncStatus === 'syncing'
                  ? '🔄 Menyinkronkan...'
                  : '☁️ Sinkronkan Sekarang'}
              </button>

              {!isPremium && (
                <button
                  type="button"
                  onClick={onOpenPremium}
                  className="flex-1 bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 font-extrabold py-2 rounded-xl text-xs"
                >
                  👑 Upgrade Premium
                </button>
              )}
            </div>

            {isAdmin && (
              <button
                type="button"
                onClick={onOpenAdmin}
                className="w-full bg-slate-900 text-white font-bold py-2.5 rounded-xl text-xs"
              >
                🛠️ Buka Admin CMS Dashboard
              </button>
            )}
          </>
        ) : (
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="font-extrabold text-gray-900 text-sm">
                ☁️ Sinkronisasi Akun Orang Tua
              </p>
              <p className="text-xs text-gray-500">
                Cadangkan progres anak agar aman saat ganti HP!
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenAuth}
              className="bg-indigo-600 text-white font-bold px-4 py-2.5 rounded-xl text-xs whitespace-nowrap min-h-[40px]"
            >
              Masuk / Daftar
            </button>
          </div>
        )}
      </div>

      {/* Child Profile Card (US-005) */}
      <form
        onSubmit={handleSaveProfile}
        className="bg-white rounded-2xl p-4 shadow-lg flex flex-col gap-3"
      >
        <label className="text-xs font-bold text-gray-700 uppercase">
          Nama Petualang Aktif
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
          className="w-full bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white font-extrabold py-2.5 rounded-xl transition active:scale-95 text-sm min-h-[44px] shadow"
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
            <p className="text-xs text-gray-500">Main AR tanpa membuka kamera</p>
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
