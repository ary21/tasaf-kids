import { useEffect, useState } from 'react'
import { useGameStore } from '@/store/gameStore'
import { useLevelData } from '@/hooks/useLevelData'
import { initializeDB } from '@/utils/db'
import Home from '@/pages/Home'
import Game from '@/pages/Game'
import LoadingScreen from '@/components/ui/LoadingScreen'
import { ErrorBoundary } from '@/components/ui/ErrorBoundary'

export default function App() {
  const currentMission = useGameStore((state) => state.currentMission)
  const lastResult = useGameStore((state) => state.lastResult)
  const hydrateFromDB = useGameStore((state) => state.hydrateFromDB)
  const { loading } = useLevelData()
  const [installPromptEvent, setInstallPromptEvent] = useState(null)

  useEffect(() => {
    initializeDB()
      .then(() => hydrateFromDB())
      .catch((err) => console.error('DB init error:', err))

    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault()
      setInstallPromptEvent(e)
    }

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
    }
  }, [hydrateFromDB])

  if (loading) {
    return <LoadingScreen />
  }

  const inGameView = Boolean(currentMission || lastResult)

  return (
    <ErrorBoundary>
      <div className="w-full h-screen bg-gradient-to-b from-blue-50 to-indigo-50">
        {inGameView ? (
          <Game />
        ) : (
          <Home
            installPromptEvent={installPromptEvent}
            onInstalled={() => setInstallPromptEvent(null)}
          />
        )}
      </div>
    </ErrorBoundary>
  )
}
