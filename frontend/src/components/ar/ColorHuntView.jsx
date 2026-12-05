import { useState, useEffect, useRef, useCallback } from 'react'
import { scanFrameForColor } from '@/utils/colorDetect'

const COLOR_LABELS = {
  '#FF0000': { name: 'Merah', emoji: '🍎', tailwind: 'bg-red-500 border-red-200' },
  '#00FF00': { name: 'Hijau', emoji: '🌿', tailwind: 'bg-green-500 border-green-200' },
  '#0000FF': { name: 'Biru', emoji: '💧', tailwind: 'bg-blue-500 border-blue-200' },
}

const VIRTUAL_ITEMS_POOL = [
  { emoji: '🍎', label: 'Apel', hex: '#FF0000', bg: 'bg-red-500' },
  { emoji: '🚒', label: 'Mobil Pemadam', hex: '#FF0000', bg: 'bg-red-600' },
  { emoji: '🍓', label: 'Stroberi', hex: '#FF0000', bg: 'bg-rose-500' },
  { emoji: '🌿', label: 'Daun', hex: '#00FF00', bg: 'bg-green-500' },
  { emoji: '🐸', label: 'Katak', hex: '#00FF00', bg: 'bg-emerald-500' },
  { emoji: '🥦', label: 'Brokoli', hex: '#00FF00', bg: 'bg-green-600' },
  { emoji: '💧', label: 'Air', hex: '#0000FF', bg: 'bg-blue-500' },
  { emoji: '🦋', label: 'Kupu-kupu', hex: '#0000FF', bg: 'bg-sky-500' },
  { emoji: '🧢', label: 'Topi Biru', hex: '#0000FF', bg: 'bg-indigo-500' },
  { emoji: '🍌', label: 'Pisang', hex: '#FFFF00', bg: 'bg-yellow-400' },
  { emoji: '🍊', label: 'Jeruk', hex: '#FFA500', bg: 'bg-orange-500' },
  { emoji: '🍇', label: 'Anggur', hex: '#800080', bg: 'bg-purple-500' },
]

const buildVirtualGrid = (targetHex) => {
  const normalized = (targetHex || '#FF0000').toUpperCase()
  const matching = VIRTUAL_ITEMS_POOL.filter((item) => item.hex === normalized)
  const distractors = VIRTUAL_ITEMS_POOL.filter((item) => item.hex !== normalized)

  const pickedTargets = matching.slice(0, 2)
  const shuffledDistractors = [...distractors]
    .sort(() => Math.random() - 0.5)
    .slice(0, 4)

  return [...pickedTargets, ...shuffledDistractors]
    .sort(() => Math.random() - 0.5)
    .map((item, idx) => ({
      ...item,
      slotId: `vslot_${idx}_${Math.random().toString(36).slice(2, 6)}`,
    }))
}

