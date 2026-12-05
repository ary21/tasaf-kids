import { useState, useEffect, useRef, useCallback } from 'react'

/**
 * Manages camera stream lifecycle, WebXR capability check, friendly permission
 * flow (US-025), and seamless fallback to Virtual Mode when camera is unavailable.
 */
export function useARDetection({ autoStart = false, initialVirtual = false } = {}) {
  const videoRef = useRef(null)
  const streamRef = useRef(null)
  const [arSupported, setARSupported] = useState(false)
  const [mode, setMode] = useState(initialVirtual ? 'virtual' : 'prompt')
  // mode: 'prompt' | 'requesting' | 'camera' | 'denied' | 'virtual'
  const [errorMessage, setErrorMessage] = useState(null)

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop())
      streamRef.current = null
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null
    }
  }, [])

  const requestCamera = useCallback(async () => {
    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices ||
      typeof navigator.mediaDevices.getUserMedia !== 'function'
    ) {
      setErrorMessage('Perangkat atau browser ini tidak memiliki akses kamera.')
      setMode('denied')
      return false
    }

    setMode('requesting')
    setErrorMessage(null)

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
        audio: false,
      })
      streamRef.current = stream
      if (videoRef.current) {
        videoRef.current.srcObject = stream
      }
      setMode('camera')
      return true
    } catch (err) {
      setErrorMessage(
        err?.name === 'NotAllowedError'
          ? 'Izin kamera belum diaktifkan di pengaturan browser.'
          : 'Kamera tidak dapat dibuka pada perangkat ini.'
      )
      setMode('denied')
      return false
    }
  }, [])

  const enableVirtualMode = useCallback(() => {
    stopCamera()
    setErrorMessage(null)
    setMode('virtual')
  }, [stopCamera])

  // Attach stream whenever video element mounts while in camera mode
  useEffect(() => {
    if (mode === 'camera' && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current
    }
  }, [mode])

  useEffect(() => {
    if (typeof navigator !== 'undefined' && navigator.xr?.isSessionSupported) {
      navigator.xr
        .isSessionSupported('immersive-ar')
        .then((supported) => setARSupported(Boolean(supported)))
        .catch(() => setARSupported(false))
    }

    if (initialVirtual) {
      setMode('virtual')
    } else if (autoStart) {
      requestCamera()
    }

    return () => {
      stopCamera()
    }
  }, [autoStart, initialVirtual, requestCamera, stopCamera])

  return {
    videoRef,
    arSupported,
    mode,
    errorMessage,
    requestCamera,
    enableVirtualMode,
    stopCamera,
  }
}

export default useARDetection
