import { useState, useEffect } from 'react'
import { getLocalLeaderboard, upsertLeaderboardScore } from '@/utils/db'
import { useGameStore } from '@/store/gameStore'

const AVATAR_EMOJIS = {
  default: '🧒',
  cat: '🐱',
  robot: '🤖',
  astronaut: '🧑‍🚀',
  fox: '🦊',
  panda: '🐼',
}

export default function ScoreBoard() {
  const [scores, setScores] = useState([])
  const [loading, setLoading] = useState(true)
  const playerName = useGameStore((s) => s.playerName)
  const selectedCharacter = useGameStore((s) => s.selectedCharacter)
  const totalXP = useGameStore((s) => s.totalXP)
  const completedMissions = useGameStore((s) => s.completedMissions)
  const missionStars = useGameStore((s) => s.missionStars)

  useEffect(() => {
    let mounted = true
    const loadScores = async () => {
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
            setScores(top)
          } else if (totalXP > 0 || completedMissions.length > 0) {
            setScores([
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
            setScores([])
          }
        }
      } finally {
        if (mounted) setLoading(false)
      }
    }
    loadScores()
    return () => {
      mounted = false
    }
  }, [playerName, selectedCharacter, totalXP, completedMissions, missionStars])

  return (
    <div
      data-testid="local-leaderboard"
      className="w-full h-full px-4 py-4 pb-24 overflow-y-auto"
    >
      <div className="mb-4 text-center">
        <h2 className="text-white text-xl font-extrabold">
          🏆 Papan Peringkat Lokal
        </h2>
        <p className="text-indigo-100 text-xs mt-0.5">
          Skor terbaik para petualang di perangkat ini
        </p>
      </div>

      {loading ? (
        <div className="text-center text-indigo-100 py-8 text-sm">
          Memuat peringkat...
        </div>
      ) : scores.length === 0 ? (
        <div className="bg-white/15 backdrop-blur rounded-2xl p-6 text-center text-white border border-white/20">
          <div className="text-4xl mb-2">🌟</div>
          <p className="font-bold">Belum ada skor tersimpan</p>
          <p className="text-indigo-100 text-xs mt-1">
            Selesaikan misi pertamamu untuk masuk ke papan peringkat!
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-2.5">
          {scores.map((entry, idx) => {
            const isCurrent = entry.playerName === playerName
            const rankBadge =
              idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}`

            return (
              <div
                key={entry.id || entry.playerName}
                className={`rounded-2xl p-3.5 flex items-center justify-between gap-3 transition ${
                  isCurrent
                    ? 'bg-amber-50 border-2 border-amber-400 shadow-lg'
                    : 'bg-white shadow'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="text-xl font-extrabold w-8 text-center text-indigo-700">
                    {rankBadge}
                  </span>
                  <span className="text-2xl">
                    {AVATAR_EMOJIS[entry.avatar] || '🧒'}
                  </span>
                  <div className="min-w-0">
                    <p className="font-bold text-gray-900 text-sm truncate">
                      {entry.playerName}
                      {isCurrent && (
                        <span className="ml-1.5 text-[10px] bg-indigo-600 text-white px-1.5 py-0.5 rounded-full">
                          Kamu
                        </span>
                      )}
                    </p>
                    <p className="text-xs text-gray-500">
                      {entry.missionsCompleted || 0} misi selesai
                    </p>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <p className="font-extrabold text-indigo-600 text-base">
                    {entry.totalXP || 0} XP
                  </p>
                  {entry.totalStars > 0 && (
                    <p className="text-xs text-amber-600 font-semibold">
                      ⭐ {entry.totalStars}
                    </p>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
