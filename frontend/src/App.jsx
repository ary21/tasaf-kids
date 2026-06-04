import { useEffect } from 'react'
import { useGameStore } from '@/store/gameStore'
import { useLevelData } from '@/hooks/useLevelData'
import { initializeDB } from '@/utils/db'
import Home from '@/pages/Home'
import Game from '@/pages/Game'
import LoadingScreen from '@/components/ui/LoadingScreen'

export default function App() {
  const currentMission = useGameStore(state => state.currentMission)
  const { levels, loading } = useLevelData()

  useEffect(() => {
    // Initialize IndexedDB
    initializeDB().catch(err => console.error('DB init error:', err))

    // Register service worker for PWA
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(err => {
        console.log('SW registration failed:', err)
      })
    }
  }, [])

  if (loading) {
    return <LoadingScreen />
  }

  return (
    <div className="w-full h-screen bg-gradient-to-b from-blue-50 to-indigo-50">
      {currentMission ? <Game /> : <Home />}
    </div>
  )
}
