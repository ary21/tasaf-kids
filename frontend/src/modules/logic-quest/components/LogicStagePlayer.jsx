import { useState, useEffect, useRef } from 'react'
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
  GREEN: { label: 'Hijau', cls: 'bg-emerald-500 text-white border-emerald-200' },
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
  const [failCount, setFailCount] = useState(0)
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
    setFailCount(0)
    setWinResult(null)
    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [stage.id])

  const handleAddCard = (cmdId) => {
    if (isRunning || program.length >= stage.maxSlots) return
    audioManager.play('tap')
    setProgram((prev) => [...prev, cmdId])
    setFeedback('')
  }

  const handleRemoveCard = (idx) => {
    if (isRunning) return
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
      setFeedback('✨ Pola benar! Jembatan 3D tersambung!')
    } else {
      audioManager.play('gameOver')
      setFeedback('Hmm, coba perhatikan urutan warnanya lagi ya 😊')
    }
  }

  const handleApplyHint = () => {
    if (isRunning) return
    if (needsPattern && !patternSolved) {
      setPatternAnswer(stage.patternQuestion.answer)
    }
    const hintSlice = (stage.hintSequence || []).slice(
      0,
      Math.max(1, Math.ceil((stage.hintSequence || []).length / 2))
    )
    setProgram(hintSlice)
    setFeedback('💡 Petunjuk awal dipasang! Lengkapi sisa langkahnya ya!')
  }

  const handleRun = () => {
    if (isRunning) return
    if (needsPattern && !patternSolved) {
      setFeedback('🌉 Pilih warna jembatan yang tepat dulu di atas ya!')
      return
    }
    if (program.length === 0) {
      setFeedback('👇 Ketuk kartu panah di bawah untuk menyusun langkah!')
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
          setFailCount((c) => c + 1)
          setFeedback(sim.failReason)
        }
      }
    }, 360)
  }

  return (
    <div
      data-testid="logic-stage-player"
      className="w-full h-full flex flex-col bg-slate-950 text-white overflow-hidden"
    >
      {/* Top Bar */}
      <div className="px-3 pt-3 pb-2 flex items-center justify-between gap-2 shrink-0 bg-slate-900/90 border-b border-white/10">
        <button
          type="button"
          onClick={onBack}
          className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold min-h-[38px]"
        >
          ← Jalur
        </button>

        <div className="text-center flex-1 min-w-0">
          <p className="text-[11px] text-indigo-300 font-bold truncate">
            Unit {unit.number} • {stage.title}
          </p>
          <p className="text-xs text-white font-semibold line-clamp-1">
            {stage.prompt}
          </p>
        </div>

        <div className="bg-amber-400/20 border border-amber-400/40 text-amber-300 px-2.5 py-1 rounded-xl text-[11px] font-extrabold shrink-0">
          3⭐ ≤ {stage.optimalCards} kartu
        </div>
      </div>

      {/* Optional Pattern Recognition Mini-Bar (Unit 2 & 5) */}
      {needsPattern && (
        <div
          data-testid="pattern-challenge-bar"
          className="px-3 py-2 bg-indigo-950/90 border-b border-indigo-800 flex flex-wrap items-center justify-between gap-2 shrink-0"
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
                        : 'border-white text-white'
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
      <div className="flex-1 min-h-0 p-2.5 relative">
        <DioramaStage3D
          stage={stage}
          currentFrame={currentFrame}
          patternSolved={patternSolved}
        />

        {feedback && (
          <div className="absolute top-5 left-1/2 -translate-x-1/2 bg-slate-900/90 border border-white/20 text-white text-xs font-bold px-4 py-2 rounded-2xl shadow-xl text-center max-w-xs z-10">
            {feedback}
          </div>
        )}
      </div>

      {/* Program Queue & Visual Command Tray */}
      <div className="px-3 pt-2.5 pb-4 bg-slate-900 border-t border-white/10 shrink-0 flex flex-col gap-2.5">
        {/* Program Slots */}
        <div>
          <div className="flex justify-between items-center mb-1.5">
            <span className="text-[11px] font-bold text-slate-300">
              Susunan Langkah ({program.length}/{stage.maxSlots} kartu)
            </span>
            <div className="flex gap-1.5">
              {(failCount >= 1 || unit.number === 1) && (
                <button
                  type="button"
                  onClick={handleApplyHint}
                  className="bg-amber-400/20 text-amber-300 border border-amber-400/40 px-2.5 py-0.5 rounded-full text-[11px] font-bold"
                >
                  💡 Petunjuk
                </button>
              )}
              {currentFrame && !isRunning && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="bg-sky-500/20 text-sky-300 px-2.5 py-0.5 rounded-full text-[11px] font-bold"
                >
                  🔄 Posisi Awal
                </button>
              )}
              {program.length > 0 && (
                <button
                  type="button"
                  onClick={handleClearAll}
                  className="bg-rose-500/20 text-rose-300 px-2.5 py-0.5 rounded-full text-[11px] font-bold"
                >
                  🗑️ Hapus
                </button>
              )}
            </div>
          </div>

          <div
            data-testid="program-slots"
            className="flex gap-1.5 overflow-x-auto pb-1 min-h-[52px] items-center bg-slate-950/70 rounded-2xl p-2 border border-white/10"
          >
            {Array.from({ length: stage.maxSlots }, (_, idx) => {
              const cmdId = program[idx]
              const meta = cmdId ? COMMAND_CATALOG[cmdId] : null
              const isExecuting = currentFrame?.sourceIndex === idx

              return meta ? (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleRemoveCard(idx)}
                  className={`px-2.5 py-1.5 rounded-xl border-2 font-extrabold text-xs flex items-center gap-1 shrink-0 transition ${
                    meta.color
                  } ${isExecuting ? 'scale-110 ring-2 ring-white' : ''}`}
                >
                  <span>{meta.icon}</span>
                  <span className="text-[10px]">{meta.label}</span>
                </button>
              ) : (
                <div
                  key={idx}
                  className="w-11 h-9 rounded-xl border border-dashed border-slate-700 flex items-center justify-center text-[10px] text-slate-600 shrink-0"
                >
                  {idx + 1}
                </div>
              )
            })}
          </div>
        </div>

        {/* Available Visual Cards + Run Button */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex gap-1.5 flex-wrap flex-1">
            {stage.allowedBlocks.map((cmdId) => {
              const meta = COMMAND_CATALOG[cmdId]
              if (!meta) return null
              return (
                <button
                  key={cmdId}
                  type="button"
                  data-testid={`cmd-card-${cmdId}`}
                  disabled={isRunning || program.length >= stage.maxSlots}
                  onClick={() => handleAddCard(cmdId)}
                  className={`px-3 py-2.5 rounded-xl border-b-4 font-extrabold text-xs flex flex-col items-center justify-center min-w-[60px] min-h-[52px] shadow active:translate-y-0.5 disabled:opacity-40 transition ${meta.color}`}
                >
                  <span className="text-base leading-none">{meta.icon}</span>
                  <span className="text-[10px] mt-1 leading-none">
                    {meta.label}
                  </span>
                </button>
              )
            })}
          </div>

          <button
            type="button"
            data-testid="run-logic-btn"
            disabled={isRunning}
            onClick={handleRun}
            className="bg-gradient-to-r from-emerald-400 to-teal-500 text-slate-950 font-extrabold px-5 py-3.5 rounded-2xl shadow-lg active:scale-95 disabled:opacity-50 transition text-sm shrink-0 min-h-[52px]"
          >
            {isRunning ? '⏳ Jalan...' : '▶️ Jalan!'}
          </button>
        </div>
      </div>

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
