// Placeholder for README assets

This folder contains placeholder icons and assets for the PWA.

## Required Icon Files

- `icon-192.png` - 192x192 px app icon
- `icon-512.png` - 512x512 px app icon
- `icon-192-maskable.png` - 192x192 px icon for adaptive icons
- `icon-512-maskable.png` - 512x512 px icon for adaptive icons
- `apple-touch-icon.png` - 180x180 px for iOS home screen
- `favicon.svg` - SVG favicon

## How to Generate Icons

1. Create a base icon (192x192 minimum)
2. Use a tool like ImageMagick or online services to generate sizes:
   ```bash
   convert icon.png -resize 512x512 icon-512.png
   convert icon.png -resize 192x192 icon-192.png
   ```

## Screenshots

- `screenshot-1.png` - 540x720 px
- `screenshot-2.png` - 540x720 px

For screenshots, use device frame images showing gameplay.
