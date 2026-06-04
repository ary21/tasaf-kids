# Tasaf Kids — Installation & Setup Guide

## Prerequisites
- Node.js 18+ or Bun
- npm or yarn

## Quick Start

### 1. Install Dependencies
```bash
npm install
# or
bun install
```

### 2. Development Mode
```bash
npm run dev
# or
bun run dev
```
Opens at `http://localhost:5173`

### 3. Build for Production
```bash
npm run build
# or
bun run build
```

### 4. Run Tests
```bash
npm test
# or
bun run test
```

## Project Structure

```
tasaf-kids/
├── public/                  # Static assets
│   ├── icons/              # PWA icons
│   ├── models3d/           # 3D models (.glb)
│   ├── audio/              # Sound effects
│   └── markers/            # AR markers
├── src/
│   ├── components/         # React components
│   │   ├── ar/            # AR engine components
│   │   ├── game/          # Game UI components
│   │   ├── ui/            # Generic UI components
│   │   └── layout/        # Layout components
│   ├── hooks/             # Custom React hooks
│   ├── store/             # Zustand state management
│   ├── services/          # API services (Phase 2+)
│   ├── utils/             # Utility functions
│   ├── pages/             # Page components
│   ├── data/              # Static data (levels.json)
│   ├── App.jsx            # Root app component
│   ├── main.jsx           # Entry point
│   └── index.css          # Global styles
├── tests/                 # Test files
│   ├── unit/             # Unit tests
│   └── integration/      # Integration tests
├── docs/                 # Documentation
├── package.json
├── vite.config.js
├── vitest.config.js
└── tailwind.config.js
```

## Key Technologies

- **React 18** — UI framework
- **Vite 5** — Fast build tool
- **Zustand** — State management
- **Dexie.js** — IndexedDB wrapper
- **Three.js + AR.js** — AR engine
- **Tailwind CSS** — Styling
- **Vitest** — Testing framework

## Environment Variables

Create a `.env` file based on `.env.example`:

```env
VITE_API_BASE_URL=http://localhost:3000/api
VITE_AR_MARKER_URL=/markers/hiro.png
VITE_ENABLE_OFFLINE_MODE=true
```

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build |
| `npm test` | Run all tests |
| `npm run test:ui` | Open test UI |
| `npm run test:coverage` | Generate coverage report |
| `npm run lint` | Run ESLint |

## PWA Installation

The app is PWA-ready:
- Works offline after first load
- Installable on home screen
- Supports Android and iOS
- Uses Service Worker for caching

## Testing

```bash
# Run all tests
npm test

# Watch mode
npm test -- --watch

# Coverage report
npm run test:coverage

# Open test UI
npm run test:ui
```

## Browser Support

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Mobile browsers (iOS Safari 14+, Chrome Android)

## Troubleshooting

### Camera Permission Denied
- Check browser permissions for camera
- Restart the application
- Try in incognito/private mode

### Offline Mode Not Working
- Ensure Service Worker is registered (check browser DevTools)
- Try hard refresh (Cmd+Shift+R / Ctrl+Shift+R)

### Build Fails
- Clear `node_modules` and `.cache`
- Re-run `npm install`
- Check Node.js version (18+)

## Development Tips

1. **AR Testing**: Use browser DevTools to emulate device camera
2. **Performance**: Monitor with Chrome DevTools Performance tab
3. **State Management**: Use React DevTools for Zustand inspection
4. **Local Storage**: Check IndexedDB in DevTools Application tab

## Next Steps

- [ ] Add more 3D models to `public/models3d/`
- [ ] Implement sound effects via `src/utils/audio.js`
- [ ] Create color hunt detector algorithm
- [ ] Add more mission types
- [ ] Implement backend (Stage 2)

---

For more info, see `/docs` folder.
