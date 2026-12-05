import { render, screen, fireEvent, waitFor, act } from '@testing-library/react'
import { describe, it, expect, beforeEach } from 'vitest'
import App from '@/App'
import { useGameStore } from '@/store/gameStore'

describe('Complete Mission & Navigation Integration Flow', () => {
  beforeEach(() => {
    useGameStore.getState().resetAll()
  })

  it('visitor can browse worlds, play a color_hunt mission in virtual mode, and earn rewards', async () => {
    render(<App />)

    // Home screen renders without login gate
    expect(screen.getByText('Tasaf Kids')).toBeInTheDocument()
    expect(screen.getByText('Rumah & Sekitar')).toBeInTheDocument()

    // Select World 1
    fireEvent.click(screen.getByTestId('world-world_1'))

    // Mission list displays
    await waitFor(() => {
      expect(screen.getByText('Cari 3 Warna Merah')).toBeInTheDocument()
    })

    // Start first mission (m1_1: color_hunt, targetCount: 3)
    const startButtons = screen.getAllByRole('button', { name: /mulai misi/i })
    fireEvent.click(startButtons[0])

    // Friendly camera permission prompt & HUD appear
    await waitFor(() => {
      expect(screen.getByTestId('game-hud')).toBeInTheDocument()
      expect(screen.getByTestId('camera-permission-prompt')).toBeInTheDocument()
    })

    // Switch to Virtual Mode (no camera required)
    fireEvent.click(screen.getByRole('button', { name: /mode virtual/i }))

    await waitFor(() => {
      expect(screen.getByTestId('virtual-color-hunt')).toBeInTheDocument()
    })

    // Tap 3 matching red items in virtual color hunt
    for (let i = 0; i < 3; i++) {
      const targets = screen.getAllByTestId('color-target-item')
      fireEvent.click(targets[0])
    }

    // Reward screen appears with 3 stars and +200 XP
    await waitFor(() => {
      expect(screen.getByTestId('reward-screen')).toBeInTheDocument()
      expect(screen.getByText(/misi selesai/i)).toBeInTheDocument()
    })
    expect(screen.getAllByTestId('star')).toHaveLength(3)

    // Return to Home menu and verify XP updated
    fireEvent.click(screen.getByRole('button', { name: /ke menu/i }))
    await waitFor(() => {
      expect(screen.getByTestId('home-screen')).toBeInTheDocument()
      expect(screen.getByText(/200 XP/)).toBeInTheDocument()
    })

    // Navigate to Leaderboard tab
    fireEvent.click(screen.getByRole('button', { name: /peringkat/i }))
    await waitFor(() => {
      expect(screen.getByTestId('local-leaderboard')).toBeInTheDocument()
      expect(screen.getByText('Petualang Cilik')).toBeInTheDocument()
    })
  })

  it('shows friendly GameOver screen when time expires before reaching target', async () => {
    render(<App />)

    fireEvent.click(screen.getByTestId('world-world_1'))
    const startButtons = await screen.findAllByRole('button', { name: /mulai misi/i })
    fireEvent.click(startButtons[1]) // m1_2: Tangkap Awan 3D

    // Trigger mission failure (time expired)
    act(() => {
      useGameStore.getState().catchObject()
      useGameStore.getState().failMission('m1_2', 5)
    })

    await waitFor(() => {
      expect(screen.getByTestId('gameover-screen')).toBeInTheDocument()
      expect(screen.getByText(/waktu habis/i)).toBeInTheDocument()
      expect(screen.getByText(/1 dari 5/)).toBeInTheDocument()
    })
  })
})
