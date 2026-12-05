import { renderHook, act } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import useTimer from '@/hooks/useTimer'

describe('useTimer', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('starts with given duration', () => {
    const { result } = renderHook(() => useTimer(180))
    expect(result.current.remaining).toBe(180)
  })

  it('decrements every second when started', () => {
    const { result } = renderHook(() => useTimer(180))
    act(() => result.current.start())
    act(() => vi.advanceTimersByTime(5000))
    expect(result.current.remaining).toBe(175)
  })

  it('reaches 0 and calls onExpire once', () => {
    const onExpire = vi.fn()
    const { result } = renderHook(() => useTimer(3, { onExpire }))
    act(() => result.current.start())
    act(() => vi.advanceTimersByTime(4000))
    expect(result.current.remaining).toBe(0)
    expect(onExpire).toHaveBeenCalledTimes(1)
  })

  it('can be paused and resumed', () => {
    const { result } = renderHook(() => useTimer(180))
    act(() => result.current.start())
    act(() => vi.advanceTimersByTime(3000))
    act(() => result.current.pause())
    const pausedAt = result.current.remaining
    act(() => vi.advanceTimersByTime(5000))
    expect(result.current.remaining).toBe(pausedAt)
    act(() => result.current.resume())
    act(() => vi.advanceTimersByTime(1000))
    expect(result.current.remaining).toBe(pausedAt - 1)
  })
})
