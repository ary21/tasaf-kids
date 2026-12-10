import { useState, useEffect, useCallback, useMemo } from 'react'
import { Canvas } from '@react-three/fiber'
import { useGameStore } from '@/store/gameStore'
import { useARDetection } from '@/hooks/useARDetection'
import { audioManager } from '@/utils/audio'
import ARObject from '@/components/ar/ARObject'
import ColorHuntView from '@/components/ar/ColorHuntView'

const OBJECT_EMOJIS = {
  cloud: '☁️',
  star: '⭐',
  ball: '⚽',
  treasure: '🎁',
  crystal: '💎',
}

const random3DPosition = () => [
  Number((Math.random() * 2.2 - 1.1).toFixed(2)),
  Number((Math.random() * 2.0 - 0.9).toFixed(2)),
  Number((-Math.random() * 1.4 - 1.8).toFixed(2)),
]

const random2DPosition = () => ({
  xPct: Math.floor(Math.random() * 68) + 16,
  yPct: Math.floor(Math.random() * 48) + 24,
})

const createSpawnPool = (count = 3) =>
  Array.from({ length: count }, (_, idx) => ({
    id: `spawn_${idx}_${Math.random().toString(36).slice(2, 7)}`,
    pos3d: random3DPosition(),
    pos2d: random2DPosition(),
    phaseOffset: idx * 1.4,
  }))

const hasWebGLSupport = () => {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return false
  }
  try {
    const canvas = document.createElement('canvas')
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    )
  } catch {
    return false
  }
}

