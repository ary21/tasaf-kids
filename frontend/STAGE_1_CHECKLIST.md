# Stage 1 Implementation Checklist

> Complete implementation scaffolding for MVP launch. Check off items as they're finished.

## Project Setup ✅
- [x] package.json with all dependencies
- [x] Vite configuration with PWA plugin
- [x] Tailwind CSS and PostCSS setup
- [x] TypeScript configuration (stub)
- [x] ESLint configuration
- [x] .gitignore and environment files
- [x] Folder structure created

## Core Infrastructure ✅
- [x] React 18 + Vite setup
- [x] Zustand state management with gameStore
- [x] Dexie.js IndexedDB wrapper
- [x] Global CSS with Tailwind
- [x] Service Worker placeholder for PWA

## Game State & Logic ✅
- [x] gameStore with mission/world state
- [x] Scoring utilities (stars, XP calculation)
- [x] Color detection utility
- [x] Level data structure (3 worlds, 9 missions)
- [x] Audio manager utility
- [x] Constants for game configuration

## UI Components ✅
- [x] Home page with world map
- [x] LevelSelect component for mission selection
- [x] MissionCard component with stars
- [x] WorldMap component with progress
- [x] MissionHUD with timer and score
- [x] RewardScreen for mission completion
- [x] LoadingScreen component
- [x] ErrorBoundary component

## AR & Gameplay Components ✅
- [x] ARCanvas with Three.js (`@react-three/fiber`) + WebGL/2D fallback
- [x] 3D object geometries (`ARObject.jsx`: cloud, star, ball, treasure, crystal)
- [x] Color Hunt camera scanner & Virtual Mode grid (`ColorHuntView.jsx`)
- [x] Friendly camera permission screen & Virtual Mode fallback (`useARDetection.js`)

## Hooks & Persistence ✅
- [x] useGameState custom hook
- [x] useLevelData hook with IndexedDB offline caching
- [x] useTimer countdown hook with pause/resume/tick
- [x] db.js (Dexie v2) for mission progress, settings, & local leaderboard

## Testing ✅
- [x] Vitest configuration
- [x] Unit tests for gameStore
- [x] Unit tests for scoring
- [x] Unit tests for colorDetect

## PWA Setup ✅
- [x] manifest.json for app metadata
- [x] Icon placeholders and guidelines
- [x] Service worker configuration
- [x] vite-plugin-pwa integration

## Documentation ✅
- [x] README with setup instructions
- [x] CONTRIBUTING.md template
- [x] API documentation stubs
- [x] Asset folder READMEs

---

## Next Actions for Week 1

### Priority 1 — Get Running
- [x] Run `npm install` to install all dependencies
- [x] Run `npm run dev` to start dev server
- [x] Test app loads in browser at localhost:5173
- [x] Verify no console errors on first load

### Priority 2 — Test Core Flow
- [x] Click through world selection
- [x] Click "Mulai" on a mission
- [x] Verify camera permission request appears
- [x] Verify timer and HUD render in game view
- [x] Verify reward screen after mission

### Priority 3 — Gameplay Implementation
- [x] Add 3D AR object interaction + 2D/Virtual fallback
- [x] Implement Color Hunt camera & virtual scanning
- [x] Implement object catch counter & auto-unlock worlds
- [x] Implement timer countdown & Game Over screen
- [x] Test mission completion flow

### Priority 4 — Local Storage
- [x] Connect IndexedDB for progress save & hydration
- [x] Local leaderboard (`ScoreBoard.jsx`) & profile settings
- [x] Test scores & best stars saved per mission

### Priority 5 — Polish & Testing
- [x] Add 3D geometries (cloud, star, ball, treasure, crystal)
- [x] Add Web Audio synthesized sound effects + mute toggle
- [x] Run test suite: `npm test` (44/44 passing)
- [x] Check linter & production PWA build (`npm run lint && npm run build`)
- [ ] Test on physical mobile devices & deploy to Vercel

---

## Known Limitations (Phase 1 Scope)

- ❌ Physical printed AR marker tracking (reserved for future `boss_hunt` missions)
- ❌ Multiplayer features (Phase 4)
- ❌ Backend cloud sync & authentication (Stage 2)
- ❌ Premium tier enforcement & Midtrans payment (Stage 3)
- ❌ Custom `.glb` 3D character assets & `.mp3` BGM tracks (currently using fast procedural 3D meshes & Web Audio synth SFX)

## Phase 2 Transitions

- [ ] Choose backend hosting strategy (see `../docs/07_BACKEND_OPTIONS_AND_VPS_SETUP.md`)
- [ ] Backend API / BaaS integration
- [ ] User auth (login/register) & child profiles
- [ ] Cloud progress sync
- [ ] Global leaderboard

---

## Success Criteria — End of Stage 1

✅ App loads without errors  
✅ User can navigate worlds and missions  
✅ Timer and score display work  
✅ Progress & local leaderboard save locally in IndexedDB  
✅ Reward screen & Game Over screen show appropriately  
✅ All 44 unit & integration tests pass  
✅ App is PWA installable with valid icons & manifest  
✅ Offline mode & offline badge work after cache  

---

Last Updated: 2026-12-09  
Owner: @dev-team
