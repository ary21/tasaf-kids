import { useState, useEffect, useRef, useCallback } from 'react'

/**
 * Accurate countdown timer hook using setInterval.
 * Supports start, pause, resume, reset, and callbacks for tick and expiry.
 */
export function useTimer(duration, options = {}) {
  const { onExpire, onTick, autoStart = false } = options
  const [remaining, setRemaining] = useState(duration)
  const [isRunning, setIsRunning] = useState(autoStart)

  const intervalRef = useRef(null)
  const onExpireRef = useRef(onExpire)
  const onTickRef = useRef(onTick)
  const expiredCalledRef = useRef(false)

  useEffect(() => {
    onExpireRef.current = onExpire
    onTickRef.current = onTick
  }, [onExpire, onTick])

  const clearTimer = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }
  }, [])

  useEffect(() => {
    setRemaining(duration)
    expiredCalledRef.current = false
  }, [duration])

  useEffect(() => {
    if (!isRunning) {
      clearTimer()
      return undefined
    }

    intervalRef.current = setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          clearTimer()
          setIsRunning(false)
          if (!expiredCalledRef.current) {
            expiredCalledRef.current = true
            onExpireRef.current?.()
          }
          return 0
        }
        const next = prev - 1
        onTickRef.current?.(next)
        return next
      })
    }, 1000)

    return clearTimer
  }, [isRunning, clearTimer])

  const start = useCallback(() => {
    expiredCalledRef.current = false
    setIsRunning(true)
  }, [])

  const pause = useCallback(() => {
    setIsRunning(false)
  }, [])

  const resume = useCallback(() => {
    setRemaining((curr) => {
      if (curr > 0) {
        setIsRunning(true)
      }
      return curr
    })
  }, [])

  const reset = useCallback(
    (newDuration = duration) => {
      clearTimer()
      expiredCalledRef.current = false
      setIsRunning(false)
      setRemaining(newDuration)
    },
    [duration, clearTimer]
  )

  return {
    remaining,
    isRunning,
    start,
    pause,
    resume,
    reset,
  }
}

export default useTimer