export default function ARCanvas({ mission, onTargetReached }) {
  const cameraNoticeAccepted = useGameStore((s) => s.cameraNoticeAccepted)
  const preferVirtualMode = useGameStore((s) => s.preferVirtualMode)
  const acceptCameraNotice = useGameStore((s) => s.acceptCameraNotice)
  const setPreferVirtualMode = useGameStore((s) => s.setPreferVirtualMode)

  const {
    videoRef,
    mode,
    errorMessage,
    requestCamera,
    enableVirtualMode,
  } = useARDetection({
    autoStart: cameraNoticeAccepted && !preferVirtualMode,
    initialVirtual: preferVirtualMode,
  })

  const [spawnItems, setSpawnItems] = useState(() => createSpawnPool(3))
  const [popEffects, setPopEffects] = useState([])
  const webglAvailable = useMemo(() => hasWebGLSupport(), [])

  useEffect(() => {
    setSpawnItems(createSpawnPool(mission.type === 'time_attack' ? 4 : 3))
  }, [mission.id, mission.type])

  const handleAllowCamera = async () => {
    acceptCameraNotice()
    setPreferVirtualMode(false)
    await requestCamera()
  }

  const handleUseVirtual = () => {
    acceptCameraNotice()
    setPreferVirtualMode(true)
    enableVirtualMode()
  }

  const registerCatch = useCallback(
    (spawnId = null) => {
      audioManager.play('tap')

      if (spawnId) {
        setSpawnItems((prev) =>
          prev.map((item) =>
            item.id === spawnId
              ? {
                  ...item,
                  id: `spawn_${Math.random().toString(36).slice(2, 8)}`,
                  pos3d: random3DPosition(),
                  pos2d: random2DPosition(),
                }
              : item
          )
        )
      }

      const effectId = `pop_${Date.now()}_${Math.random()}`
      setPopEffects((prev) => [...prev, effectId])
      setTimeout(() => {
        setPopEffects((prev) => prev.filter((id) => id !== effectId))
      }, 650)

      const store = useGameStore.getState()
      store.catchObject()
      const updatedCount = useGameStore.getState().objectsCaught
      if (updatedCount >= mission.targetCount) {
        onTargetReached?.()
      }
    },
    [mission.targetCount, onTargetReached]
  )

  // Friendly Pre-Permission Screen (US-025)
  if (mode === 'prompt') {
    return (
      <div
        data-testid="camera-permission-prompt"
        className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-b from-indigo-900 via-purple-900 to-slate-900 text-white p-6 text-center z-30 relative"
      >
        <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-3xl p-6 max-w-sm w-full shadow-2xl">
          <div className="text-6xl mb-4">📷✨</div>
          <h2 className="text-2xl font-bold mb-2">Siap Melihat Dunia AR?</h2>
          <p className="text-indigo-100 text-sm mb-6 leading-relaxed">
            Tasaf Kids perlu kamera untuk menampilkan objek petualangan di
            sekitarmu. Tidak ada foto atau video yang disimpan!
          </p>

          <button
            type="button"
            onClick={handleAllowCamera}
            className="w-full bg-gradient-to-r from-emerald-400 to-teal-500 text-slate-900 font-extrabold py-3.5 px-6 rounded-xl shadow-lg active:scale-95 transition mb-3 min-h-[48px]"
          >
            📷 Izinkan Kamera
          </button>

          <button
            type="button"
            onClick={handleUseVirtual}
            className="w-full bg-white/15 hover:bg-white/25 text-white font-semibold py-3 px-6 rounded-xl transition text-sm min-h-[48px]"
          >
            🌌 Main Mode Virtual (Tanpa Kamera)
          </button>
        </div>
      </div>
    )
  }

  // Denied / Unavailable Camera Screen with Virtual Fallback (US-025)
  if (mode === 'denied') {
    return (
      <div
        data-testid="camera-denied-screen"
        className="w-full h-full flex flex-col items-center justify-center bg-slate-900 text-white p-6 text-center z-30 relative"
      >
        <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-3xl p-6 max-w-sm w-full">
          <div className="text-5xl mb-3">📹</div>
          <h2 className="text-xl font-bold mb-2">Kamera Belum Aktif</h2>
          <p className="text-slate-300 text-sm mb-4">
            {errorMessage ||
              'Aktifkan izin kamera melalui ikon gembok di bilah alamat browser, atau langsung mainkan di Mode Virtual!'}
          </p>

          <button
            type="button"
            onClick={handleUseVirtual}
            className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-bold py-3.5 px-6 rounded-xl shadow-lg active:scale-95 transition mb-3 min-h-[48px]"
          >
            🌌 Lanjut Mode Virtual
          </button>

          <button
            type="button"
            onClick={handleAllowCamera}
            className="w-full bg-white/10 hover:bg-white/20 text-white font-semibold py-2.5 px-6 rounded-xl transition text-sm min-h-[48px]"
          >
            🔄 Coba Buka Kamera Lagi
          </button>
        </div>
      </div>
    )
  }

  const isColorHunt = mission.type === 'color_hunt'
  const objectEmoji = OBJECT_EMOJIS[mission.object] || '⭐'

  return (
    <div
      data-testid="ar-canvas-container"
      className="w-full h-full bg-slate-950 relative overflow-hidden"
    >
      {/* Background Layer: Live Camera or Virtual Sky */}
      {mode === 'camera' ? (
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="absolute inset-0 w-full h-full object-cover"
        />
      ) : (
        <div
          data-testid="virtual-ar-backdrop"
          className="absolute inset-0 bg-gradient-to-b from-indigo-900 via-purple-800 to-emerald-900"
        >
          <div className="absolute inset-0 opacity-30 bg-[radial-gradient(circle_at_20%_20%,_#ffffff_1px,_transparent_1px)] [background-size:32px_32px]" />
        </div>
      )}

      {/* Loading Camera Spinner */}
      {mode === 'requesting' && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/70 z-20">
          <div className="text-white text-center">
            <div className="animate-spin w-10 h-10 border-4 border-white/30 border-t-white rounded-full mx-auto mb-3" />
            <p className="text-lg font-bold">Membuka Kamera AR...</p>
          </div>
        </div>
      )}

      {/* Gameplay Layer */}
      {mode !== 'requesting' && isColorHunt && (
        <ColorHuntView
          mission={mission}
          mode={mode}
          videoRef={videoRef}
          onCatch={() => registerCatch()}
        />
      )}

      {mode !== 'requesting' && !isColorHunt && (
        <>
          {/* Clear Action Instruction Pill for 3D AR Missions */}
          <div className="absolute top-20 left-1/2 -translate-x-1/2 bg-black/65 backdrop-blur-md px-4 py-1.5 rounded-full border border-white/25 z-20 pointer-events-none whitespace-nowrap">
            <span className="text-white text-xs font-bold">
              👆 Ketuk {objectEmoji} 3D yang melayang di layar!
            </span>
          </div>

          {webglAvailable ? (
            <Canvas
              style={{ position: 'absolute', inset: 0 }}
              camera={{ position: [0, 0, 5], fov: 65 }}
            >
              <ambientLight intensity={0.85} />
              <directionalLight position={[5, 8, 5]} intensity={1.1} />
              <pointLight position={[-5, -3, 3]} intensity={0.5} />

              {spawnItems.map((item) => (
                <ARObject
                  key={item.id}
                  objectType={mission.object || 'star'}
                  position={item.pos3d}
                  phaseOffset={item.phaseOffset}
                  onTap={() => registerCatch(item.id)}
                />
              ))}
            </Canvas>
          ) : (
            /* 2D Interactive Fallback when WebGL is unavailable (e.g. headless/low-end) */
            <div className="absolute inset-0" data-testid="ar-2d-fallback">
              {spawnItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  data-testid="ar-spawn-target"
                  onClick={() => registerCatch(item.id)}
                  style={{
                    left: `${item.pos2d.xPct}%`,
                    top: `${item.pos2d.yPct}%`,
                  }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 w-20 h-20 rounded-full bg-white/25 backdrop-blur-sm border-2 border-white/60 flex items-center justify-center text-4xl shadow-xl animate-float active:scale-75 transition"
                >
                  {objectEmoji}
                </button>
              ))}
            </div>
          )}
        </>
      )}

      {/* Floating +10 XP Pop Feedback */}
      {popEffects.length > 0 && (
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 pointer-events-none z-20">
          <div className="bg-amber-400 text-slate-950 font-extrabold px-4 py-1.5 rounded-full shadow-lg animate-bounce text-sm">
            +10 Skor! ✨
          </div>
        </div>
      )}

      {/* Mode Switch Pill */}
      {(mode === 'camera' || mode === 'virtual') && (
        <div className="absolute bottom-4 right-4 z-20">
          <button
            type="button"
            onClick={mode === 'camera' ? handleUseVirtual : handleAllowCamera}
            className="bg-black/55 hover:bg-black/75 backdrop-blur text-white text-xs font-semibold px-3 py-2 rounded-full border border-white/25"
          >
            {mode === 'camera' ? '🌌 Mode Virtual' : '📷 Mode Kamera'}
          </button>
        </div>
      )}
    </div>
  )
}