export default function ColorHuntView({
  mission,
  mode,
  videoRef,
  onCatch,
}) {
  const scanCanvasRef = useRef(null)
  const lastCatchByZoneRef = useRef({})
  const [brightEnough, setBrightEnough] = useState(true)
  const [matchedZones, setMatchedZones] = useState([])
  const [feedbackMsg, setFeedbackMsg] = useState(null)
  const [virtualGrid, setVirtualGrid] = useState(() =>
    buildVirtualGrid(mission.targetColor)
  )

  const targetHex = (mission.targetColor || '#FF0000').toUpperCase()
  const colorMeta = COLOR_LABELS[targetHex] || {
    name: targetHex,
    emoji: '🎨',
    tailwind: 'bg-indigo-500 border-indigo-200',
  }

  useEffect(() => {
    setVirtualGrid(buildVirtualGrid(targetHex))
  }, [targetHex])

  // Realtime camera scan every 500ms (US-008)
  useEffect(() => {
    if (mode !== 'camera') return undefined

    const interval = setInterval(() => {
      if (!videoRef?.current || !scanCanvasRef.current) return
      const result = scanFrameForColor(
        videoRef.current,
        scanCanvasRef.current,
        targetHex
      )
      setBrightEnough(result.brightEnough)
      setMatchedZones(result.matchedZones)
    }, 500)

    return () => clearInterval(interval)
  }, [mode, videoRef, targetHex])

  const showTransientFeedback = useCallback((text) => {
    setFeedbackMsg(text)
    setTimeout(() => {
      setFeedbackMsg((curr) => (curr === text ? null : curr))
    }, 1200)
  }, [])

  const handleZoneTap = (zoneId) => {
    const now = Date.now()
    const lastTime = lastCatchByZoneRef.current[zoneId] || 0
    // 2 second debounce per zone (US-008 edge case)
    if (now - lastTime < 2000) {
      showTransientFeedback('Cari benda lainnya ya! 🔍')
      return
    }
    lastCatchByZoneRef.current[zoneId] = now
    showTransientFeedback('+10 XP! Warna ditemukan! ✨')
    onCatch?.()
  }

  const handleCenterScanTap = () => {
    if (matchedZones.length > 0) {
      handleZoneTap(matchedZones[0].id)
    } else if (!brightEnough) {
      showTransientFeedback('Cari tempat lebih terang ya 💡')
    } else {
      showTransientFeedback(`Arahkan kamera ke benda warna ${colorMeta.name}!`)
    }
  }

  const handleVirtualItemTap = (item) => {
    if (item.hex === targetHex) {
      showTransientFeedback(`+10 XP! ${item.label} ditemukan! ✨`)
      onCatch?.()
      setVirtualGrid(buildVirtualGrid(targetHex))
    } else {
      showTransientFeedback(`Bukan warna ${colorMeta.name}, coba lagi! 😊`)
    }
  }

  if (mode === 'virtual') {
    return (
      <div
        data-testid="virtual-color-hunt"
        className="absolute inset-0 flex flex-col items-center justify-center px-4 pt-20 pb-24 bg-gradient-to-br from-sky-900 via-indigo-900 to-purple-900"
      >
        <div className="bg-white/15 backdrop-blur-md px-4 py-2 rounded-full mb-4 flex items-center gap-2 border border-white/25">
          <span
            className={`w-4 h-4 rounded-full inline-block border ${colorMeta.tailwind}`}
          />
          <span className="text-white text-sm font-semibold">
            Ketuk benda berwarna {colorMeta.name}!
          </span>
        </div>

        {feedbackMsg && (
          <div className="mb-3 px-4 py-1.5 rounded-full bg-emerald-500 text-white font-bold text-sm shadow-lg animate-bounce">
            {feedbackMsg}
          </div>
        )}

        <div className="grid grid-cols-3 gap-3 w-full max-w-sm">
          {virtualGrid.map((item) => (
            <button
              key={item.slotId}
              type="button"
              data-testid={
                item.hex === targetHex ? 'color-target-item' : 'color-distractor-item'
              }
              onClick={() => handleVirtualItemTap(item)}
              className={`${item.bg} rounded-2xl p-4 shadow-xl border-2 border-white/40 flex flex-col items-center justify-center gap-1 active:scale-90 transition-transform min-h-[96px]`}
            >
              <span className="text-4xl">{item.emoji}</span>
              <span className="text-white text-xs font-bold drop-shadow">
                {item.label}
              </span>
            </button>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="absolute inset-0 pointer-events-none">
      <canvas ref={scanCanvasRef} className="hidden" />

      {/* Target Color Indicator Pill */}
      <div className="absolute top-20 left-1/2 -translate-x-1/2 bg-black/60 backdrop-blur-md px-4 py-1.5 rounded-full flex items-center gap-2 border border-white/20">
        <span
          className={`w-4 h-4 rounded-full inline-block border ${colorMeta.tailwind}`}
        />
        <span className="text-white text-xs font-semibold">
          Cari warna {colorMeta.name}
        </span>
      </div>

      {/* Low light warning (US-008) */}
      {!brightEnough && (
        <div className="absolute top-32 left-1/2 -translate-x-1/2 bg-amber-500 text-white px-4 py-2 rounded-xl text-xs font-bold shadow-lg text-center">
          💡 Cari tempat lebih terang
        </div>
      )}

      {/* Transient feedback */}
      {feedbackMsg && (
        <div className="absolute top-32 left-1/2 -translate-x-1/2 bg-emerald-500 text-white px-4 py-2 rounded-full text-sm font-bold shadow-lg z-20">
          {feedbackMsg}
        </div>
      )}

      {/* Detected color zones overlay */}
      {matchedZones.map((zone) => (
        <button
          key={zone.id}
          type="button"
          data-testid="detected-color-overlay"
          onClick={() => handleZoneTap(zone.id)}
          style={{
            left: `${zone.xPct}%`,
            top: `${zone.yPct}%`,
          }}
          className="pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 w-24 h-24 rounded-2xl border-4 border-emerald-400 bg-emerald-400/25 flex flex-col items-center justify-center animate-pulse shadow-lg active:scale-90 transition"
        >
          <span className="text-white font-bold text-xs bg-emerald-600 px-2 py-0.5 rounded-full">
            Tap! ✓
          </span>
        </button>
      ))}

      {/* Center Reticle + Scan Action Button */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="w-44 h-44 rounded-3xl border-2 border-dashed border-white/60" />
      </div>

      <div className="absolute bottom-24 left-1/2 -translate-x-1/2 pointer-events-auto">
        <button
          type="button"
          onClick={handleCenterScanTap}
          className="bg-white/90 hover:bg-white text-indigo-900 font-bold px-5 py-3 rounded-full shadow-xl text-sm active:scale-95 transition"
        >
          📸 Tangkap Warna ({matchedZones.length > 0 ? 'Terdeteksi!' : 'Scan'})
        </button>
      </div>
    </div>
  )
}
