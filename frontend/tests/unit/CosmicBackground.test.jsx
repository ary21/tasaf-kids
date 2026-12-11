import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import CosmicBackground from '@/components/ui/CosmicBackground'

describe('CosmicBackground', () => {
  it('renders non-blocking light-blue cosmic backdrop with continuously animated planets and stars', () => {
    render(<CosmicBackground variant="day-sky" />)
    const bg = screen.getByTestId('cosmic-background')
    expect(bg).toBeInTheDocument()
    expect(bg.className).toContain('pointer-events-none')
    expect(bg.className).toContain('from-sky-300')

    // Verify animated planets, stars, and comet elements exist
    expect(bg.querySelectorAll('.animate-planet-slow').length).toBeGreaterThanOrEqual(2)
    expect(bg.querySelectorAll('.animate-planet-medium').length).toBe(1)
    expect(bg.querySelectorAll('.animate-star-twinkle').length).toBe(10)
    expect(bg.querySelectorAll('.animate-comet').length).toBe(1)
  })

  it('supports deep-sky variant for AR virtual & permission screens', () => {
    render(<CosmicBackground variant="deep-sky" />)
    const bg = screen.getByTestId('cosmic-background')
    expect(bg.className).toContain('from-sky-500')
  })
})
