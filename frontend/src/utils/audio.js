/**
 * Kid-friendly Audio Manager with Web Audio API synthesizer fallback.
 * Works completely offline without external MP3 dependencies while keeping
 * volume gentle and non-startling for children aged 6–12.
 */

class AudioManager {
  constructor() {
    this.volume = 0.7
    this.sfxEnabled = true
    this.ctx = null
  }

  getContext() {
    if (typeof window === 'undefined') return null
    const AudioCtx = window.AudioContext || window.webkitAudioContext
    if (!AudioCtx) return null
    if (!this.ctx) {
      try {
        this.ctx = new AudioCtx()
      } catch {
        return null
      }
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {})
    }
    return this.ctx
  }

  playTone(freq, durationSec, type = 'sine', startTimeOffset = 0, gainScale = 0.25) {
    const ctx = this.getContext()
    if (!ctx) return

    const now = ctx.currentTime + startTimeOffset
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()

    osc.type = type
    osc.frequency.setValueAtTime(freq, now)

    const peakGain = Math.max(0.001, this.volume * gainScale)
    gain.gain.setValueAtTime(0.001, now)
    gain.gain.exponentialRampToValueAtTime(peakGain, now + 0.015)
    gain.gain.exponentialRampToValueAtTime(0.001, now + durationSec)

    osc.connect(gain)
    gain.connect(ctx.destination)

    osc.start(now)
    osc.stop(now + durationSec + 0.02)
  }

  play(soundName) {
    if (!this.sfxEnabled || this.volume <= 0) return

    switch (soundName) {
      case 'tap':
        // Bright cheerful "ting!"
        this.playTone(659.25, 0.12, 'sine', 0, 0.28)
        this.playTone(987.77, 0.18, 'triangle', 0.05, 0.22)
        break
      case 'success':
        // Happy major arpeggio (C5 - E5 - G5 - C6)
        this.playTone(523.25, 0.14, 'triangle', 0, 0.25)
        this.playTone(659.25, 0.14, 'triangle', 0.1, 0.25)
        this.playTone(783.99, 0.16, 'triangle', 0.2, 0.25)
        this.playTone(1046.5, 0.35, 'sine', 0.3, 0.3)
        break
      case 'levelUp':
        // World unlock fanfare
        this.playTone(587.33, 0.12, 'triangle', 0, 0.25)
        this.playTone(739.99, 0.12, 'triangle', 0.1, 0.25)
        this.playTone(880.0, 0.14, 'triangle', 0.2, 0.25)
        this.playTone(1174.66, 0.42, 'sine', 0.3, 0.3)
        break
      case 'tick':
        // Soft countdown tick for last 10 seconds
        this.playTone(800, 0.06, 'sine', 0, 0.12)
        break
      case 'gameOver':
        // Gentle non-scary "time's up" two-note chime
        this.playTone(440, 0.22, 'sine', 0, 0.2)
        this.playTone(349.23, 0.35, 'sine', 0.18, 0.18)
        break
      default:
        break
    }
  }

  setVolume(volume) {
    this.volume = Math.max(0, Math.min(1, volume))
  }

  toggleSFX(enabled) {
    this.sfxEnabled = Boolean(enabled)
  }

  stop() {
    // Synthesized short tones stop automatically
  }
}

export const audioManager = new AudioManager()
