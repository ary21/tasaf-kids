import { describe, it, expect } from 'vitest'
import { isColorMatch, hexToRGB, rgbToHex } from '@/utils/colorDetect'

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

describe('hexToRGB', () => {
  it('converts hex to RGB', () => {
    expect(hexToRGB('#FF0000')).toEqual({ r: 255, g: 0, b: 0 })
    expect(hexToRGB('#00FF00')).toEqual({ r: 0, g: 255, b: 0 })
    expect(hexToRGB('#0000FF')).toEqual({ r: 0, g: 0, b: 255 })
  })

  it('handles lowercase hex', () => {
    expect(hexToRGB('#ff0000')).toEqual({ r: 255, g: 0, b: 0 })
  })
})

describe('rgbToHex', () => {
  it('converts RGB to hex', () => {
    expect(rgbToHex(255, 0, 0)).toBe('#FF0000')
    expect(rgbToHex(0, 255, 0)).toBe('#00FF00')
    expect(rgbToHex(0, 0, 255)).toBe('#0000FF')
  })
})
