import { useRef, useMemo, useState, useEffect } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { DIR_VECTORS } from '@/modules/logic-quest/engine/gridSimulator'
import CosmicBackground from '@/components/ui/CosmicBackground'

const hasWebGLSupport = () => {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return false
  }
  try {
    const canvas = document.createElement('canvas')
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    )
  } catch {
    return false
  }
}

function CameraRig({ camDist }) {
  const { camera } = useThree()
  useEffect(() => {
    camera.position.set(camDist * 0.62, camDist * 0.88, camDist * 0.88)
    camera.lookAt(0, 0, 0)
    camera.updateProjectionMatrix()
  }, [camera, camDist])
  return null
}

function HeroRobot3D({ targetX, targetZ, dir, isJumping, offsetX, offsetZ }) {
  const groupRef = useRef(null)
  const arrowRef = useRef(null)
  const jumpProgressRef = useRef(1)
  const prevTargetRef = useRef({ x: targetX, z: targetZ })

  if (
    prevTargetRef.current.x !== targetX ||
    prevTargetRef.current.z !== targetZ
  ) {
    prevTargetRef.current = { x: targetX, z: targetZ }
    jumpProgressRef.current = 0
  }

  useFrame(({ clock }, delta) => {
    if (!groupRef.current) return
    const wx = targetX - offsetX
    const wz = targetZ - offsetZ

    groupRef.current.position.x +=
      (wx - groupRef.current.position.x) * Math.min(1, delta * 10)
    groupRef.current.position.z +=
      (wz - groupRef.current.position.z) * Math.min(1, delta * 10)

    jumpProgressRef.current = Math.min(1, jumpProgressRef.current + delta * 3.2)
    const arcHeight = isJumping ? 1.15 : 0.32
    const hopY = Math.sin(jumpProgressRef.current * Math.PI) * arcHeight
    groupRef.current.position.y = 0.45 + Math.max(0, hopY)

    const targetAngle = DIR_VECTORS[dir]?.angle ?? Math.PI / 2
    let diff = targetAngle - groupRef.current.rotation.y
    while (diff > Math.PI) diff -= Math.PI * 2
    while (diff < -Math.PI) diff += Math.PI * 2
    groupRef.current.rotation.y += diff * Math.min(1, delta * 12)

    if (arrowRef.current) {
      arrowRef.current.position.z =
        0.58 + Math.sin(clock.getElapsedTime() * 5) * 0.06
    }
  })

  return (
    <group
      ref={groupRef}
      position={[targetX - offsetX, 0.45, targetZ - offsetZ]}
    >
      {/* Body */}
      <mesh position={[0, 0.2, 0]}>
        <boxGeometry args={[0.52, 0.46, 0.44]} />
        <meshStandardMaterial color="#4F46E5" roughness={0.3} />
      </mesh>
      {/* Head */}
      <mesh position={[0, 0.62, 0]}>
        <boxGeometry args={[0.56, 0.42, 0.48]} />
        <meshStandardMaterial color="#EEF2FF" roughness={0.25} />
      </mesh>
      {/* Front Visor */}
      <mesh position={[0, 0.63, 0.25]}>
        <boxGeometry args={[0.42, 0.16, 0.05]} />
        <meshStandardMaterial
          color="#38BDF8"
          emissive="#0284C7"
          emissiveIntensity={0.6}
        />
      </mesh>
      {/* Antenna */}
      <mesh position={[0, 0.92, 0]}>
        <sphereGeometry args={[0.09, 12, 12]} />
        <meshStandardMaterial
          color="#FACC15"
          emissive="#EAB308"
          emissiveIntensity={0.5}
        />
      </mesh>
      {/* Bright Ground Direction Arrow (+Z local = robot forward direction!) */}
      <group ref={arrowRef} position={[0, -0.24, 0.58]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.19, 0.32, 4]} />
          <meshStandardMaterial
            color="#FDE047"
            emissive="#F59E0B"
            emissiveIntensity={0.65}
          />
        </mesh>
      </group>
    </group>
  )
}

