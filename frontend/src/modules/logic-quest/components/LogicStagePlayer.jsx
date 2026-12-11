import { useState, useEffect, useRef, useMemo } from 'react'
import {
  COMMAND_CATALOG,
  simulateStageProgram,
} from '@/modules/logic-quest/engine/gridSimulator'
import DioramaStage3D from '@/modules/logic-quest/components/DioramaStage3D'
import { audioManager } from '@/utils/audio'
import { calculateXP } from '@/utils/scoring'

const PATTERN_COLOR_STYLES = {
  RED: { label: 'Merah', cls: 'bg-red-500 text-white border-red-200' },
  BLUE: { label: 'Biru', cls: 'bg-blue-500 text-white border-blue-200' },
  GREEN: {
    label: 'Hijau',
    cls: 'bg-emerald-500 text-white border-emerald-200',
  },
  YELLOW: {
    label: 'Kuning',
    cls: 'bg-yellow-400 text-slate-950 border-yellow-200',
  },
}

export default function LogicStagePlayer({
  unit,
  stage,
  onWinStage,
  onNextStage,
  onBack,
}) {
  const [program, setProgram] = useState([])
  const [patternAnswer, setPatternAnswer] = useState(null)
  const [isRunning, setIsRunning] = useState(false)
  const [currentFrame, setCurrentFrame] = useState(null)
  const [feedback, setFeedback] = useState('')
  const [showHowToPlay, setShowHowToPlay] = useState(false)
  const [highlightTray, setHighlightTray] = useState(false)
  const [winResult, setWinResult] = useState(null)
  const timerRef = useRef(null)

  const needsPattern = Boolean(stage.patternQuestion)
  const patternSolved = needsPattern
    ? patternAnswer === stage.patternQuestion.answer
    : true

  useEffect(() => {
    setProgram([])
    setPatternAnswer(null)
    setIsRunning(false)
    setCurrentFrame(null)
    setFeedback('')
    setHighlightTray(false)
    setWinResult(null)
    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [stage.id])

  // Live preview of planned path coordinates so kids see what their cards will do!
  const previewCoords = useMemo(() => {
    if (isRunning || currentFrame || program.length === 0) return []
    const sim = simulateStageProgram(stage, program, { patternSolved })
    return sim.frames.slice(1).map((f) => ({ x: f.x, z: f.z }))
  }, [stage, program, patternSolved, isRunning, currentFrame])

  // Dynamic Step-by-Step Coach Instruction so user is NEVER confused!
  const coachStep = useMemo(() => {
    if (isRunning) {
      return {
        badge: '⏳ Berjalan',
        text: 'Perhatikan Robot 3D menjalankan kartu perintahmu!',
        tone: 'bg-sky-900/90 border-sky-400/50 text-sky-100',
      }
    }
    if (needsPattern && !patternSolved) {
      return {
        badge: 'Langkah 1',
        text: 'Pilih tombol warna di bawah ini untuk menyambung jembatan yang kosong (?)!',
        tone: 'bg-amber-900/90 border-amber-400/60 text-amber-100',
      }
    }
    if (program.length === 0) {
      return {
        badge: needsPattern ? 'Langkah 2' : 'Langkah 1',
        text: 'Ketuk kartu perintah di bawah (misal ⬆️ Maju) untuk mengisi kotak langkah Robot 🤖 ke Bintang ⭐!',
        tone: 'bg-sky-800/95 border-sky-300/50 text-sky-50',
      }
    }
    if (
      stage.id === 'lq_1_1' &&
      program.length < (stage.optimalCards || 2)
    ) {
      return {
        badge: 'Tambah 1 Lagi!',
        text: 'Bagus! Bintang masih 1 petak lagi — ketuk kartu ⬆️ Maju sekali lagi!',
        tone: 'bg-sky-800/95 border-amber-300/70 text-amber-100',
      }
    }
    return {
      badge: 'Siap Jalan!',
      text: 'Langkah sudah terisi (lihat titik kuning di pulau 3D). Tekan tombol hijau ▶️ Jalan!',
      tone: 'bg-emerald-900/90 border-emerald-400/60 text-emerald-100',
    }
  }, [isRunning, needsPattern, patternSolved, program.length, stage])

  const handleAddCard = (cmdId) => {
    if (isRunning || program.length >= stage.maxSlots) return
    audioManager.play('tap')
    setCurrentFrame(null)
    setProgram((prev) => [...prev, cmdId])
    setFeedback('')
    setHighlightTray(false)
  }

  const handleRemoveCard = (idx) => {
    if (isRunning) return
    setCurrentFrame(null)
    setProgram((prev) => prev.filter((_, i) => i !== idx))
  }

  const handleReset = () => {
    if (timerRef.current) clearInterval(timerRef.current)
    setIsRunning(false)
    setCurrentFrame(null)
    setFeedback('')
  }

  const handleClearAll = () => {
    handleReset()
    setProgram([])
  }

  const handlePickPattern = (opt) => {
    if (isRunning) return
    setPatternAnswer(opt)
    if (opt === stage.patternQuestion.answer) {
      audioManager.play('tap')
      setFeedback('✨ Pola benar! Jembatan 3D tersambung, sekarang susun kartu di bawah!')
    } else {
      audioManager.play('gameOver')
      setFeedback('Hmm, coba perhatikan urutan warnanya lagi ya 😊')
    }
  }

  const handleApplyHint = () => {
    if (isRunning) return
    handleReset()
    if (needsPattern && !patternSolved) {
      setPatternAnswer(stage.patternQuestion.answer)
    }
    const fullHint = stage.hintSequence || []
    // First click gives half the cards; clicking again when already partial gives full hint!
    const halfLen = Math.max(1, Math.ceil(fullHint.length / 2))
    if (program.length >= halfLen && program.length < fullHint.length) {
      setProgram(fullHint)
      setFeedback('💡 Seluruh contoh langkah dipasang! Tekan ▶️ Jalan! untuk melihatnya.')
    } else {
      setProgram(fullHint.slice(0, halfLen))
      setFeedback('💡 Petunjuk awal dipasang! Tambahkan sisa langkahnya lalu tekan ▶️ Jalan!')
    }
  }

  const handleBoardTapped = () => {
    if (isRunning) return
    if (program.length === 0) {
      setHighlightTray(true)
      setFeedback('👇 Robot digerakkan memakai kartu di bawah! Ketuk kartu lalu tekan ▶️ Jalan!')
      setTimeout(() => setHighlightTray(false), 1800)
    }
  }

  const handleRun = () => {
    if (isRunning) return
    if (needsPattern && !patternSolved) {
      setFeedback('🌉 Pilih warna jembatan yang tepat dulu di baris Pola Jembatan ya!')
      return
    }
    if (program.length === 0) {
      setHighlightTray(true)
      setFeedback('👇 Kotak langkah masih kosong! Ketuk kartu panah di bawah dulu ya!')
      setTimeout(() => setHighlightTray(false), 1800)
      return
    }

    const sim = simulateStageProgram(stage, program, { patternSolved })
    setIsRunning(true)
    setFeedback('')
    setCurrentFrame(sim.frames[0])

    let idx = 0
    timerRef.current = setInterval(() => {
      idx += 1
      if (idx < sim.frames.length) {
        audioManager.play('tap')
        setCurrentFrame(sim.frames[idx])
      } else {
        clearInterval(timerRef.current)
        timerRef.current = null
        setIsRunning(false)

        if (sim.status === 'win') {
          audioManager.play('success')
          const xp = calculateXP(sim.stars)
          setWinResult({ stars: sim.stars, xp, cardsUsed: sim.cardsUsed })
          onWinStage?.(sim.stars, sim.cardsUsed)
        } else {
          audioManager.play('gameOver')
          setFeedback(`${sim.failReason} (Ketuk kartu di kotak untuk mengubah, atau tekan 💡 Petunjuk)`)
        }
      }
    }, 360)
  }

  const showFirstStageCardPointer =
    !isRunning &&
    patternSolved &&
    ((stage.id === 'lq_1_1' && program.length < 2) || program.length === 0)

  const showRunButtonPointer =
    !isRunning &&
    patternSolved &&
    program.length > 0 &&
    !(stage.id === 'lq_1_1' && program.length < 2)

  return (
    <div
      data-testid="logic-stage-player"
      className="fixed inset-0 z-40 flex flex-col bg-sky-900 text-white overflow-hidden"
    >
      {/* Top Bar */}
      <div className="px-3 pt-3 pb-2 flex items-center justify-between gap-2 shrink-0 bg-sky-950/90 border-b border-sky-300/20">
        <button
          type="button"
          onClick={onBack}
          className="px-3 py-1.5 rounded-xl bg-sky-400/20 hover:bg-sky-400/30 border border-sky-200/30 text-xs font-bold min-h-[38px]"
        >
          ← Peta
        </button>

        <div className="text-center flex-1 min-w-0">
          <p className="text-[11px] text-sky-200 font-bold truncate">
            Unit {unit.number} • {stage.title}
          </p>
          <p className="text-xs text-white font-semibold line-clamp-1">
            {stage.prompt}
          </p>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <div className="bg-amber-400/25 border border-amber-300/50 text-amber-200 px-2 py-1 rounded-xl text-[11px] font-extrabold">
            3⭐ ≤ {stage.optimalCards}
          </div>
          <button
            type="button"
            onClick={() => setShowHowToPlay(true)}
            aria-label="Cara Bermain"
            className="w-9 h-9 rounded-xl bg-sky-500 hover:bg-sky-400 border border-sky-200/40 text-white font-extrabold text-sm flex items-center justify-center shadow"
          >
            ❓
          </button>
        </div>
      </div>

      {/* Interactive Step-by-Step Coach Guide Banner */}
      <div
        data-testid="logic-coach-banner"
        className={`px-3 py-2 border-b flex items-center gap-2 shrink-0 transition-colors ${coachStep.tone}`}
      >
        <span className="text-[10px] font-extrabold uppercase tracking-wider bg-white/20 px-2 py-0.5 rounded-full shrink-0">
          {coachStep.badge}
        </span>
        <p className="text-xs font-semibold leading-snug">{coachStep.text}</p>
      </div>

      {/* Optional Pattern Recognition Mini-Bar (Unit 2 & 5) */}
      {needsPattern && (
        <div
          data-testid="pattern-challenge-bar"
          className={`px-3 py-2 bg-indigo-950 border-b border-indigo-800 flex flex-wrap items-center justify-between gap-2 shrink-0 ${
            !patternSolved ? 'ring-2 ring-inset ring-amber-400' : ''
          }`}
        >
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] font-bold text-indigo-200">
              Pola Jembatan:
            </span>
            {stage.patternQuestion.sequence.map((tok, i) => {
              if (tok === '?') {
                return (
                  <span
                    key={i}
                    className={`px-2 py-0.5 rounded-lg text-xs font-extrabold border-2 border-dashed ${
                      patternSolved
                        ? PATTERN_COLOR_STYLES[patternAnswer]?.cls
                        : 'border-amber-300 text-amber-300 animate-pulse'
                    }`}
                  >
                    {patternSolved
                      ? PATTERN_COLOR_STYLES[patternAnswer]?.label
                      : '?'}
                  </span>
                )
              }
              return (
                <span
                  key={i}
                  className={`w-5 h-5 rounded-md inline-block border ${
                    PATTERN_COLOR_STYLES[tok]?.cls || 'bg-gray-400'
                  }`}
                  title={PATTERN_COLOR_STYLES[tok]?.label}
                />
              )
            })}
          </div>

          <div className="flex items-center gap-1.5">
            {stage.patternQuestion.options.map((opt) => (
              <button
                key={opt}
                type="button"
                data-testid={`pattern-option-${opt}`}
                onClick={() => handlePickPattern(opt)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold border transition active:scale-95 ${
                  PATTERN_COLOR_STYLES[opt]?.cls
                } ${patternAnswer === opt ? 'ring-2 ring-white' : ''}`}
              >
                {PATTERN_COLOR_STYLES[opt]?.label || opt}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 3D Isometric Diorama Arena */}
      <div className="flex-1 min-h-[180px] p-2.5 relative">
        <DioramaStage3D
          stage={stage}
          currentFrame={currentFrame}
          patternSolved={patternSolved}
          previewCoords={previewCoords}
          onBoardTapWithoutDrag={handleBoardTapped}
        />

        {feedback && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-slate-900/95 border border-amber-400/60 text-white text-xs font-bold px-4 py-2.5 rounded-2xl shadow-2xl text-center w-[90%] max-w-sm z-10">
            {feedback}
          </div>
        )}
      </div>

      {/* Program Queue & Visual Command Tray (Never blocked by bottom nav!) */}
      <div
        className={`px-3 pt-2.5 pb-5 bg-sky-950/95 border-t border-sky-300/25 shrink-0 flex flex-col gap-2.5 transition ${
          highlightTray ? 'ring-4 ring-inset ring-amber-400' : ''
        }`}
      >
        {/* Program Slots */}
        <div>
          <div className="flex justify-between items-center mb-1.5 gap-2">
            <span className="text-[11px] font-bold text-slate-200">
              Kotak Langkah ({program.length}/{stage.maxSlots} kartu):
            </span>
            <div className="flex gap-1.5 flex-wrap justify-end">
              <button
                type="button"
                data-testid="logic-hint-btn"
                onClick={handleApplyHint}
                className="bg-amber-400/20 hover:bg-amber-400/30 text-amber-300 border border-amber-400/40 px-2.5 py-1 rounded-full text-[11px] font-bold"
              >
                💡 Petunjuk
              </button>
              {currentFrame && !isRunning && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="bg-sky-500/20 text-sky-300 px-2.5 py-1 rounded-full text-[11px] font-bold"
                >
                  🔄 Ulang Posisi
                </button>
              )}
              {program.length > 0 && (
                <button
                  type="button"
                  onClick={handleClearAll}
                  className="bg-rose-500/20 text-rose-300 px-2.5 py-1 rounded-full text-[11px] font-bold"
                >
                  🗑️ Kosongkan
                </button>
              )}
            </div>
          </div>

          <div
            data-testid="program-slots"
            className="flex gap-1.5 overflow-x-auto pb-1 min-h-[50px] items-center bg-slate-950/80 rounded-2xl p-2 border border-white/10"
          >
            {Array.from({ length: stage.maxSlots }, (_, idx) => {
              const cmdId = program[idx]
              const meta = cmdId ? COMMAND_CATALOG[cmdId] : null
              const isExecuting = currentFrame?.sourceIndex === idx

              return meta ? (
                <button
                  key={idx}
                  type="button"
                  title="Ketuk untuk menghapus kartu ini"
                  onClick={() => handleRemoveCard(idx)}
                  className={`px-2.5 py-1.5 rounded-xl border-2 font-extrabold text-xs flex items-center gap-1 shrink-0 transition ${
                    meta.color
                  } ${isExecuting ? 'scale-110 ring-2 ring-white' : ''}`}
                >
                  <span>{meta.icon}</span>
                  <span className="text-[10px]">{meta.label}</span>
                  <span className="text-[9px] opacity-75 ml-0.5">✕</span>
                </button>
              ) : (
                <div
                  key={idx}
                  className="px-2.5 h-9 rounded-xl border border-dashed border-slate-700 flex items-center justify-center text-[10px] text-slate-500 shrink-0"
                >
                  Langkah {idx + 1}
                </div>
              )
            })}
          </div>
        </div>

        {/* Available Visual Cards + Run Button */}
        <div className="flex items-end justify-between gap-2 pt-1">
          <div className="flex flex-col flex-1 min-w-0">
            <span className="text-[10px] font-bold text-indigo-300 mb-1">
              {showFirstStageCardPointer
                ? '👇 Ketuk kartu di bawah ini untuk menambah langkah:'
                : 'Pilihan Kartu Perintah:'}
            </span>
            <div className="flex gap-2 flex-wrap">
              {stage.allowedBlocks.map((cmdId, idx) => {
                const meta = COMMAND_CATALOG[cmdId]
                if (!meta) return null
                const shouldPulseCard = showFirstStageCardPointer && idx === 0

                return (
                  <div key={cmdId} className="relative">
                    {shouldPulseCard && (
                      <span className="absolute -top-5 left-1/2 -translate-x-1/2 bg-amber-400 text-slate-950 text-[10px] font-extrabold px-2 py-0.5 rounded-full shadow animate-bounce whitespace-nowrap pointer-events-none z-10">
                        👆 Ketuk!
                      </span>
                    )}
                    <button
                      type="button"
                      data-testid={`cmd-card-${cmdId}`}
                      disabled={isRunning || program.length >= stage.maxSlots}
                      onClick={() => handleAddCard(cmdId)}
                      className={`px-3.5 py-2.5 rounded-xl border-b-4 font-extrabold text-xs flex flex-col items-center justify-center min-w-[66px] min-h-[54px] shadow active:translate-y-0.5 disabled:opacity-40 transition ${
                        meta.color
                      } ${shouldPulseCard ? 'ring-2 ring-amber-300' : ''}`}
                    >
                      <span className="text-lg leading-none">{meta.icon}</span>
                      <span className="text-[11px] mt-1 leading-none">
                        {meta.label}
                      </span>
                    </button>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="relative shrink-0">
            {showRunButtonPointer && (
              <span className="absolute -top-6 left-1/2 -translate-x-1/2 bg-emerald-400 text-slate-950 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full shadow animate-bounce whitespace-nowrap pointer-events-none z-10">
                👆 Tekan!
              </span>
            )}
            <button
              type="button"
              data-testid="run-logic-btn"
              disabled={isRunning}
              onClick={handleRun}
              className={`bg-gradient-to-r from-emerald-400 to-teal-500 text-slate-950 font-extrabold px-5 py-3.5 rounded-2xl shadow-lg active:scale-95 disabled:opacity-50 transition text-sm min-h-[54px] ${
                showRunButtonPointer
                  ? 'ring-4 ring-emerald-300 animate-pulse'
                  : ''
              }`}
            >
              {isRunning ? '⏳ Jalan...' : '▶️ Jalan!'}
            </button>
          </div>
        </div>
      </div>

      {/* Visual "Cara Bermain" Modal */}
      {showHowToPlay && (
        <div
          data-testid="how-to-play-modal"
          className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4"
        >
          <div className="bg-white text-gray-900 rounded-3xl p-6 max-w-sm w-full shadow-2xl">
            <h3 className="text-xl font-extrabold text-center mb-4">
              🧠 Cara Main Petualangan Logika 3D
            </h3>

            <div className="space-y-3 text-xs text-gray-700 mb-5">
              <div className="flex items-start gap-3 bg-indigo-50 p-3 rounded-2xl">
                <span className="text-2xl">🤖</span>
                <div>
                  <p className="font-extrabold text-indigo-900">
                    1. Lihat Arah Panah Kuning Robot
                  </p>
                  <p>
                    Panah kuning di depan kaki robot menunjukkan arah{' '}
                    <b>Maju</b> menuju <b>Bintang Emas ⭐</b>.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 bg-emerald-50 p-3 rounded-2xl">
                <span className="text-2xl">⬆️</span>
                <div>
                  <p className="font-extrabold text-emerald-900">
                    2. Ketuk Kartu Perintah di Bawah
                  </p>
                  <p>
                    Susun kartu seperti <b>⬆️ Maju</b>, <b>↩️ Kiri</b>,{' '}
                    <b>↪️ Kanan</b>, atau <b>🦘 Lompat</b> ke dalam Kotak
                    Langkah. Titik kuning di pulau akan menampilkan rencana
                    jalannya!
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 bg-amber-50 p-3 rounded-2xl">
                <span className="text-2xl">▶️</span>
                <div>
                  <p className="font-extrabold text-amber-900">
                    3. Tekan Tombol &quot;▶️ Jalan!&quot;
                  </p>
                  <p>
                    Robot akan bergerak menjalankan semua kartumu secara
                    berurutan. Bingung? Tekan <b>💡 Petunjuk</b> kapan saja!
                  </p>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowHowToPlay(false)}
              className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-extrabold py-3 rounded-xl shadow min-h-[48px]"
            >
              Mengerti, Ayo Main! 🚀
            </button>
          </div>
        </div>
      )}

      {/* Stage Win Celebration Overlay */}
      {winResult && (
        <div
          data-testid="logic-win-modal"
          className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4"
        >
          <div className="bg-white text-gray-900 rounded-3xl p-6 max-w-sm w-full text-center shadow-2xl">
            <div className="text-5xl mb-2">🧠🎉</div>
            <div className="flex justify-center gap-2 text-4xl mb-3">
              {[1, 2, 3].map((i) => (
                <span
                  key={i}
                  className={i <= winResult.stars ? '' : 'opacity-25 grayscale'}
                >
                  ⭐
                </span>
              ))}
            </div>

            <h3 className="text-2xl font-extrabold mb-1">Hebat! Logika Tepat!</h3>
            <p className="text-xs text-gray-500 mb-4">
              Diselesaikan dengan {winResult.cardsUsed} kartu langkah
            </p>

            <div className="bg-indigo-50 rounded-2xl p-3 mb-5">
              <p className="text-xs text-gray-500 font-semibold">Hadiah Logika</p>
              <p className="text-3xl font-extrabold text-indigo-600">
                +{winResult.xp} XP
              </p>
            </div>

            <div className="flex flex-col gap-2">
              {onNextStage && (
                <button
                  type="button"
                  onClick={() => {
                    setWinResult(null)
                    onNextStage()
                  }}
                  className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-extrabold py-3 rounded-xl shadow min-h-[48px]"
                >
                  ▶️ Tantangan Berikutnya
                </button>
              )}

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setWinResult(null)
                    handleReset()
                  }}
                  className="flex-1 bg-indigo-50 text-indigo-700 font-bold py-2.5 rounded-xl text-xs min-h-[44px]"
                >
                  🔄 Coba Lagi
                </button>
                <button
                  type="button"
                  onClick={onBack}
                  className="flex-1 bg-indigo-600 text-white font-bold py-2.5 rounded-xl text-xs min-h-[44px]"
                >
                  🗺️ Peta Jalur
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
