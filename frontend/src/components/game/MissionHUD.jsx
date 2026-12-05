import { useGameStore } from '@/store/gameStore'

export default function MissionHUD({ mission, timeRemaining, onExit }) {
  const objectsCaught = useGameStore((state) => state.objectsCaught)
  const sessionScore = useGameStore((state) => state.sessionScore)

  const displayTime =
    typeof timeRemaining === 'number' ? timeRemaining : mission.timeLimit

  const formatTime = (seconds) => {
    const safe = Math.max(0, seconds)
    const mins = Math.floor(safe / 60)
    const secs = safe % 60
    return `${mins.toString().padStart(2, '0')}:${secs
      .toString()
      .padStart(2, '0')}`
  }

  const getTimerStyle = () => {
    if (displayTime <= 10) {
      return 'bg-red-600 text-white animate-pulse-fast'
    }
    if (displayTime <= 30) {
      return 'bg-amber-500 text-slate-950'
    }
    return 'bg-emerald-500 text-white'
  }

  return (
    <div
      data-testid="game-hud"
      className="absolute inset-0 pointer-events-none flex flex-col justify-between p-4 z-20"
    >
      {/* Top HUD */}
      <div className="flex justify-between items-start gap-2 pointer-events-auto">
        <button
          type="button"
          onClick={onExit}
          aria-label="Keluar misi"
          className="bg-black/55 hover:bg-black/75 backdrop-blur text-white font-bold px-3.5 py-2.5 rounded-xl text-sm border border-white/20 min-h-[44px]"
        >
          ✕ Keluar
        </button>

        {/* Mission Title & Instruction */}
        <div className="bg-white/90 backdrop-blur px-3.5 py-2 rounded-xl max-w-[190px] sm:max-w-xs text-center shadow">
          <p className="font-bold text-gray-900 text-xs sm:text-sm leading-tight">
            {mission.title}
          </p>
          <p className="text-[11px] text-gray-600 leading-tight mt-0.5 line-clamp-1">
            {mission.description}
          </p>
        </div>

        {/* Countdown Timer (US-010) */}
        <div
          data-testid="mission-timer"
          className={`px-3.5 py-2 rounded-xl font-extrabold text-lg sm:text-xl min-w-[88px] text-center shadow-lg transition-colors ${getTimerStyle()}`}
        >
          ⏱️ {formatTime(displayTime)}
        </div>
      </div>

      {/* Bottom HUD */}
      <div className="flex justify-between items-end pointer-events-none">
        <div className="bg-white/90 backdrop-blur px-4 py-2.5 rounded-2xl shadow-lg">
          <p className="text-gray-500 text-[11px] font-semibold uppercase tracking-wider">
            Target Misi
          </p>
          <p
            data-testid="hud-target-counter"
            className="text-2xl font-extrabold text-indigo-600"
          >
            {objectsCaught} / {mission.targetCount}
          </p>
          <p className="text-xs font-semibold text-amber-600">
            Skor: {sessionScore}
          </p>
        </div>
      </div>
    </div>
  )
}
