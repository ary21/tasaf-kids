import { Howler, Howl } from 'howler'

class AudioManager {
  constructor() {
    this.sounds = {}
    this.volume = 1.0
    this.sfxEnabled = true
    this.init()
  }

  init() {
    this.sounds.tap = new Howl({
      src: ['/audio/tap.mp3'],
      volume: 0.5,
    })

    this.sounds.success = new Howl({
      src: ['/audio/success.mp3'],
      volume: 0.7,
    })

    this.sounds.levelUp = new Howl({
      src: ['/audio/levelup.mp3'],
      volume: 0.8,
    })

    this.sounds.gameOver = new Howl({
      src: ['/audio/gameover.mp3'],
      volume: 0.6,
    })
  }

  play(soundName) {
    if (!this.sfxEnabled || !this.sounds[soundName]) return
    this.sounds[soundName].play()
  }

  setVolume(volume) {
    this.volume = Math.max(0, Math.min(1, volume))
    Howler.volume(this.volume)
  }

  toggleSFX(enabled) {
    this.sfxEnabled = enabled
  }

  stop(soundName) {
    if (this.sounds[soundName]) {
      this.sounds[soundName].stop()
    }
  }
}

export const audioManager = new AudioManager()
