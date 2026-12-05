import { describe, it, expect } from 'vitest'
import {
  isColorMatch,
  isNaturalColorMatch,
  hexToRGB,
  rgbToHex,
  rgbToHsl,
} from '@/utils/colorDetect'

describe('isColorMatch', () => {
  it('matches exact color', () => {
    expect(isColorMatch({ r: 255, g: 0, b: 0 }, '#FF0000')).toBe(true)
  })

  it('matches color within tolerance (±15%)', () => {
    expect(isColorMatch({ r: 240, g: 15, b: 10 }, '#FF0000', 15)).toBe(true)
  })

  it('does not match color outside tolerance', () => {
    expect(isColorMatch({ r: 100, g: 100, b: 200 }, '#FF0000', 15)).toBe(false)
  })

  it('handles green correctly', () => {
    expect(isColorMatch({ r: 0, g: 255, b: 0 }, '#00FF00')).toBe(true)
  })

  it('handles blue correctly', () => {
    expect(isColorMatch({ r: 0, g: 0, b: 255 }, '#0000FF')).toBe(true)
  })
})

describe('isNaturalColorMatch', () => {
  it('matches realistic indoor red object lighting', () => {
    expect(isNaturalColorMatch({ r: 185, g: 38, b: 42 }, '#FF0000')).toBe(true)
  })

  it('rejects gray/low-saturation background pixels', () => {
    expect(isNaturalColorMatch({ r: 120, g: 118, b: 122 }, '#FF0000')).toBe(false)
  })
})

describe('hexToRGB & rgbToHex & rgbToHsl', () => {
  it('converts hex to RGB', () => {
    expect(hexToRGB('#FF0000')).toEqual({ r: 255, g: 0, b: 0 })
    expect(hexToRGB('#00ff00')).toEqual({ r: 0, g: 255, b: 0 })
    expect(hexToRGB('#0000FF')).toEqual({ r: 0, g: 0, b: 255 })
  })

  it('converts RGB to hex', () => {
    expect(rgbToHex(255, 0, 0)).toBe('#FF0000')
    expect(rgbToHex(0, 255, 0)).toBe('#00FF00')
    expect(rgbToHex(0, 0, 255)).toBe('#0000FF')
  })

  it('converts RGB to HSL accurately', () => {
    expect(rgbToHsl(255, 0, 0)).toEqual({ h: 0, s: 100, l: 50 })
    expect(rgbToHsl(0, 255, 0)).toEqual({ h: 120, s: 100, l: 50 })
    expect(rgbToHsl(0, 0, 255)).toEqual({ h: 240, s: 100, l: 50 })
  })
})
