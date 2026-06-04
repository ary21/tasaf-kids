import { useRef, useEffect, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import { useGameStore } from '@/store/gameStore'
import { calculateStars } from '@/utils/scoring'

function ARObject({ objectType, position, onTap }) {
  const mesh = useRef()

  useFrame(() => {
    if (mesh.current) {
      mesh.current.rotation.y += 0.02
      mesh.current.position.y += Math.sin(Date.now() * 0.003) * 0.002
    }
  })

  const handleClick = () => {
    onTap()
  }

  return (
    <mesh ref={mesh} position={position} onClick={handleClick}>
      <boxGeometry args={[0.5, 0.5, 0.5]} />
      <meshStandardMaterial 
        color={objectType === 'star' ? '#FFD700' : objectType === 'cloud' ? '#FFFFFF' : '#FF6B6B'}
      />
    </mesh>
  )
}

export default function ARCanvas({ mission, onComplete }) {
  const containerRef = useRef()
  const videoRef = useRef()
  const canvasRef = useRef()
  const [cameraStarted, setCameraStarted] = useState(false)
  const [permissionDenied, setPermissionDenied] = useState(false)
  const gameStore = useGameStore()
  const [timeRemaining, setTimeRemaining] = useState(mission.timeLimit)

  useEffect(() => {
    // Start camera
    const startCamera = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment' },
          audio: false,
        })
        if (videoRef.current) {
          videoRef.current.srcObject = stream
          setCameraStarted(true)
        }
      } catch (err) {
        console.error('Camera error:', err)
        setPermissionDenied(true)
      }
    }

    startCamera()

    return () => {
      if (videoRef.current?.srcObject) {
        videoRef.current.srcObject.getTracks().forEach(track => track.stop())
      }
    }
  }, [])

  // Timer
  useEffect(() => {
    const interval = setInterval(() => {
      setTimeRemaining(prev => {
        if (prev <= 1) {
          clearInterval(interval)
          handleTimeUp()
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(interval)
  }, [])

  const handleTimeUp = () => {
    const stars = calculateStars(0, mission.timeLimit)
    const xpReward = stars === 3 ? 200 : stars === 2 ? 150 : 100
    const { completeMission } = useGameStore.getState()
    completeMission(mission.id, 0, mission.timeLimit)
    onComplete(stars, xpReward)
  }

  const handleObjectTap = () => {
    gameStore.catchObject()
    if (gameStore.objectsCaught >= mission.targetCount) {
      const stars = calculateStars(timeRemaining, mission.timeLimit)
      const xpReward = stars === 3 ? 200 : stars === 2 ? 150 : 100
      gameStore.completeMission(mission.id, timeRemaining, mission.timeLimit)
      onComplete(stars, xpReward)
    }
  }

  if (permissionDenied) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-gray-900 text-white">
        <p className="text-xl font-bold mb-4">📹 Camera Tidak Tersedia</p>
        <p className="text-sm text-gray-400 mb-6">Berikan izin kamera untuk bermain</p>
        <button className="bg-indigo-600 px-6 py-2 rounded-lg">Coba Lagi</button>
      </div>
    )
  }

  return (
    <div ref={containerRef} className="w-full h-full bg-black relative overflow-hidden">
      {/* Video stream */}
      <video
        ref={videoRef}
        autoPlay
        playsInline
        className="absolute inset-0 w-full h-full object-cover"
        style={{ transform: 'scaleX(-1)' }}
      />

      {/* Overlay canvas for AR objects */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full"
      />

      {/* AR Object Layer */}
      {cameraStarted && (
        <Canvas className="absolute inset-0" camera={{ position: [0, 0, 5], fov: 75 }}>
          <ambientLight intensity={0.5} />
          <pointLight position={[10, 10, 10]} />
          
          {/* Spawn multiple objects */}
          {[1, 2, 3].map((_, i) => (
            <ARObject
              key={i}
              objectType={mission.object || 'star'}
              position={[
                Math.random() * 4 - 2,
                Math.random() * 4 - 2,
                -Math.random() * 3 - 2
              ]}
              onTap={handleObjectTap}
            />
          ))}
        </Canvas>
      )}

      {/* Fallback message if camera not started */}
      {!cameraStarted && !permissionDenied && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/50">
          <div className="text-white text-center">
            <p className="text-xl font-bold mb-2">Inisialisasi Kamera...</p>
            <div className="animate-spin w-8 h-8 border-4 border-white/30 border-t-white rounded-full mx-auto" />
          </div>
        </div>
      )}
    </div>
  )
}
