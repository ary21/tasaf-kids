import { describe, it, expect } from 'vitest'
import { calculateStars, calculateXP, getTotalXPFromMissions } from '@/utils/scoring'

describe('calculateStars', () => {
  it('returns 3 stars for > 50% remaining', () => {
    expect(calculateStars(91, 180)).toBe(3) // 50.5%
    expect(calculateStars(180, 180)).toBe(3) // 100%
  })

  it('returns 2 stars for 25–50% remaining', () => {
    expect(calculateStars(89, 180)).toBe(2) // 49.4%
    expect(calculateStars(45, 180)).toBe(2) // 25%
  })

  it('returns 1 star for < 25% remaining', () => {
    expect(calculateStars(44, 180)).toBe(1) // 24.4%
    expect(calculateStars(1, 180)).toBe(1) // near 0
  })

  it('returns 1 star when time exactly 0', () => {
    expect(calculateStars(0, 180)).toBe(1)
  })

  it('handles edge case: timeLimit 0', () => {
    expect(calculateStars(0, 0)).toBe(1)
  })
})

describe('calculateXP', () => {
  it('returns 200 for 3 stars', () => {
    expect(calculateXP(3)).toBe(200)
  })
  it('returns 150 for 2 stars', () => {
    expect(calculateXP(2)).toBe(150)
  })
  it('returns 100 for 1 star', () => {
    expect(calculateXP(1)).toBe(100)
  })
  it('returns 0 for invalid star count', () => {
    expect(calculateXP(0)).toBe(0)
  })
})

describe('getTotalXPFromMissions', () => {
  it('calculates total XP from multiple missions', () => {
    const missionStars = {
      m1_1: 3,
      m1_2: 2,
      m1_3: 1,
    }
    expect(getTotalXPFromMissions(missionStars)).toBe(450) // 200 + 150 + 100
  })

  it('returns 0 for empty object', () => {
    expect(getTotalXPFromMissions({})).toBe(0)
  })
})
