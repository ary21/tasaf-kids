// Placeholder for 3D models

This folder should contain 3D model files in .glb (GLTF binary) format.

## Required Models for MVP

- `cloud.glb` - Cloud model for AR spawn missions
- `ball.glb` - Ball model for catching missions
- `star.glb` - Star model for collection missions
- `treasure.glb` - Treasure chest model

## How to Create Models

1. Use Blender or other 3D tools
2. Export as .glb format (GLTF binary)
3. Optimize model size (target: < 1MB per model)
4. Ensure model is centered at origin
5. Scale appropriately for AR view

## Free Resources

- Sketchfab (https://sketchfab.com) - Free 3D models
- Poly Haven (https://polyhaven.com) - CC0 3D assets
- CGTrader (https://www.cgtrader.com) - Commercial models

## Usage in Code

```javascript
import { useGLTF } from '@react-three/drei'

const { scene } = useGLTF('/models3d/cloud.glb')
```
