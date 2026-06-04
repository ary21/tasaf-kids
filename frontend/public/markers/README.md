// Placeholder for AR markers

This folder contains AR marker images used for AR.js marker-based tracking.

## Default Marker

- `hiro.png` - Standard Hiro marker (included in AR.js)

## Custom Markers

For Phase 2+, add custom image markers:

1. Generate markers using AR.js marker generator:
   https://jeromeetienne.github.io/AR.js/three.js/examples/marker-training/examples/generator.html

2. Place marker image here

3. Reference in code:
   ```javascript
   <ARMarker patternUrl={require('/markers/custom-marker.patt')} />
   ```

## How to Use

- Print the Hiro marker at 200x200mm
- Point camera at marker to trigger AR content
- Or use image tracking in Phase 2+