function GoalStar3D({ position }) {
  const starRef = useRef(null)
  const ringRef = useRef(null)
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime()
    if (starRef.current) {
      starRef.current.rotation.y = t * 1.8
      starRef.current.position.y = 0.75 + Math.sin(t * 3) * 0.12
    }
    if (ringRef.current) {
      const s = 1 + Math.sin(t * 4) * 0.12
      ringRef.current.scale.set(s, 1, s)
    }
  })

  return (
    <group position={[position[0], 0, position[2]]}>
      {/* Glowing target beacon ring on tile */}
      <mesh ref={ringRef} position={[0, 0.15, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.26, 0.4, 24]} />
        <meshStandardMaterial
          color="#FEF08A"
          emissive="#F59E0B"
          emissiveIntensity={0.7}
          side={2}
        />
      </mesh>
      <mesh ref={starRef} position={[0, 0.75, 0]}>
        <octahedronGeometry args={[0.38, 0]} />
        <meshStandardMaterial
          color="#FACC15"
          emissive="#F59E0B"
          emissiveIntensity={0.5}
          roughness={0.15}
          metalness={0.4}
        />
      </mesh>
    </group>
  )
}

function Coin3D({ position }) {
  const coinRef = useRef(null)
  useFrame(({ clock }) => {
    if (!coinRef.current) return
    coinRef.current.rotation.y = clock.getElapsedTime() * 2.5
  })

  return (
    <mesh ref={coinRef} position={[position[0], 0.58, position[2]]}>
      <cylinderGeometry args={[0.2, 0.2, 0.07, 18]} />
      <meshStandardMaterial
        color="#FBBF24"
        emissive="#D97706"
        emissiveIntensity={0.3}
        metalness={0.5}
      />
    </mesh>
  )
}

function IslandTile3D({ type, x, z, doorOpen, isBridgePreview, isPreviewStep }) {
  if (type === 'W' && !isBridgePreview) {
    return (
      <group position={[x, 0, z]}>
        <mesh position={[0, -0.18, 0]}>
          <boxGeometry args={[0.96, 0.16, 0.96]} />
          <meshStandardMaterial
            color="#0EA5E9"
            transparent
            opacity={0.72}
            roughness={0.15}
          />
        </mesh>
        {isPreviewStep && (
          <mesh position={[0, 0.05, 0]}>
            <sphereGeometry args={[0.14, 12, 12]} />
            <meshStandardMaterial
              color="#FB7185"
              emissive="#E11D48"
              emissiveIntensity={0.6}
            />
          </mesh>
        )}
      </group>
    )
  }

  let topColor = '#34D399' // Grass
  if (type === 'I') topColor = '#67E8F9' // Ice
  if (type === 'S_BLUE') topColor = '#3B82F6' // Blue sensor
  if (type === 'S_YELLOW') topColor = '#FACC15' // Yellow sensor
  if (isBridgePreview) topColor = '#A78BFA'

  return (
    <group position={[x, 0, z]}>
      {/* Dirt Base */}
      <mesh position={[0, -0.16, 0]}>
        <boxGeometry args={[0.94, 0.28, 0.94]} />
        <meshStandardMaterial color="#92400E" roughness={0.7} />
      </mesh>
      {/* Top Surface */}
      <mesh position={[0, 0.05, 0]}>
        <boxGeometry args={[0.95, 0.16, 0.95]} />
        <meshStandardMaterial
          color={topColor}
          transparent={isBridgePreview}
          opacity={isBridgePreview ? 0.55 : 1}
          roughness={type === 'I' ? 0.08 : 0.45}
        />
      </mesh>

      {/* Planned Step Footprint Dot */}
      {isPreviewStep && (
        <mesh position={[0, 0.2, 0]}>
          <sphereGeometry args={[0.14, 14, 14]} />
          <meshStandardMaterial
            color="#FEF08A"
            emissive="#FACC15"
            emissiveIntensity={0.8}
          />
        </mesh>
      )}

      {/* Obstacle Rock + Low-Poly Pine Tree */}
      {type === 'R' && (
        <group position={[0, 0.35, 0]}>
          <mesh position={[0, 0, 0]}>
            <dodecahedronGeometry args={[0.36, 0]} />
            <meshStandardMaterial color="#64748B" roughness={0.8} />
          </mesh>
          <mesh position={[0.12, 0.42, -0.08]}>
            <coneGeometry args={[0.28, 0.55, 7]} />
            <meshStandardMaterial color="#059669" roughness={0.6} />
          </mesh>
        </group>
      )}

      {/* Golden Pressure Button */}
      {type === 'B' && (
        <mesh position={[0, 0.16, 0]}>
          <cylinderGeometry args={[0.28, 0.32, 0.09, 16]} />
          <meshStandardMaterial
            color={doorOpen ? '#10B981' : '#F59E0B'}
            emissive={doorOpen ? '#059669' : '#D97706'}
            emissiveIntensity={0.4}
          />
        </mesh>
      )}

      {/* Crystal Gate Door */}
      {type === 'D' && !doorOpen && (
        <group position={[0, 0.48, 0]}>
          <mesh>
            <boxGeometry args={[0.82, 0.75, 0.22]} />
            <meshStandardMaterial
              color="#A855F7"
              emissive="#7E22CE"
              emissiveIntensity={0.35}
              transparent
              opacity={0.88}
            />
          </mesh>
        </group>
      )}
    </group>
  )
}

