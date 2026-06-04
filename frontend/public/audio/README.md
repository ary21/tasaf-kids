// Placeholder for audio assets

This folder should contain audio files for game sounds.

## Required Audio Files

- `tap.mp3` - Sound when tapping/catching objects (500ms)
- `success.mp3` - Sound when mission completes (1s)
- `levelup.mp3` - Sound when unlocking new level (2s)
- `gameover.mp3` - Sound when mission fails (1.5s)

## Audio Specifications

- Format: MP3 or WAV
- Bit rate: 128 kbps minimum
- Sample rate: 44.1 kHz
- Keep file size small (< 200KB per file)

## Free Resources

- Freesound (https://freesound.org) - CC licensed sounds
- Zapsplat (https://www.zapsplat.com) - Free sound effects
- BBC Sound Effects (https://www.bbc.co.uk/sound) - CC0 library

## Usage in Code

See `src/utils/audio.js` for implementation.

```javascript
import { audioManager } from '@/utils/audio'

// Play a sound
audioManager.play('success')

// Control volume
audioManager.setVolume(0.8)

// Toggle effects
audioManager.toggleSFX(false)
```
