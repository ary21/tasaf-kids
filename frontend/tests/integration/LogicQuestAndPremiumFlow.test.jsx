import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { describe, it, expect, beforeEach } from 'vitest'
import App from '@/App'
import { useGameStore } from '@/store/gameStore'
import { useAuthStore } from '@/store/authStore'

describe('Logic Quest 3D & Premium Tier Integration Flow', () => {
  beforeEach(() => {
    useGameStore.getState().resetAll()
    useAuthStore.getState().resetAuthForTesting()
  })

  it('player can switch to Logic Quest 3D Duolingo path, follow step-by-step coach, solve Stage 1-1, and unlock Stage 1-2', async () => {
    render(<App />)

    // Navigate to Logic Quest 3D tab
    fireEvent.click(screen.getByTestId('nav-logic-quest'))
    await waitFor(() => {
      expect(screen.getByTestId('logic-skill-path')).toBeInTheDocument()
      expect(screen.getByText(/Langkah Pertama/)).toBeInTheDocument()
    })

    // Stage 1-2 is initially locked, Stage 1-1 is unlocked
    const node1_2 = screen.getByTestId('logic-node-lq_1_2')
    expect(node1_2).toBeDisabled()

    // Open Stage 1-1 — verify full-screen z-40 layout (never covered by z-20 bottom nav)
    fireEvent.click(screen.getByTestId('logic-node-lq_1_1'))
    const stagePlayer = await screen.findByTestId('logic-stage-player')
    expect(stagePlayer.className).toContain('fixed')
    expect(stagePlayer.className).toContain('z-40')

    // Coach banner initially guides Step 1
    expect(screen.getByTestId('logic-coach-banner')).toHaveTextContent(/Langkah 1/i)

    // Open and close "Cara Bermain" visual help modal
    fireEvent.click(screen.getByRole('button', { name: /cara bermain/i }))
    expect(screen.getByTestId('how-to-play-modal')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /mengerti, ayo main/i }))

    // Queue 2 MOVE_FORWARD cards and observe dynamic coach guidance
    const moveCard = screen.getByTestId('cmd-card-MOVE_FORWARD')
    fireEvent.click(moveCard)
    expect(screen.getByTestId('logic-coach-banner')).toHaveTextContent(/Tambah 1 Lagi/i)

    fireEvent.click(moveCard)
    expect(screen.getByTestId('logic-coach-banner')).toHaveTextContent(/Siap Jalan/i)

    fireEvent.click(screen.getByTestId('run-logic-btn'))

    // Wait for step animation to finish and show win celebration
    await waitFor(
      () => {
        expect(screen.getByTestId('logic-win-modal')).toBeInTheDocument()
        expect(screen.getByText(/\+200 XP/)).toBeInTheDocument()
      },
      { timeout: 3500 }
    )

    // Return to Skill Path and verify Stage 1-2 is now unlocked!
    fireEvent.click(screen.getByRole('button', { name: /peta jalur/i }))
    await waitFor(() => {
      expect(screen.getByTestId('logic-node-lq_1_2')).not.toBeDisabled()
    })
  })

  it('tapping a locked Premium World shows PremiumPrompt and demo activation unlocks World 4–6', async () => {
    render(<App />)

    // Tap World 4 (Taman & Alam — Premium)
    fireEvent.click(screen.getByTestId('world-world_4'))
    await waitFor(() => {
      expect(screen.getByTestId('premium-prompt')).toBeInTheDocument()
      expect(screen.getByText(/Rp 14.000/)).toBeInTheDocument()
    })

    // Activate demo premium
    fireEvent.click(
      screen.getByRole('button', { name: /simulasi premium offline/i })
    )

    // Now tapping World 4 enters its mission list!
    await waitFor(() => {
      expect(screen.queryByTestId('premium-prompt')).not.toBeInTheDocument()
    })
    fireEvent.click(screen.getByTestId('world-world_4'))
    await waitFor(() => {
      expect(screen.getByText('Eksplorasi Daun Rimba')).toBeInTheDocument()
    })
  })
})
