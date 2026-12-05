/**
 * Color detection utility for camera-based color hunt missions
 */

export const hexToRGB = (hex) => {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
  return result
    ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16),
      }
    : { r: 0, g: 0, b: 0 }
}

export const rgbToHex = (r, g, b) => {
  return (
    '#' +
    [r, g, b]
      .map((x) => {
        const clamped = Math.max(0, Math.min(255, Math.round(x)))
        const hex = clamped.toString(16)
        return hex.length === 1 ? '0' + hex : hex
      })
      .join('')
      .toUpperCase()
  )
}

export const rgbToHsl = (r, g, b) => {
  const rn = r / 255
  const gn = g / 255
  const bn = b / 255
  const max = Math.max(rn, gn, bn)
  const min = Math.min(rn, gn, bn)
  let h = 0
  let s = 0
  const l = (max + min) / 2

  if (max !== min) {
    const d = max - min
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
    switch (max) {
      case rn:
        h = (gn - bn) / d + (gn < bn ? 6 : 0)
        break
      case gn:
        h = (bn - rn) / d + 2
        break
      case bn:
        h = (rn - gn) / d + 4
        break
      default:
        break
    }
    h /= 6
  }

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  }
}

export const isColorMatch = (pixelColor, targetHex, tolerance = 15) => {
  const targetRGB = hexToRGB(targetHex)

  const rDiff = Math.abs(pixelColor.r - targetRGB.r)
  const gDiff = Math.abs(pixelColor.g - targetRGB.g)
  const bDiff = Math.abs(pixelColor.b - targetRGB.b)

  const maxDiff = Math.max(rDiff, gDiff, bDiff)
  const percentDiff = (maxDiff / 255) * 100

  return percentDiff <= tolerance
}

/**
 * Natural lighting HSL + RGB dominance check for real-world camera feeds,
 * where pure #FF0000 / #00FF00 / #0000FF rarely occur on physical objects.
 */
export const isNaturalColorMatch = (pixelColor, targetHex, tolerance = 22) => {
  if (isColorMatch(pixelColor, targetHex, tolerance)) {
    return true
  }

  const { h, s, l } = rgbToHsl(pixelColor.r, pixelColor.g, pixelColor.b)
  // Ignore too dark, washed out, or gray pixels
  if (s < 28 || l < 15 || l > 88) return false

  const targetHsl = rgbToHsl(
    hexToRGB(targetHex).r,
    hexToRGB(targetHex).g,
    hexToRGB(targetHex).b
  )

  let hueDiff = Math.abs(h - targetHsl.h)
  if (hueDiff > 180) hueDiff = 360 - hueDiff

  // Allow ~32 degrees hue window around target primary color
  return hueDiff <= 32
}

export const extractDominantColor = (canvas) => {
  const ctx = canvas.getContext('2d')
  if (!ctx) return '#FFFFFF'
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
  const data = imageData.data

  const colorCounts = {}

  for (let i = 0; i < data.length; i += 16) {
    const r = data[i]
    const g = data[i + 1]
    const b = data[i + 2]
    const a = data[i + 3]

    if (a < 128) continue

    const hex = rgbToHex(r, g, b)
    colorCounts[hex] = (colorCounts[hex] || 0) + 1
  }

  let dominantColor = '#FFFFFF'
  let maxCount = 0

  Object.entries(colorCounts).forEach(([color, count]) => {
    if (count > maxCount) {
      maxCount = count
      dominantColor = color
    }
  })

  return dominantColor
}

export const isBrightEnough = (canvas, minBrightness = 45) => {
  const ctx = canvas.getContext('2d')
  if (!ctx) return true
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
  const data = imageData.data

  let brightnessTotal = 0
  let pixelCount = 0

  for (let i = 0; i < data.length; i += 16) {
    const r = data[i]
    const g = data[i + 1]
    const b = data[i + 2]
    const a = data[i + 3]

    if (a > 128) {
      const brightness = (r + g + b) / 3
      brightnessTotal += brightness
      pixelCount++
    }
  }

  const avgBrightness = pixelCount > 0 ? brightnessTotal / pixelCount : 100
  return avgBrightness > minBrightness
}

/**
 * Scans a downsampled 3x3 grid of the video frame on a hidden canvas
 * and returns regions containing the target color + brightness check.
 */
export const scanFrameForColor = (videoEl, canvasEl, targetHex) => {
  if (!videoEl || !canvasEl || videoEl.readyState < 2) {
    return { brightEnough: true, matchedZones: [] }
  }

  const width = 180
  const height = 180
  if (canvasEl.width !== width) canvasEl.width = width
  if (canvasEl.height !== height) canvasEl.height = height

  const ctx = canvasEl.getContext('2d', { willReadFrequently: true })
  if (!ctx) return { brightEnough: true, matchedZones: [] }

  ctx.drawImage(videoEl, 0, 0, width, height)
  const brightEnough = isBrightEnough(canvasEl, 40)
  if (!brightEnough) {
    return { brightEnough: false, matchedZones: [] }
  }

  const imageData = ctx.getImageData(0, 0, width, height).data
  const cols = 3
  const rows = 3
  const cellW = width / cols
  const cellH = height / rows
  const matchedZones = []

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      let matchCount = 0
      let sampleCount = 0

      for (let y = Math.floor(row * cellH); y < (row + 1) * cellH; y += 4) {
        for (let x = Math.floor(col * cellW); x < (col + 1) * cellW; x += 4) {
          const idx = (y * width + x) * 4
          const pixel = {
            r: imageData[idx],
            g: imageData[idx + 1],
            b: imageData[idx + 2],
          }
          sampleCount++
          if (isNaturalColorMatch(pixel, targetHex)) {
            matchCount++
          }
        }
      }

      const matchRatio = sampleCount > 0 ? matchCount / sampleCount : 0
      if (matchRatio >= 0.18) {
        matchedZones.push({
          id: `zone_${row}_${col}`,
          row,
          col,
          // Normalized center coordinates [0..1]
          xPct: ((col + 0.5) / cols) * 100,
          yPct: ((row + 0.5) / rows) * 100,
          confidence: Math.round(matchRatio * 100),
        })
      }
    }
  }

  return { brightEnough: true, matchedZones }
}
