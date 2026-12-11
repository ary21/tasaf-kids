import { useState, useEffect, useCallback } from 'react'
import {
  cacheGlobalLeaderboard,
  getCachedGlobalLeaderboard,
  getLocalLeaderboard,
  upsertLeaderboardScore,
} from '@/utils/db'
import { apiClient } from '@/services/api'
import { useGameStore } from '@/store/gameStore'
import { useAuthStore } from '@/store/authStore'

const AVATAR_EMOJIS = {
  default: '🧒',
  cat: '🐱',
  robot: '🤖',
  astronaut: '🧑‍🚀',
  fox: '🦊',
  panda: '🐼',
}

export default function ScoreBoard({ onRequireAuth }) {
  const [tab, setTab] = useState('local') // 'local' | 'global'
  const [localScores, setLocalScores] = useState([])
  const [globalScores, setGlobalScores] = useState([])
  const [loading, setLoading] = useState(true)
  const [globalNotice, setGlobalNotice] = useState('')

  const playerName = useGameStore((s) => s.playerName)
  const selectedCharacter = useGameStore((s) => s.selectedCharacter)
  const totalXP = useGameStore((s) => s.totalXP)
  const completedMissions = useGameStore((s) => s.completedMissions)
  const missionStars = useGameStore((s) => s.missionStars)
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated())
  const activeChildId = useAuthStore((s) => s.activeChildId)

  useEffect(() => {
    let mounted = true
    const loadLocal = async () => {
      try {
        const totalStars = Object.values(missionStars).reduce(
          (sum, s) => sum + s,
          0
        )
        if (totalXP > 0 || completedMissions.length > 0) {
          await upsertLeaderboardScore({
            playerName,
            avatar: selectedCharacter,
            totalXP,
            missionsCompleted: completedMissions.length,
            totalStars,
          })
        }
        const top = await getLocalLeaderboard(10)
        if (mounted) {
          if (top.length > 0) {
            setLocalScores(top)
          } else if (totalXP > 0 || completedMissions.length > 0) {
            setLocalScores([
              {
                id: 'local_current',
                playerName,
                avatar: selectedCharacter,
                totalXP,
                missionsCompleted: completedMissions.length,
                totalStars,
              },
            ])
          } else {
            setLocalScores([])
          }
        }
      } finally {
        if (mounted) setLoading(false)
      }
    }
    loadLocal()
    return () => {
      mounted = false
    }
  }, [playerName, selectedCharacter, totalXP, completedMissions, missionStars])

  const loadGlobal = useCallback(async (forceRefresh = false) => {
    setLoading(true)
    setGlobalNotice('')
    try {
      if (!forceRefresh) {
        const cached = await getCachedGlobalLeaderboard(60 * 60 * 1000)
        if (cached && !cached.isStale && cached.entries.length > 0) {
          setGlobalScores(cached.entries)
          setLoading(false)
          return
        }
      }
      const res = await apiClient.getGlobalLeaderboard()
      const entries = (res.leaderboard || []).map((e) => ({
        id: e.id || e.child_id,
        childId: e.child_id,
        playerName: e.child_name,
        avatar: e.avatar,
        totalXP: e.total_xp,
        missionsCompleted: e.missions_completed,
      }))
      setGlobalScores(entries)
      await cacheGlobalLeaderboard(entries)
    } catch {
      const cached = await getCachedGlobalLeaderboard(24 * 60 * 60 * 1000)
      if (cached?.entries?.length) {
        setGlobalScores(cached.entries)
        setGlobalNotice('Menampilkan data cache terakhir (offline)')
      } else {
        setGlobalScores([])
        setGlobalNotice('Belum dapat terhubung ke server Global Leaderboard.')
      }
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (tab === 'global' && isAuthenticated) {
      loadGlobal(false)
    }
  }, [tab, isAuthenticated, loadGlobal])

  const displayedScores = tab === 'local' ? localScores : globalScores

  return (
    <div
      data-testid="local-leaderboard"
      className="w-full h-full px-4 py-4 pb-24 overflow-y-auto"
    >
      <div className="mb-3 text-center">
        <h2 className="text-white text-xl font-extrabold drop-shadow-sm">
          🏆 Papan Peringkat Galaksi
        </h2>
        <p className="text-sky-100 text-xs mt-0.5">
          Kumpulkan XP dari Planet AR & Logic Quest 3D!
        </p>
      </div>

      {/* Mode Switcher: Local vs Global (US-015 & US-016) */}
      <div className="bg-sky-950/45 border border-sky-200/30 p-1 rounded-2xl flex gap-1 mb-4 backdrop-blur-md">
        <button
          type="button"
          onClick={() => setTab('local')}
          className={`flex-1 py-2 rounded-xl text-xs font-extrabold transition ${
            tab === 'local'
              ? 'bg-sky-400 text-slate-950 shadow'
              : 'text-sky-100 hover:bg-white/10'
          }`}
        >
          📱 Lokal (HP Ini)
        </button>
        <button
          type="button"
          onClick={() => setTab('global')}
          className={`flex-1 py-2 rounded-xl text-xs font-extrabold transition ${
            tab === 'global'
              ? 'bg-sky-400 text-slate-950 shadow'
              : 'text-sky-100 hover:bg-white/10'
          }`}
        >
          🌏 Global (Top 100)
        </button>
      </div>

      {tab === 'global' && !isAuthenticated ? (
        <div className="bg-white/15 backdrop-blur rounded-2xl p-6 text-center text-white border border-white/20">
          <div className="text-4xl mb-2">🌏</div>
          <p className="font-bold text-base">Masuk untuk Lihat Top 100 Indonesia</p>
          <p className="text-indigo-100 text-xs mt-1 mb-4">
            Login akun orang tua agar skor anak masuk ke peringkat nasional!
          </p>
          <button
            type="button"
            onClick={onRequireAuth}
            className="bg-amber-400 text-slate-950 font-extrabold px-5 py-2.5 rounded-xl text-xs shadow"
          >
            🔐 Login / Daftar Gratis
          </button>
        </div>
      ) : (
        <>
          {tab === 'global' && (
            <div className="flex justify-between items-center mb-2.5">
              <span className="text-indigo-100 text-[11px]">
                {globalNotice || 'Top 100 Petualang Nasional'}
              </span>
              <button
                type="button"
                onClick={() => loadGlobal(true)}
                className="bg-white/20 hover:bg-white/30 text-white text-[11px] font-bold px-3 py-1 rounded-full"
              >
                🔄 Refresh
              </button>
            </div>
          )}

          {loading ? (
            <div className="text-center text-indigo-100 py-8 text-sm">
              Memuat peringkat...
            </div>
          ) : displayedScores.length === 0 ? (
            <div className="bg-white/15 backdrop-blur rounded-2xl p-6 text-center text-white border border-white/20">
              <div className="text-4xl mb-2">🌟</div>
              <p className="font-bold">Belum ada skor tersimpan</p>
              <p className="text-indigo-100 text-xs mt-1">
                Selesaikan misi pertamamu untuk masuk ke papan peringkat!
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-2.5">
              {displayedScores.map((entry, idx) => {
                const isCurrent =
                  tab === 'local'
                    ? entry.playerName === playerName
                    : entry.childId === activeChildId ||
                      entry.playerName === playerName
                const rankBadge =
                  idx === 0
                    ? '🥇'
                    : idx === 1
                    ? '🥈'
                    : idx === 2
                    ? '🥉'
                    : `#${idx + 1}`

                return (
                  <div
                    key={entry.id || `${entry.playerName}_${idx}`}
                    className={`rounded-2xl p-3.5 flex items-center justify-between gap-3 transition backdrop-blur-md ${
                      isCurrent
                        ? 'bg-amber-400/25 border-2 border-amber-300 text-white shadow-xl'
                        : 'bg-sky-900/45 border border-sky-200/35 text-white shadow-lg'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="text-xl font-extrabold w-8 text-center text-amber-300">
                        {rankBadge}
                      </span>
                      <span className="text-2xl">
                        {AVATAR_EMOJIS[entry.avatar] || '🧒'}
                      </span>
                      <div className="min-w-0">
                        <p className="font-extrabold text-white text-sm truncate">
                          {entry.playerName}
                          {isCurrent && (
                            <span className="ml-1.5 text-[10px] bg-amber-400 text-slate-950 px-1.5 py-0.5 rounded-full font-extrabold">
                              Kamu
                            </span>
                          )}
                        </p>
                        <p className="text-xs text-sky-100/85">
                          {entry.missionsCompleted || 0} tantangan selesai
                        </p>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <p className="font-extrabold text-amber-300 text-base">
                        {entry.totalXP || 0} XP
                      </p>
                      {entry.totalStars > 0 && (
                        <p className="text-xs text-sky-100 font-semibold">
                          ⭐ {entry.totalStars}
                        </p>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </>
      )}
    </div>
  )
}