const DIR_ARROWS_2D = {
  NORTH: '⬆️',
  EAST: '➡️',
  SOUTH: '⬇️',
  WEST: '⬅️',
}

export default function DioramaStage3D({
  stage,
  currentFrame,
  patternSolved,
  previewCoords = [],
  onBoardTapWithoutDrag,
}) {
  const webglAvailable = useMemo(() => hasWebGLSupport(), [])
  const [yawAngle, setYawAngle] = useState(0)
  const dragStartRef = useRef(null)

  const rows = stage.grid.length
  const cols = stage.grid[0]?.length || 5
  const offsetX = (cols - 1) / 2
  const offsetZ = (rows - 1) / 2

  const heroX = currentFrame?.x ?? stage.start.x
  const heroZ = currentFrame?.z ?? stage.start.z
  const heroDir = currentFrame?.dir ?? stage.start.dir
  const doorOpen = Boolean(currentFrame?.doorOpen)
  const crates = currentFrame?.crates ?? stage.crates ?? []

  useEffect(() => {
    setYawAngle(0)
  }, [stage.id])

  const previewSet = useMemo(() => {
    const s = new Set()
    for (const pt of previewCoords) {
      s.add(`${pt.x}_${pt.z}`)
    }
    return s
  }, [previewCoords])

  const handlePointerDown = (e) => {
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      startYaw: yawAngle,
      moved: false,
    }
  }

  const handlePointerMove = (e) => {
    if (!dragStartRef.current) return
    const deltaX = e.clientX - dragStartRef.current.x
    const deltaY = e.clientY - dragStartRef.current.y
    if (Math.hypot(deltaX, deltaY) > 6) {
      dragStartRef.current.moved = true
    }
    const clamped = Math.max(
      -0.75,
      Math.min(0.75, dragStartRef.current.startYaw + deltaX * 0.006)
    )
    setYawAngle(clamped)
  }

  const handlePointerUp = () => {
    if (dragStartRef.current && !dragStartRef.current.moved) {
      onBoardTapWithoutDrag?.()
    }
    dragStartRef.current = null
  }

  const bridgePos = stage.patternQuestion?.bridgeTile

  if (!webglAvailable) {
    return (
      <div
        data-testid="diorama-fallback-grid"
        onClick={() => onBoardTapWithoutDrag?.()}
        className="w-full h-full flex flex-col items-center justify-center bg-sky-500 p-3 rounded-2xl relative overflow-hidden"
      >
        <CosmicBackground variant="day-sky" />
        <div
          className="grid gap-1.5 relative z-10"
          style={{
            gridTemplateColumns: `repeat(${cols}, minmax(36px, 46px))`,
          }}
        >
          {stage.grid.map((row, z) =>
            row.map((rawTile, x) => {
              const isBridge =
                bridgePos && bridgePos.x === x && bridgePos.z === z
              const tile = isBridge && patternSolved ? 'G' : rawTile
              const isHero = heroX === x && heroZ === z
              const isGoal = stage.goal.x === x && stage.goal.z === z
              const hasCrate = crates.some((c) => c.x === x && c.z === z)
              const hasCoin = (stage.coins || []).some(
                (c) => c.x === x && c.z === z
              )
              const isPreview = previewSet.has(`${x}_${z}`)

              let bg = 'bg-sky-800/50'
              if (tile === 'G') bg = 'bg-emerald-500'
              if (tile === 'R') bg = 'bg-slate-600'
              if (tile === 'I') bg = 'bg-cyan-300'
              if (tile === 'B') bg = 'bg-amber-400'
              if (tile === 'D') bg = doorOpen ? 'bg-emerald-400' : 'bg-purple-600'
              if (tile === 'S_BLUE') bg = 'bg-blue-500'
              if (tile === 'S_YELLOW') bg = 'bg-yellow-400'

              return (
                <div
                  key={`${x}_${z}`}
                  className={`aspect-square rounded-lg flex items-center justify-center text-base font-bold shadow ${bg} ${
                    isPreview && !isHero ? 'ring-2 ring-yellow-300' : ''
                  }`}
                >
                  {isHero
                    ? `🤖${DIR_ARROWS_2D[heroDir] || ''}`
                    : isGoal
                    ? '⭐'
                    : hasCrate
                    ? '📦'
                    : tile === 'R'
                    ? '🪨'
                    : tile === 'D' && !doorOpen
                    ? '⛩️'
                    : hasCoin
                    ? '🪙'
                    : isPreview
                    ? '•'
                    : ''}
                </div>
              )
            })
          )}
        </div>
      </div>
    )
  }

  const camDist = Math.max(cols, rows) * 0.92 + 2.5

  return (
    <div
      data-testid="diorama-3d-canvas"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={() => {
        dragStartRef.current = null
      }}
      className="w-full h-full relative rounded-2xl overflow-hidden bg-sky-400 cursor-grab active:cursor-grabbing touch-none border border-sky-200/40 shadow-inner"
    >
      {/* Animated Planets & Stars floating behind the 3D Island */}
      <CosmicBackground variant="day-sky" />

      <Canvas
        gl={{ alpha: true }}
        style={{ position: 'absolute', inset: 0, zIndex: 10 }}
        camera={{
          position: [camDist * 0.62, camDist * 0.88, camDist * 0.88],
          fov: 42,
        }}
      >
        <CameraRig camDist={camDist} />
        <ambientLight intensity={0.9} />
        <directionalLight position={[6, 10, 6]} intensity={1.15} />
        <directionalLight position={[-4, 5, -4]} intensity={0.35} />

        <group rotation={[0, yawAngle, 0]}>
          {/* Tiles */}
          {stage.grid.map((row, z) =>
            row.map((rawTile, x) => {
              const isBridge =
                bridgePos && bridgePos.x === x && bridgePos.z === z
              const tile = isBridge && patternSolved ? 'G' : rawTile
              const isHero = heroX === x && heroZ === z
              return (
                <IslandTile3D
                  key={`${x}_${z}`}
                  type={tile}
                  x={x - offsetX}
                  z={z - offsetZ}
                  doorOpen={doorOpen}
                  isBridgePreview={Boolean(isBridge && !patternSolved)}
                  isPreviewStep={!isHero && previewSet.has(`${x}_${z}`)}
                />
              )
            })
          )}

          {/* Crates */}
          {crates.map((crate) => (
            <mesh
              key={crate.id}
              position={[crate.x - offsetX, 0.36, crate.z - offsetZ]}
            >
              <boxGeometry args={[0.58, 0.52, 0.58]} />
              <meshStandardMaterial color="#D97706" roughness={0.6} />
            </mesh>
          ))}

          {/* Collectible Coins */}
          {(stage.coins || []).map((coin, idx) => {
            if (
              (heroX === coin.x && heroZ === coin.z) ||
              (currentFrame?.collectedCount || 0) > idx
            ) {
              return null
            }
            return (
              <Coin3D
                key={`coin_${idx}`}
                position={[coin.x - offsetX, 0, coin.z - offsetZ]}
              />
            )
          })}

          {/* Goal Star */}
          <GoalStar3D
            position={[stage.goal.x - offsetX, 0, stage.goal.z - offsetZ]}
          />

          {/* Hero Robot */}
          <HeroRobot3D
            targetX={heroX}
            targetZ={heroZ}
            dir={heroDir}
            isJumping={Boolean(currentFrame?.jump)}
            offsetX={offsetX}
            offsetZ={offsetZ}
          />
        </group>
      </Canvas>

      {/* Clear 3D Legend Pill */}
      <div className="absolute bottom-2 left-2.5 z-20 bg-sky-950/75 border border-sky-300/30 backdrop-blur px-2.5 py-1 rounded-full text-[10px] text-white font-semibold pointer-events-none flex items-center gap-2">
        <span>🤖 Robot (Panah Kuning = Arah Maju)</span>
        <span>•</span>
        <span>⭐ Tujuan</span>
      </div>

      <div className="absolute bottom-2 right-2.5 z-20 bg-sky-950/75 border border-sky-300/30 backdrop-blur px-2.5 py-1 rounded-full text-[10px] text-white font-semibold pointer-events-none hidden sm:block">
        🔄 Geser layar untuk putar 3D
      </div>
    </div>
  )
}
