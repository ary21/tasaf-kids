import { useState, useEffect } from 'react'
import { useGameStore } from '@/store/gameStore'
import { useAuthStore } from '@/store/authStore'
import { useLevelData } from '@/hooks/useLevelData'
import LevelSelect from '@/components/game/LevelSelect'
import WorldMap from '@/components/game/WorldMap'
import ScoreBoard from '@/components/ui/ScoreBoard'
import ProfileSettings from '@/components/ui/ProfileSettings'
import AuthModal from '@/components/ui/AuthModal'
import PremiumPrompt from '@/components/ui/PremiumPrompt'
import CosmicBackground from '@/components/ui/CosmicBackground'
import AdminDashboard from '@/pages/AdminDashboard'
import LogicQuestPage from '@/modules/logic-quest/LogicQuestPage'

const AVATAR_EMOJIS = {
  default: '🧒',
  cat: '🐱',
  robot: '🤖',
  astronaut: '🧑‍🚀',
  fox: '🦊',
  panda: '🐼',
}

export default function Home({ installPromptEvent, onInstalled }) {
  const [selectedWorld, setSelectedWorld] = useState(null)
  const [activeTab, setActiveTab] = useState('play') // 'play' | 'logic' | 'leaderboard' | 'profile'
  const [showAuthModal, setShowAuthModal] = useState(false)
  const [showPremiumModal, setShowPremiumModal] = useState(false)
  const [showAdminDashboard, setShowAdminDashboard] = useState(false)
  const [isOffline, setIsOffline] = useState(
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  )

  const { getAllWorlds } = useLevelData()
  const unlockedWorlds = useGameStore((state) => state.unlockedWorlds)
  const totalXP = useGameStore((state) => state.totalXP)
  const playerName = useGameStore((state) => state.playerName)
  const selectedCharacter = useGameStore((state) => state.selectedCharacter)
  const mergeRemoteProgress = useGameStore((state) => state.mergeRemoteProgress)
  const isPremium = useAuthStore((state) => state.isPremium())
  const syncStatus = useAuthStore((state) => state.syncStatus)
  const worlds = getAllWorlds()

  useEffect(() => {
    const goOnline = () => {
      setIsOffline(false)
      const auth = useAuthStore.getState()
      if (auth.isAuthenticated()) {
        auth.syncProgressWithCloud(mergeRemoteProgress)
      }
    }
    const goOffline = () => setIsOffline(true)
    window.addEventListener('online', goOnline)
    window.addEventListener('offline', goOffline)
    return () => {
      window.removeEventListener('online', goOnline)
      window.removeEventListener('offline', goOffline)
    }
  }, [mergeRemoteProgress])

  const handleSelectWorld = (worldId) => {
    const world = worlds.find((w) => w.id === worldId)
    if (world?.tier === 'premium' && !isPremium) {
      setShowPremiumModal(true)
      return
    }
    if (world?.tier === 'premium' || unlockedWorlds.includes(worldId)) {
      setSelectedWorld(worldId)
    }
  }

  const handleQuickPlay = () => {
    const latestWorld =
      unlockedWorlds[unlockedWorlds.length - 1] || worlds[0]?.id || 'world_1'
    setSelectedWorld(latestWorld)
  }

  const handleBackToWorlds = () => {
    setSelectedWorld(null)
  }

  return (
    <div
      data-testid="home-screen"
      className="w-full h-screen flex flex-col overflow-hidden relative bg-sky-500"
    >
      {/* Living Light-Blue Planetary & Starry Backdrop */}
      <CosmicBackground variant="day-sky" />

      {/* Header (Reference-style Avatar Circle + Title + Coin/XP Pill) */}
      <header className="px-4 pt-3.5 pb-2 shrink-0 relative z-10">
        <div className="flex justify-between items-center gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setActiveTab('profile')}
              aria-label="Buka profil"
              className="w-11 h-11 rounded-full bg-sky-200/35 backdrop-blur-md border-2 border-white/80 flex items-center justify-center text-2xl shadow-md shrink-0 active:scale-95 transition"
            >
              {AVATAR_EMOJIS[selectedCharacter] || '🧒'}
            </button>

            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <h1 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight drop-shadow-sm">
                  Tasaf Kids
                </h1>
                {isPremium && (
                  <span className="bg-amber-400 text-slate-950 text-[10px] font-extrabold px-2 py-0.5 rounded-full shadow-sm">
                    👑 PRO
                  </span>
                )}
                {isOffline && (
                  <span
                    data-testid="offline-badge"
                    className="bg-amber-400 text-slate-950 text-[10px] font-extrabold px-2 py-0.5 rounded-full shadow-sm"
                  >
                    Offline
                  </span>
                )}
                {!isOffline && syncStatus === 'synced' && (
                  <span className="bg-emerald-400/30 border border-emerald-200/50 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                    ✓ Sync
                  </span>
                )}
              </div>
              <p className="text-sky-50 text-xs font-medium truncate drop-shadow-sm">
                Halo, {playerName}!
              </p>
            </div>
          </div>

          <div className="bg-sky-900/45 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-sky-200/40 shadow-md shrink-0 flex items-center gap-1.5">
            <span className="w-5 h-5 rounded-full bg-amber-400 text-slate-950 text-xs font-extrabold inline-flex items-center justify-center shadow-inner">
              ★
            </span>
            <span className="text-white font-extrabold text-sm">
              {totalXP} XP
            </span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-hidden relative z-10">
        {activeTab === 'play' &&
          (selectedWorld ? (
            <LevelSelect
              worldId={selectedWorld}
              onBack={handleBackToWorlds}
            />
          ) : (
            <WorldMap
              worlds={worlds}
              unlockedWorlds={unlockedWorlds}
              onSelectWorld={handleSelectWorld}
              onQuickPlay={handleQuickPlay}
              onOpenPremium={() => setShowPremiumModal(true)}
            />
          ))}

        {activeTab === 'logic' && (
          <LogicQuestPage onOpenPremium={() => setShowPremiumModal(true)} />
        )}

        {activeTab === 'leaderboard' && (
          <ScoreBoard onRequireAuth={() => setShowAuthModal(true)} />
        )}

        {activeTab === 'profile' && (
          <ProfileSettings
            installPromptEvent={installPromptEvent}
            onInstalled={onInstalled}
            onOpenAuth={() => setShowAuthModal(true)}
            onOpenPremium={() => setShowPremiumModal(true)}
            onOpenAdmin={() => setShowAdminDashboard(true)}
          />
        )}
      </main>

      {/* Cohesive Sky-Blue Bottom Navigation (matches reference UI!) */}
      <nav
        aria-label="Navigasi utama"
        className="absolute bottom-0 inset-x-0 bg-sky-900/85 backdrop-blur-lg border-t border-sky-300/30 px-2 py-1.5 flex justify-around items-center z-20 shadow-2xl"
      >
        <button
          type="button"
          onClick={() => setActiveTab('play')}
          className={`flex flex-col items-center gap-0.5 px-3.5 py-1 rounded-xl text-xs font-extrabold transition min-h-[44px] ${
            activeTab === 'play'
              ? 'bg-sky-400/30 text-white border border-sky-200/40 shadow-sm'
              : 'text-sky-200/80 hover:text-white'
          }`}
        >
          <span className="text-lg">🪐</span>
          <span>Dunia AR</span>
        </button>

        <button
          type="button"
          data-testid="nav-logic-quest"
          onClick={() => setActiveTab('logic')}
          className={`flex flex-col items-center gap-0.5 px-3.5 py-1 rounded-xl text-xs font-extrabold transition min-h-[44px] ${
            activeTab === 'logic'
              ? 'bg-sky-400/30 text-white border border-sky-200/40 shadow-sm'
              : 'text-sky-200/80 hover:text-white'
          }`}
        >
          <span className="text-lg">🧠</span>
          <span>Logika 3D</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('leaderboard')}
          className={`flex flex-col items-center gap-0.5 px-3.5 py-1 rounded-xl text-xs font-extrabold transition min-h-[44px] ${
            activeTab === 'leaderboard'
              ? 'bg-sky-400/30 text-white border border-sky-200/40 shadow-sm'
              : 'text-sky-200/80 hover:text-white'
          }`}
        >
          <span className="text-lg">🏆</span>
          <span>Peringkat</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('profile')}
          className={`flex flex-col items-center gap-0.5 px-3.5 py-1 rounded-xl text-xs font-extrabold transition min-h-[44px] ${
            activeTab === 'profile'
              ? 'bg-sky-400/30 text-white border border-sky-200/40 shadow-sm'
              : 'text-sky-200/80 hover:text-white'
          }`}
        >
          <span className="text-lg">⚙️</span>
          <span>Profil</span>
        </button>
      </nav>

      {/* Modals */}
      {showAuthModal && (
        <AuthModal onClose={() => setShowAuthModal(false)} />
      )}

      {showPremiumModal && (
        <PremiumPrompt
          onClose={() => setShowPremiumModal(false)}
          onRequireAuth={() => {
            setShowPremiumModal(false)
            setShowAuthModal(true)
          }}
        />
      )}

      {showAdminDashboard && (
        <AdminDashboard onClose={() => setShowAdminDashboard(false)} />
      )}
    </div>
  )
}
