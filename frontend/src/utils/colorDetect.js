/**
 * Color detection utility for camera-based color hunt missions
 */

export const isColorMatch = (pixelColor, targetHex, tolerance = 15) => {
  const targetRGB = hexToRGB(targetHex)
  
  const rDiff = Math.abs(pixelColor.r - targetRGB.r)
  const gDiff = Math.abs(pixelColor.g - targetRGB.g)
  const bDiff = Math.abs(pixelColor.b - targetRGB.b)
  
  // Calculate percentage difference
  const maxDiff = Math.max(rDiff, gDiff, bDiff)
  const percentDiff = (maxDiff / 255) * 100
  
  return percentDiff <= tolerance
}

export const hexToRGB = (hex) => {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
  return result ? {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16),
  } : { r: 0, g: 0, b: 0 }
}

export const rgbToHex = (r, g, b) => {
  return '#' + [r, g, b].map(x => {
    const hex = x.toString(16)
    return hex.length === 1 ? '0' + hex : hex
  }).join('').toUpperCase()
}

export const extractDominantColor = (canvas, threshold = 10) => {
  const ctx = canvas.getContext('2d')
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
  const data = imageData.data
  
  const colorCounts = {}
  
  // Sample every 4th pixel to reduce computation
  for (let i = 0; i < data.length; i += 16) {
    const r = data[i]
    const g = data[i + 1]
    const b = data[i + 2]
    const a = data[i + 3]
    
    // Skip transparent pixels
    if (a < 128) continue
    
    const hex = rgbToHex(r, g, b)
    colorCounts[hex] = (colorCounts[hex] || 0) + 1
  }
  
  // Find most common color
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

export const isBrightEnough = (canvas, minBrightness = 50) => {
  const ctx = canvas.getContext('2d')
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
  const data = imageData.data
  
  let brightnessTotal = 0
  let pixelCount = 0
  
  for (let i = 0; i < data.length; i += 4) {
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
  
  const avgBrightness = pixelCount > 0 ? brightnessTotal / pixelCount : 0
  return avgBrightness > minBrightness
}
