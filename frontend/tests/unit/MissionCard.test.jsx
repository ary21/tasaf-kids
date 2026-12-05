import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import MissionCard from '@/components/game/MissionCard'

const mockMission = {
  id: 'm1_1',
  title: 'Cari 3 Warna Merah',
  description: 'Temukan 3 objek berwarna merah di sekitarmu',
  type: 'color_hunt',
  targetCount: 3,
  timeLimit: 180,
  difficulty: 'easy',
  rewardXP: 100,
}

describe('MissionCard', () => {
  it('renders mission title and description', () => {
    render(<MissionCard mission={mockMission} onStart={vi.fn()} />)
    expect(screen.getByText('Cari 3 Warna Merah')).toBeInTheDocument()
    expect(
      screen.getByText('Temukan 3 objek berwarna merah di sekitarmu')
    ).toBeInTheDocument()
  })

  it('shows time limit and XP reward', () => {
    render(<MissionCard mission={mockMission} onStart={vi.fn()} />)
    expect(screen.getByText(/180s/)).toBeInTheDocument()
    expect(screen.getByText(/\+100 XP/)).toBeInTheDocument()
  })

  it('calls onStart with mission id when clicked', () => {
    const onStart = vi.fn()
    render(<MissionCard mission={mockMission} onStart={onStart} />)
    fireEvent.click(screen.getByRole('button', { name: /mulai/i }))
    expect(onStart).toHaveBeenCalledWith('m1_1')
  })

  it('renders star rating when mission is completed', () => {
    render(<MissionCard mission={mockMission} onStart={vi.fn()} stars={3} />)
    expect(screen.getAllByTestId('star-filled')).toHaveLength(3)
  })
})
