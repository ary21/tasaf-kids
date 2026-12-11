# Contributing to Tasaf Kids

> Thank you for interest in contributing! Follow this guide to get started.

## Getting Started

### 1. Fork & Clone
```bash
git clone https://github.com/ary21/tasaf-kids.git
cd tasaf-kids/frontend
```

### 2. Install & Setup
```bash
npm install
npm run dev
```

### 3. Create Feature Branch
```bash
git checkout -b feature/your-feature-name
```

## Development Workflow

### Code Style
- Use ESLint: `npm run lint`
- Follow Tailwind CSS naming conventions
- Keep components small and reusable

### Testing
```bash
npm test                    # Run all tests
npm run test:ui             # Open test UI
npm run test:coverage       # Coverage report
```

### Commit Messages
Use clear, descriptive messages:
```
feat: Add color detection for missions
fix: Prevent camera permission loop
docs: Update testing guide
```

### Pull Request
1. Push to your fork
2. Create PR with clear description
3. Link related issues
4. Wait for CI to pass
5. Address review comments

## Project Structure

```
src/
├── components/   # React components (UI, AR, Game)
├── hooks/       # Custom React hooks
├── store/       # Zustand state management
├── utils/       # Utility functions & logic
├── pages/       # Page components
└── data/        # Static data
```

## Adding Features

### New Mission Type
1. Add type to `src/utils/constants.js`
2. Create handler component in `src/components/game/`
3. Add test in `tests/unit/`
4. Update `levels.json` with example mission

### New Component
1. Create in appropriate folder (`src/components/*/`)
2. Add JSDoc comments
3. Create corresponding test file
4. Use Zustand for state if needed

### New Utility
1. Add to `src/utils/`
2. Add comprehensive tests
3. Export from `src/utils/index.js`

## Common Tasks

### Fix a Bug
```bash
git checkout -b fix/bug-description
# Make changes
npm test
git add .
git commit -m "fix: Describe the fix"
git push origin fix/bug-description
```

### Add Tests
```bash
# Create test file alongside source
src/utils/myFunction.js       → tests/unit/myFunction.test.js
src/hooks/useMyHook.js        → tests/unit/useMyHook.test.js
```

### Update Documentation
- Edit files in `/docs` folder
- Update README.md for setup changes
- Keep docs in sync with code

## Design System ("Bright Cosmic Explorer")

> Baca panduan lengkap dan aturan komponen di [../docs/09_DESIGN_SYSTEM.md](../docs/09_DESIGN_SYSTEM.md).

### Colors
- Cosmic Sky Primary: `#0EA5E9` (`sky-500`) & `#38BDF8` (`sky-400`)
- Deep Sky Glass Card: `bg-sky-900/45 backdrop-blur-md border-sky-200/35`
- Hero & CTA Accent: `#F59E0B` (`amber-500`) → `#EA580C` (`orange-600`)
- Success: `#10B981` (Emerald)
- Warning: `#F59E0B` (Amber)
- Danger: `#EF4444` (Rose/Red)

### Animated Backdrop
- Gunakan selalu komponen `<CosmicBackground />` (`src/components/ui/CosmicBackground.jsx`) untuk latar langit biru muda beranimasi planet & bintang (jangan memakai gradasi ungu lama).

### Typography
- Body: 16px (1rem)
- Headings: 24–48px
- Mobile: 14px minimum

### Components
- Min touch target: 48px × 48px
- Use Tailwind classes (not inline styles)
- Responsive: mobile-first approach

## Tips

- **Read existing code** before implementing
- **Ask questions** in issues/discussions
- **Test on mobile** when possible
- **Check console** for warnings/errors
- **Performance matters** — optimize early

## Getting Help

- 📖 Read `/docs` for project details
- 🐛 Check existing issues before creating new ones
- 💬 Participate in discussions
- 📧 Contact maintainers for major changes

## Code of Conduct

- Be respectful and inclusive
- Help others learn
- Give constructive feedback
- Report issues responsibly

---

Happy coding! 🚀
