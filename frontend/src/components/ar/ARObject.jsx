import { useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'

function CloudGeometry() {
  return (
    <group>
      <mesh position={[0, 0, 0]}>
        <sphereGeometry args={[0.42, 20, 20]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.3} />
      </mesh>
      <mesh position={[-0.35, -0.08, 0]}>
        <sphereGeometry args={[0.3, 16, 16]} />
        <meshStandardMaterial color="#F0F9FF" roughness={0.3} />
      </mesh>
      <mesh position={[0.35, -0.08, 0]}>
        <sphereGeometry args={[0.32, 16, 16]} />
        <meshStandardMaterial color="#E0F2FE" roughness={0.3} />
      </mesh>
    </group>
  )
}

export default function ARObject({ objectType = 'star', position, phaseOffset = 0, onTap }) {
  const groupRef = useRef(null)
  const [popping, setPopping] = useState(false)

  useFrame(({ clock }) => {
    if (!groupRef.current) return
    const t = clock.getElapsedTime() + phaseOffset
    groupRef.current.rotation.y += 0.025
    groupRef.current.rotation.x = Math.sin(t * 1.5) * 0.15
    groupRef.current.position.y = position[1] + Math.sin(t * 2.2) * 0.22

    if (popping) {
      groupRef.current.scale.lerp({ x: 1.5, y: 1.5, z: 1.5 }, 0.35)
    } else {
      groupRef.current.scale.lerp({ x: 1, y: 1, z: 1 }, 0.2)
    }
  })

  const handlePointerDown = (e) => {
    e.stopPropagation()
    if (popping) return
    setPopping(true)
    setTimeout(() => {
      setPopping(false)
      onTap?.()
    }, 140)
  }

  const renderShape = () => {
    switch (objectType) {
      case 'cloud':
        return <CloudGeometry />
      case 'ball':
        return (
          <mesh>
            <sphereGeometry args={[0.42, 24, 24]} />
            <meshStandardMaterial color="#FB7185" roughness={0.25} metalness={0.1} />
          </mesh>
        )
      case 'treasure':
        return (
          <mesh>
            <boxGeometry args={[0.62, 0.48, 0.48]} />
            <meshStandardMaterial color="#F59E0B" roughness={0.25} metalness={0.5} />
          </mesh>
        )
      case 'crystal':
        return (
          <mesh>
            <octahedronGeometry args={[0.48, 0]} />
            <meshStandardMaterial
              color="#A855F7"
              emissive="#7E22CE"
              emissiveIntensity={0.35}
              roughness={0.15}
              metalness={0.4}
            />
          </mesh>
        )
      case 'star':
      default:
        return (
          <mesh>
            <dodecahedronGeometry args={[0.45, 0]} />
            <meshStandardMaterial
              color="#FACC15"
              emissive="#EAB308"
              emissiveIntensity={0.3}
              roughness={0.2}
              metalness={0.35}
            />
          </mesh>
        )
    }
  }

  return (
    <group
      ref={groupRef}
      position={position}
      onPointerDown={handlePointerDown}
      onClick={handlePointerDown}
    >
      {renderShape()}
    </group>
  )
}
