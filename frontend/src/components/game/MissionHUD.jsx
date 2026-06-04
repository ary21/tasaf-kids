import { useState, useEffect } from 'react'
import { useGameStore } from '@/store/gameStore'

export default function MissionHUD({ mission }) {
  const [timeRemaining, setTimeRemaining] = useState(mission.timeLimit)
  const [objectsCaught, setObjectsCaught] = useState(0)
  const gameState = useGameStore()

  useEffect(() => {
    const interval = setInterval(() => {
      setTimeRemaining(prev => {
        if (prev <= 0) {
          clearInterval(interval)
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    const unsubscribe = useGameStore.subscribe(
      state => state.objectsCaught,
      caught => setObjectsCaught(caught)
    )
    return unsubscribe
  }, [])

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const isLowTime = timeRemaining <= 10
  const isTimeUp = timeRemaining <= 0

  return (
    <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-4">
      {/* Top HUD */}
      <div className="flex justify-between items-start pointer-events-auto">
        {/* Timer */}
        <div
          className={`px-4 py-2 rounded-lg font-bold text-lg min-w-24 text-center transition-all ${
            isTimeUp
              ? 'bg-red-600 text-white'
              : isLowTime
              ? 'bg-orange-500 text-white animate-pulse-fast'
              : 'bg-blue-500 text-white'
          }`}
        >
          ⏱️ {formatTime(timeRemaining)}
        </div>

        {/* Mission Title */}
        <div className="bg-white/90 backdrop-blur px-3 py-2 rounded-lg max-w-xs text-center">
          <p className="font-bold text-gray-900 text-sm">{mission.title}</p>
        </div>
      </div>

      {/* Bottom HUD */}
      <div className="flex justify-between items-end">
        {/* Score/Progress */}
        <div className="bg-white/90 backdrop-blur px-4 py-3 rounded-lg">
          <p className="text-gray-600 text-xs mb-1">Target</p>
          <p className="text-2xl font-bold text-indigo-600">
            {objectsCaught} / {mission.targetCount}
          </p>
        </div>

        {/* Caught Counter Animation */}
        {objectsCaught > 0 && (
          <div className="text-3xl animate-bounce-sm">✓</div>
        )}
      </div>
    </div>
  )
}
