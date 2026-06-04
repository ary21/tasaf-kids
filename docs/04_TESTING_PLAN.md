# Tasaf Kids — Testing Plan

> Strategi testing menyeluruh untuk memastikan kualitas game AR di semua layer:
> Unit · Integration · E2E · Performance · AR · Security · Device Compatibility

---

## 1. Testing Strategy Overview

### Piramida Testing

```
                    ┌──────────┐
                    │   E2E    │  ← 10% (Cypress / Playwright)
                    │  (slow)  │     Critical user journeys only
                  ┌─┴──────────┴─┐
                  │ Integration  │  ← 20% (Testing Library + Supertest)
                  │  (medium)    │     Component + API integration
               ┌──┴──────────────┴──┐
               │    Unit Tests       │  ← 70% (Vitest + Jest)
               │   (fast & cheap)   │     Logic, utils, store, handlers
               └────────────────────┘
```

### Testing Environments

| Environment | Branch | Trigger | Purpose |
|-------------|--------|---------|---------|
| `local` | any | manual `npm test` | Rapid development feedback |
| `ci` | PR / push | GitHub Actions | Gate untuk merge |
| `staging` | `main` | auto-deploy | Pre-production verification |
| `production` | tag `v*` | manual promote | Live monitoring |

### Tool Stack

```
Frontend:
├── Test runner:        Vitest (faster than Jest, Vite native)
├── Component:          @testing-library/react
├── DOM assertions:     @testing-library/jest-dom
├── User simulation:    @testing-library/user-event
├── Mocking:            vitest/vi (built-in)
├── E2E:                Playwright (cross-browser, mobile emulation)
└── Coverage:           v8 (built-in Vitest)

Backend:
├── Test runner:        Go testing (standard library)
├── Assertions:         testify/assert + testify/require
├── HTTP testing:       net/http/httptest
├── Mocking:            gomock (google/mock)
├── DB testing:         testcontainers-go (real PostgreSQL in Docker)
└── API integration:    Supertest-like via httptest.NewRecorder

Shared:
├── CI:                 GitHub Actions
├── Coverage reporting: Codecov
└── Load testing:       k6 (Phase 2+)
```

---

## 2. Frontend Unit Tests

### 2.1 Zustand Store Tests

```javascript
// tests/unit/store/gameStore.test.js

import { describe, it, expect, beforeEach } from 'vitest';
import { act } from '@testing-library/react';
import { useGameStore } from '@/store/gameStore';

describe('gameStore', () => {
  beforeEach(() => {
    // Reset store state sebelum setiap test
    useGameStore.setState({
      currentWorld: null,
      currentMission: null,
      completedMissions: [],
      missionStars: {},
      totalXP: 0,
      isPlaying: false,
    });
  });

  describe('startMission', () => {
    it('should set isPlaying to true', () => {
      act(() => {
        useGameStore.getState().startMission('world_1', 'm1_1');
      });
      expect(useGameStore.getState().isPlaying).toBe(true);
    });

    it('should set currentMission and currentWorld', () => {
      act(() => {
        useGameStore.getState().startMission('world_1', 'm1_1');
      });
      const state = useGameStore.getState();
      expect(state.currentMission).toBe('m1_1');
      expect(state.currentWorld).toBe('world_1');
    });

    it('should reset sessionScore to 0', () => {
      useGameStore.setState({ sessionScore: 500 });
      act(() => {
        useGameStore.getState().startMission('world_1', 'm1_1');
      });
      expect(useGameStore.getState().sessionScore).toBe(0);
    });
  });

  describe('completeMission', () => {
    it('should award 3 stars when time remaining > 50%', () => {
      useGameStore.setState({ currentMission: 'm1_1' });
      act(() => {
        useGameStore.getState().completeMission('m1_1', 100, 180); // 55% remaining
      });
      expect(useGameStore.getState().missionStars['m1_1']).toBe(3);
    });

    it('should award 2 stars when time remaining 25–50%', () => {
      useGameStore.setState({ currentMission: 'm1_1' });
      act(() => {
        useGameStore.getState().completeMission('m1_1', 60, 180); // 33% remaining
      });
      expect(useGameStore.getState().missionStars['m1_1']).toBe(2);
    });

    it('should award 1 star when time remaining < 25%', () => {
      useGameStore.setState({ currentMission: 'm1_1' });
      act(() => {
        useGameStore.getState().completeMission('m1_1', 30, 180); // 16% remaining
      });
      expect(useGameStore.getState().missionStars['m1_1']).toBe(1);
    });

    it('should add mission to completedMissions', () => {
      useGameStore.setState({ currentMission: 'm1_1' });
      act(() => {
        useGameStore.getState().completeMission('m1_1', 100, 180);
      });
      expect(useGameStore.getState().completedMissions).toContain('m1_1');
    });

    it('should add correct XP based on stars', () => {
      useGameStore.setState({ currentMission: 'm1_1', totalXP: 0 });
      act(() => {
        useGameStore.getState().completeMission('m1_1', 100, 180); // 3 stars = 200 XP
      });
      expect(useGameStore.getState().totalXP).toBe(200);
    });
  });

  describe('catchObject', () => {
    it('should increment objectsCaught and sessionScore', () => {
      useGameStore.setState({ objectsCaught: 0, sessionScore: 0 });
      act(() => {
        useGameStore.getState().catchObject();
      });
      expect(useGameStore.getState().objectsCaught).toBe(1);
      expect(useGameStore.getState().sessionScore).toBe(10);
    });
  });
});
```

### 2.2 Scoring Utility Tests

```javascript
// tests/unit/utils/scoring.test.js

import { describe, it, expect } from 'vitest';
import { calculateStars, calculateXP, isWorldUnlocked } from '@/utils/scoring';

describe('calculateStars', () => {
  it('returns 3 stars for > 50% remaining', () => {
    expect(calculateStars(91, 180)).toBe(3);  // 50.5%
    expect(calculateStars(180, 180)).toBe(3); // 100% (full time)
  });

  it('returns 2 stars for 25–50% remaining', () => {
    expect(calculateStars(89, 180)).toBe(2);  // 49.4%
    expect(calculateStars(45, 180)).toBe(2);  // 25%
  });

  it('returns 1 star for < 25% remaining', () => {
    expect(calculateStars(44, 180)).toBe(1);  // 24.4%
    expect(calculateStars(1, 180)).toBe(1);   // near 0
  });

  it('returns 1 star when time exactly 0', () => {
    expect(calculateStars(0, 180)).toBe(1);
  });

  it('handles edge case: timeLimit 0', () => {
    expect(calculateStars(0, 0)).toBe(1);
  });
});

describe('calculateXP', () => {
  it('returns 200 for 3 stars', () => expect(calculateXP(3)).toBe(200));
  it('returns 150 for 2 stars', () => expect(calculateXP(2)).toBe(150));
  it('returns 100 for 1 star', () => expect(calculateXP(1)).toBe(100));
  it('returns 0 for invalid star count', () => expect(calculateXP(0)).toBe(0));
});

describe('isWorldUnlocked', () => {
  const completedMissions = ['m1_1', 'm1_2', 'm1_3'];

  it('returns true when all required missions are done', () => {
    expect(isWorldUnlocked('world_2', completedMissions, {
      world_2: { requires: ['m1_1', 'm1_2', 'm1_3'] }
    })).toBe(true);
  });

  it('returns false when some missions are missing', () => {
    expect(isWorldUnlocked('world_2', ['m1_1'], {
      world_2: { requires: ['m1_1', 'm1_2', 'm1_3'] }
    })).toBe(false);
  });
});
```

### 2.3 Color Detection Tests

```javascript
// tests/unit/utils/colorDetect.test.js

import { describe, it, expect } from 'vitest';
import { isColorMatch, rgbToHsl, extractDominantColor } from '@/utils/colorDetect';

describe('isColorMatch', () => {
  it('matches exact color', () => {
    expect(isColorMatch({ r: 255, g: 0, b: 0 }, '#FF0000')).toBe(true);
  });

  it('matches color within tolerance (±15%)', () => {
    expect(isColorMatch({ r: 240, g: 15, b: 10 }, '#FF0000', 15)).toBe(true);
  });

  it('does not match color outside tolerance', () => {
    expect(isColorMatch({ r: 100, g: 100, b: 200 }, '#FF0000', 15)).toBe(false);
  });

  it('handles green correctly', () => {
    expect(isColorMatch({ r: 0, g: 255, b: 0 }, '#00FF00')).toBe(true);
  });
});
```

### 2.4 Component Tests (React Testing Library)

```javascript
// tests/unit/components/MissionCard.test.jsx

import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import MissionCard from '@/components/game/MissionCard';

const mockMission = {
  id: 'm1_1',
  title: 'Cari 3 Objek Merah',
  description: 'Temukan 3 benda berwarna merah',
  type: 'color_hunt',
  timeLimit: 180,
  rewardXP: 100,
};

describe('MissionCard', () => {
  it('renders mission title and description', () => {
    render(<MissionCard mission={mockMission} onStart={vi.fn()} />);
    expect(screen.getByText('Cari 3 Objek Merah')).toBeInTheDocument();
    expect(screen.getByText('Temukan 3 benda berwarna merah')).toBeInTheDocument();
  });

  it('shows time limit and XP reward', () => {
    render(<MissionCard mission={mockMission} onStart={vi.fn()} />);
    expect(screen.getByText(/180/)).toBeInTheDocument(); // timeLimit
    expect(screen.getByText(/100/)).toBeInTheDocument(); // XP
  });

  it('calls onStart when clicked', async () => {
    const onStart = vi.fn();
    const { user } = render(<MissionCard mission={mockMission} onStart={onStart} />);
    await fireEvent.click(screen.getByRole('button', { name: /mulai/i }));
    expect(onStart).toHaveBeenCalledWith('m1_1');
  });

  it('renders star rating when mission is completed', () => {
    render(<MissionCard mission={mockMission} onStart={vi.fn()} stars={3} />);
    expect(screen.getAllByTestId('star-filled')).toHaveLength(3);
  });
});
```

### 2.5 useTimer Hook Tests

```javascript
// tests/unit/hooks/useTimer.test.js

import { renderHook, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import useTimer from '@/hooks/useTimer';

describe('useTimer', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('starts with given duration', () => {
    const { result } = renderHook(() => useTimer(180));
    expect(result.current.remaining).toBe(180);
  });

  it('decrements every second', () => {
    const { result } = renderHook(() => useTimer(180));
    act(() => result.current.start());
    act(() => vi.advanceTimersByTime(5000));
    expect(result.current.remaining).toBe(175);
  });

  it('reaches 0 and calls onExpire', () => {
    const onExpire = vi.fn();
    const { result } = renderHook(() => useTimer(3, { onExpire }));
    act(() => result.current.start());
    act(() => vi.advanceTimersByTime(3100));
    expect(result.current.remaining).toBe(0);
    expect(onExpire).toHaveBeenCalledOnce();
  });

  it('does not go below 0', () => {
    const { result } = renderHook(() => useTimer(2));
    act(() => result.current.start());
    act(() => vi.advanceTimersByTime(5000));
    expect(result.current.remaining).toBeGreaterThanOrEqual(0);
  });

  it('can be paused and resumed', () => {
    const { result } = renderHook(() => useTimer(180));
    act(() => result.current.start());
    act(() => vi.advanceTimersByTime(3000));
    act(() => result.current.pause());
    const pausedAt = result.current.remaining;
    act(() => vi.advanceTimersByTime(5000));
    expect(result.current.remaining).toBe(pausedAt); // tidak berubah saat pause
    act(() => result.current.resume());
    act(() => vi.advanceTimersByTime(1000));
    expect(result.current.remaining).toBe(pausedAt - 1);
  });
});
```

---

## 3. Frontend Integration Tests

### 3.1 useLevelData Hook Integration

```javascript
// tests/integration/hooks/useLevelData.test.js

import { renderHook, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import useLevelData from '@/hooks/useLevelData';

// Mock fetch
global.fetch = vi.fn();

// Mock IndexedDB (Dexie)
vi.mock('@/utils/db', () => ({
  default: {
    levels: {
      get: vi.fn(),
      put: vi.fn(),
    }
  }
}));

describe('useLevelData', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('loads levels from local JSON when offline', async () => {
    // Simulate offline
    vi.stubGlobal('navigator', { onLine: false });

    const { result } = renderHook(() => useLevelData(null, null));
    await waitFor(() => expect(result.current.loading).toBe(false));
    
    expect(result.current.levels).toBeDefined();
    expect(result.current.levels.worlds).toHaveLength(3); // free tier
    expect(fetch).not.toHaveBeenCalled();
  });

  it('fetches from server when online and authenticated', async () => {
    vi.stubGlobal('navigator', { onLine: true });
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        worlds: [{ id: 'world_1' }, { id: 'world_2' }, { id: 'world_3' }]
      })
    });

    const { result } = renderHook(() => useLevelData('user_123', 'jwt_token'));
    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining('/v1/content/levels'),
      expect.objectContaining({
        headers: expect.objectContaining({ Authorization: 'Bearer jwt_token' })
      })
    );
  });

  it('falls back to local if server fetch fails', async () => {
    vi.stubGlobal('navigator', { onLine: true });
    fetch.mockRejectedValueOnce(new Error('Network error'));

    const { result } = renderHook(() => useLevelData('user_123', 'jwt_token'));
    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(result.current.levels).toBeDefined();
    expect(result.current.error).toBeNull(); // tidak throw ke UI
  });
});
```

### 3.2 Game Flow Integration Test

```javascript
// tests/integration/GameFlow.test.jsx

import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import App from '@/App';
import { useGameStore } from '@/store/gameStore';

vi.mock('@/hooks/useARDetection', () => ({
  default: () => ({ markerRef: { current: null }, arSupported: false })
}));

describe('Complete Mission Flow', () => {
  it('user can select and complete a mission', async () => {
    render(<App />);
    
    // Home screen tampil
    expect(screen.getByText('Tasaf Kids')).toBeInTheDocument();
    
    // Pilih World 1
    fireEvent.click(screen.getByText('Rumah & Sekitar'));
    
    // Misi list tampil
    await waitFor(() => {
      expect(screen.getByText('Cari 3 Objek Merah')).toBeInTheDocument();
    });
    
    // Mulai misi
    fireEvent.click(screen.getByRole('button', { name: /mulai/i }));
    
    // AR view / game screen aktif
    await waitFor(() => {
      expect(screen.getByTestId('game-hud')).toBeInTheDocument();
    });
    
    // Simulasi catch 3 objects
    const store = useGameStore.getState();
    store.catchObject();
    store.catchObject();
    store.catchObject();
    
    // Trigger mission complete
    store.completeMission('m1_1', 100, 180);
    
    // Reward screen tampil
    await waitFor(() => {
      expect(screen.getByText(/misi selesai/i)).toBeInTheDocument();
    });
    
    // Stars tampil
    expect(screen.getAllByTestId('star')).toHaveLength(3);
  });
});
```

---

## 4. Backend Tests (Go)

### 4.1 Auth Handler Tests

```go
// tests/handlers/auth_test.go

package handlers_test

import (
  "bytes"
  "encoding/json"
  "net/http"
  "net/http/httptest"
  "testing"
  
  "github.com/gin-gonic/gin"
  "github.com/stretchr/testify/assert"
  "github.com/stretchr/testify/require"
)

func setupRouter() *gin.Engine {
  gin.SetMode(gin.TestMode)
  r := gin.New()
  // Setup routes dengan mock DB
  return r
}

func TestRegister(t *testing.T) {
  t.Run("successful registration", func(t *testing.T) {
    w := httptest.NewRecorder()
    body := map[string]string{
      "email":    "test@example.com",
      "password": "securepassword123",
      "username": "testuser",
    }
    jsonBody, _ := json.Marshal(body)
    req := httptest.NewRequest("POST", "/v1/auth/register", bytes.NewReader(jsonBody))
    req.Header.Set("Content-Type", "application/json")
    
    router.ServeHTTP(w, req)
    
    assert.Equal(t, http.StatusCreated, w.Code)
    
    var resp map[string]interface{}
    json.Unmarshal(w.Body.Bytes(), &resp)
    
    assert.Contains(t, resp, "token")
    assert.Contains(t, resp, "user")
    assert.Equal(t, "test@example.com", resp["user"].(map[string]interface{})["email"])
  })

  t.Run("duplicate email returns 409", func(t *testing.T) {
    // Register first
    registerUser("duplicate@example.com", "password123", "user1")
    
    // Try again with same email
    w := httptest.NewRecorder()
    body := map[string]string{
      "email": "duplicate@example.com", "password": "password123", "username": "user2",
    }
    req := buildRequest("POST", "/v1/auth/register", body)
    router.ServeHTTP(w, req)
    
    assert.Equal(t, http.StatusConflict, w.Code)
    assertErrorMessage(t, w.Body.String(), "email already registered")
  })

  t.Run("invalid email format returns 400", func(t *testing.T) {
    w := httptest.NewRecorder()
    req := buildRequest("POST", "/v1/auth/register", map[string]string{
      "email": "not-an-email", "password": "password123", "username": "user",
    })
    router.ServeHTTP(w, req)
    assert.Equal(t, http.StatusBadRequest, w.Code)
  })

  t.Run("password too short returns 400", func(t *testing.T) {
    w := httptest.NewRecorder()
    req := buildRequest("POST", "/v1/auth/register", map[string]string{
      "email": "test2@example.com", "password": "short", "username": "user",
    })
    router.ServeHTTP(w, req)
    assert.Equal(t, http.StatusBadRequest, w.Code)
  })
}

func TestLogin(t *testing.T) {
  // Pre-create user
  registerUser("login@example.com", "password123", "loginuser")

  t.Run("valid credentials return JWT", func(t *testing.T) {
    w := httptest.NewRecorder()
    req := buildRequest("POST", "/v1/auth/login", map[string]string{
      "email": "login@example.com", "password": "password123",
    })
    router.ServeHTTP(w, req)
    
    assert.Equal(t, http.StatusOK, w.Code)
    var resp map[string]interface{}
    json.Unmarshal(w.Body.Bytes(), &resp)
    assert.Contains(t, resp, "token")
    assert.Contains(t, resp, "refresh_token")
  })

  t.Run("wrong password returns 401", func(t *testing.T) {
    w := httptest.NewRecorder()
    req := buildRequest("POST", "/v1/auth/login", map[string]string{
      "email": "login@example.com", "password": "wrongpassword",
    })
    router.ServeHTTP(w, req)
    assert.Equal(t, http.StatusUnauthorized, w.Code)
  })
}
```

### 4.2 Content Service Tests

```go
// tests/services/contentService_test.go

package services_test

import (
  "testing"
  "github.com/stretchr/testify/assert"
  "github.com/stretchr/testify/require"
)

func TestGetLevelsByTier(t *testing.T) {
  db := setupTestDB(t)
  defer cleanupDB(db)
  
  // Seed: 3 free levels, 2 premium levels, 1 draft
  seedLevels(db, []Level{
    {WorldID: "world_1", RequiredTier: "free",    IsDraft: false, PublishedAt: &now},
    {WorldID: "world_2", RequiredTier: "free",    IsDraft: false, PublishedAt: &now},
    {WorldID: "world_3", RequiredTier: "free",    IsDraft: false, PublishedAt: &now},
    {WorldID: "world_4", RequiredTier: "premium", IsDraft: false, PublishedAt: &now},
    {WorldID: "world_5", RequiredTier: "premium", IsDraft: false, PublishedAt: &now},
    {WorldID: "world_6", RequiredTier: "premium", IsDraft: true},  // draft, not visible
  })
  
  svc := NewContentService(db, nil)
  
  t.Run("free tier returns only free levels", func(t *testing.T) {
    levels, err := svc.GetLevelsByTier("free")
    require.NoError(t, err)
    assert.Len(t, levels, 3)
    for _, l := range levels {
      assert.Equal(t, "free", l.RequiredTier)
    }
  })

  t.Run("premium tier returns all published levels", func(t *testing.T) {
    levels, err := svc.GetLevelsByTier("premium")
    require.NoError(t, err)
    assert.Len(t, levels, 5) // 3 free + 2 premium
  })

  t.Run("draft levels are not returned", func(t *testing.T) {
    levels, err := svc.GetLevelsByTier("premium")
    require.NoError(t, err)
    for _, l := range levels {
      assert.False(t, l.IsDraft)
    }
  })
}

func TestPublishLevel(t *testing.T) {
  db := setupTestDB(t)
  svc := NewContentService(db, mockCache)
  
  // Create draft level
  level := Level{WorldID: "world_new", IsDraft: true, Version: 1}
  db.Create(&level)
  
  t.Run("publish creates version and sets published_at", func(t *testing.T) {
    err := svc.PublishLevel(level.ID.String(), "admin_user_id")
    require.NoError(t, err)
    
    var updated Level
    db.First(&updated, level.ID)
    
    assert.False(t, updated.IsDraft)
    assert.NotNil(t, updated.PublishedAt)
    assert.Equal(t, 2, updated.Version)
    
    // Check version record
    var versions []LevelVersion
    db.Where("level_id = ?", level.ID).Find(&versions)
    assert.Len(t, versions, 1)
    assert.Equal(t, 2, versions[0].Version)
  })

  t.Run("publish invalidates cache", func(t *testing.T) {
    err := svc.PublishLevel(level.ID.String(), "admin_id")
    require.NoError(t, err)
    assert.True(t, mockCache.WasDeleted("levels:free"))
    assert.True(t, mockCache.WasDeleted("levels:premium"))
  })
}
```

### 4.3 Subscription Middleware Test

```go
// tests/middleware/subscription_test.go

func TestCheckSubscription(t *testing.T) {
  t.Run("free user cannot access premium endpoint", func(t *testing.T) {
    user := createUserWithTier("free")
    token := generateToken(user.ID)
    
    w := httptest.NewRecorder()
    req := httptest.NewRequest("GET", "/v1/content/levels/all", nil)
    req.Header.Set("Authorization", "Bearer " + token)
    
    router.ServeHTTP(w, req)
    assert.Equal(t, http.StatusForbidden, w.Code)
    assertErrorMessage(t, w.Body.String(), "upgrade_required")
  })

  t.Run("premium user can access premium endpoint", func(t *testing.T) {
    user := createUserWithTier("premium")
    token := generateToken(user.ID)
    
    w := httptest.NewRecorder()
    req := httptest.NewRequest("GET", "/v1/content/levels/all", nil)
    req.Header.Set("Authorization", "Bearer " + token)
    
    router.ServeHTTP(w, req)
    assert.Equal(t, http.StatusOK, w.Code)
  })

  t.Run("expired premium is treated as free", func(t *testing.T) {
    user := createUserWithExpiredPremium()
    token := generateToken(user.ID)
    
    w := httptest.NewRecorder()
    req := httptest.NewRequest("GET", "/v1/content/levels/all", nil)
    req.Header.Set("Authorization", "Bearer " + token)
    
    router.ServeHTTP(w, req)
    assert.Equal(t, http.StatusForbidden, w.Code)
  })
}
```

---

## 5. End-to-End Tests (Playwright)

### 5.1 Setup

```javascript
// playwright.config.js
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: false, // AR tests butuh sequential
  retries: 2,
  timeout: 60000,
  use: {
    baseURL: 'http://localhost:5173',
    permissions: ['camera'],  // Grant kamera permission
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'android-chrome',
      use: {
        ...devices['Pixel 7'],
        permissions: ['camera'],
      },
    },
    {
      name: 'iphone',
      use: {
        ...devices['iPhone 14'],
        permissions: ['camera'],
      },
    },
  ],
});
```

### 5.2 Critical E2E Tests

```javascript
// tests/e2e/gameplay.spec.js
import { test, expect } from '@playwright/test';

test.describe('Critical User Journey: Complete First Mission', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    // Dismiss PWA install prompt if appears
    await page.evaluate(() => {
      window.__deferredInstallPrompt = null;
    });
  });

  test('visitor dapat memilih dan memulai misi tanpa login', async ({ page }) => {
    // Home screen loads
    await expect(page.locator('[data-testid="home-screen"]')).toBeVisible({ timeout: 5000 });
    
    // Click World 1
    await page.click('[data-testid="world-world_1"]');
    
    // Mission list visible
    await expect(page.locator('[data-testid="mission-m1_1"]')).toBeVisible();
    
    // Click mulai
    await page.click('[data-testid="mission-m1_1"] button:has-text("Mulai")');
    
    // Game screen visible (AR view or fallback)
    await expect(page.locator('[data-testid="game-hud"]')).toBeVisible({ timeout: 5000 });
    
    // Timer visible
    await expect(page.locator('[data-testid="mission-timer"]')).toContainText(/\d+:\d+/);
  });

  test('progress tersimpan setelah misi selesai', async ({ page }) => {
    // Complete misi via store mock
    await page.evaluate(() => {
      const store = window.__gameStore;
      store.getState().completeMission('m1_1', 100, 180);
    });
    
    // Reward screen muncul
    await expect(page.locator('[data-testid="reward-screen"]')).toBeVisible();
    
    // Tutup browser dan buka lagi
    await page.reload();
    await page.goto('/');
    
    // World 1 masih menampilkan progress
    await page.click('[data-testid="world-world_1"]');
    await expect(
      page.locator('[data-testid="mission-m1_1"] [data-testid="stars"]')
    ).toBeVisible();
  });
});

test.describe('Premium Gate', () => {
  test('user free tidak bisa akses world premium', async ({ page }) => {
    await page.goto('/');
    
    // World 4 should show as locked
    await expect(page.locator('[data-testid="world-world_4"]')).toHaveClass(/locked/);
    
    // Click locked world
    await page.click('[data-testid="world-world_4"]');
    
    // Premium prompt muncul
    await expect(page.locator('[data-testid="premium-prompt"]')).toBeVisible();
    await expect(page.locator('[data-testid="premium-prompt"]')).toContainText('Rp 14.000');
  });
});

test.describe('PWA Offline Mode', () => {
  test('app bisa dibuka saat offline setelah visit pertama', async ({ page, context }) => {
    // First visit (cache assets)
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    // Go offline
    await context.setOffline(true);
    
    // Refresh
    await page.reload();
    
    // App masih bisa dibuka
    await expect(page.locator('[data-testid="home-screen"]')).toBeVisible({ timeout: 5000 });
    
    // Mission list masih tersedia
    await page.click('[data-testid="world-world_1"]');
    await expect(page.locator('[data-testid="mission-m1_1"]')).toBeVisible();
  });
});
```

### 5.3 Auth E2E Tests

```javascript
// tests/e2e/auth.spec.js

test.describe('Auth Flow', () => {
  test('register, login, dan lihat profile', async ({ page }) => {
    const email = `test+${Date.now()}@example.com`;
    
    // Go to register
    await page.goto('/register');
    await page.fill('[name="email"]', email);
    await page.fill('[name="password"]', 'testpassword123');
    await page.fill('[name="username"]', 'testuser');
    await page.click('button[type="submit"]');
    
    // Redirect ke home setelah register
    await expect(page).toHaveURL('/');
    
    // Profile tersedia
    await page.goto('/profile');
    await expect(page.locator('[data-testid="user-email"]')).toContainText(email);
    
    // Logout
    await page.click('[data-testid="logout-btn"]');
    await expect(page).toHaveURL('/login');
    
    // Login lagi
    await page.fill('[name="email"]', email);
    await page.fill('[name="password"]', 'testpassword123');
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL('/');
  });
});
```

---

## 6. AR-Specific Testing

### 6.1 AR.js Mock untuk Test

```javascript
// tests/mocks/arMock.js

// AR detection tidak bisa di-test di headless browser
// Gunakan mock untuk simulasi marker detected/lost events

export function createARMock() {
  return {
    markerRef: {
      current: {
        addEventListener: vi.fn((event, handler) => {
          if (event === 'markerFound') {
            // Simulate marker found after 500ms
            setTimeout(handler, 500);
          }
        }),
        removeEventListener: vi.fn(),
      }
    },
    arSupported: true,
    simulateMarkerFound: vi.fn(),
    simulateMarkerLost: vi.fn(),
  };
}
```

### 6.2 Manual AR Test Checklist

Daftar test yang HARUS dilakukan secara manual di device fisik:

```
DEVICE TEST MATRIX (minimal):

1. Lighting conditions:
   [ ] Cahaya terang (outdoor siang)
   [ ] Cahaya sedang (indoor, lampu ruangan)
   [ ] Cahaya redup (indoor, minimal light)
   [ ] Backlit (cahaya dari belakang objek)

2. AR Marker Detection:
   [ ] Marker hiro printed di kertas: detect dalam 2 detik
   [ ] Marker di layar HP lain: detect dalam 3 detik
   [ ] Marker partially occluded (tertutup sebagian): tetap terdeteksi
   [ ] Multiple markers: hanya 1 yang aktif

3. 3D Object Rendering:
   [ ] Object muncul tepat di atas marker
   [ ] Object tidak flickering
   [ ] Object scale sesuai jarak
   [ ] Object tidak Z-fighting dengan background

4. Color Detection (US-008):
   [ ] Merah (#FF0000): terdeteksi dengan benar
   [ ] Hijau (#00FF00): terdeteksi
   [ ] Biru (#0000FF): terdeteksi
   [ ] Warna campuran tidak false-positive
   [ ] Baju merah di luar ruangan terdeteksi
   [ ] Tomato sauce di piring terdeteksi

5. Physics/Touch (US-009):
   [ ] Tap kena objek 3D: terhitung
   [ ] Tap miss: tidak terhitung
   [ ] Multiple tap cepat: debounce bekerja
   [ ] Swipe tidak terhitung sebagai tap

6. Performance:
   [ ] FPS > 30 selama gameplay
   [ ] Tidak ada lag saat spawn objek 3D
   [ ] Memory tidak meningkat terus selama bermain
   [ ] Battery drain < 10%/15 menit

7. Camera Permission:
   [ ] Chrome Android: permission flow benar
   [ ] Samsung Internet: permission flow benar
   [ ] iOS Safari: permission flow benar
   [ ] Kamera ditolak: fallback mode muncul
```

---

## 7. Performance Tests

### 7.1 Lighthouse CI

```yaml
# .github/workflows/lighthouse.yml
- name: Run Lighthouse CI
  run: |
    npm install -g @lhci/cli
    lhci autorun
  env:
    LHCI_GITHUB_APP_TOKEN: ${{ secrets.LHCI_TOKEN }}
```

```javascript
// lighthouserc.js
module.exports = {
  ci: {
    collect: {
      url: ['http://localhost:5173', 'http://localhost:5173/game'],
      numberOfRuns: 3,
    },
    assert: {
      assertions: {
        'categories:performance': ['warn', { minScore: 0.7 }],
        'categories:pwa': ['error', { minScore: 0.9 }],
        'categories:accessibility': ['warn', { minScore: 0.85 }],
        'first-contentful-paint': ['warn', { maxNumericValue: 3000 }],
        'largest-contentful-paint': ['warn', { maxNumericValue: 4000 }],
        'total-blocking-time': ['warn', { maxNumericValue: 500 }],
      }
    }
  }
};
```

### 7.2 k6 Load Testing (Phase 2+)

```javascript
// tests/load/api.js
import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  stages: [
    { duration: '2m', target: 50 },   // Ramp up
    { duration: '5m', target: 100 },  // Sustained load
    { duration: '2m', target: 0 },    // Ramp down
  ],
  thresholds: {
    http_req_duration: ['p(95)<500'],  // 95% requests < 500ms
    http_req_failed: ['rate<0.01'],    // < 1% error rate
  },
};

export default function () {
  // Test: GET levels endpoint (most frequent)
  const levelsRes = http.get(`${__ENV.API_URL}/v1/content/levels?tier=free`);
  check(levelsRes, {
    'levels status 200': (r) => r.status === 200,
    'levels response < 200ms': (r) => r.timings.duration < 200,
  });
  
  sleep(1);
  
  // Test: GET leaderboard (cached, should be fast)
  const lbRes = http.get(`${__ENV.API_URL}/v1/game/leaderboard`, {
    headers: { Authorization: `Bearer ${__ENV.TEST_TOKEN}` }
  });
  check(lbRes, {
    'leaderboard status 200': (r) => r.status === 200,
    'leaderboard < 100ms cached': (r) => r.timings.duration < 100,
  });
  
  sleep(1);
}
```

---

## 8. Security Tests

### 8.1 Automated Security Checks

```bash
# Jalankan di CI pipeline

# Frontend: npm audit
npm audit --audit-level=high

# Backend: govulncheck
go install golang.org/x/vuln/cmd/govulncheck@latest
govulncheck ./...

# SAST: semgrep
semgrep --config=p/golang --config=p/react ./
```

### 8.2 Manual Security Test Checklist

```
API Security:
[ ] Semua endpoint yang butuh auth → 401 tanpa token
[ ] Admin endpoint → 403 untuk user biasa
[ ] Rate limit aktif (> 100 req/min → 429)
[ ] SQL injection: input "'; DROP TABLE users; --" di semua fields
[ ] XSS: input "<script>alert(1)</script>" di username/level name
[ ] CORS: request dari domain lain → blocked

Auth Security:
[ ] Login 5x salah → locked 15 menit
[ ] JWT expired → 401, bukan 500
[ ] JWT tampered (ubah payload) → 401
[ ] Refresh token expired → 401, bukan auto-refresh loop

Data Privacy:
[ ] Password tidak muncul di response apapun
[ ] Tidak ada data user lain di response `/v1/game/progress/:childId`
[ ] Admin tidak bisa akses endpoint user (cross-role check)

Payment Security:
[ ] Midtrans signature di webhook di-verify
[ ] Direct DB manipulation untuk upgrade tier tidak bisa dari client
[ ] Payment amount tidak bisa dimanipulasi dari frontend
```

---

## 9. Device Compatibility Matrix

### Minimum Support Matrix

| Device | OS | Browser | AR Support | Status |
|--------|----|---------|------------|--------|
| Samsung Galaxy A series | Android 10+ | Chrome 90+ | Full AR | ✅ Target |
| Xiaomi Redmi Note | Android 10+ | Chrome 90+ | Full AR | ✅ Target |
| iPhone SE / 12 / 13 | iOS 14+ | Safari 14+ | Partial AR | ✅ Target |
| Samsung Galaxy Tab | Android 10+ | Chrome | Full AR | ✅ Support |
| Budget Android (<2GB RAM) | Android 9+ | Chrome | Full AR (low fps) | ⚠️ Best effort |
| Desktop (Chrome) | Windows/Mac | Chrome | No AR (fallback) | ⚠️ Fallback mode |

### Test Devices (Minimal)

```
Wajib test sebelum setiap release:
1. Samsung Galaxy A14 (budget Android — mewakili most common user)
2. Xiaomi Redmi Note 12 (popular Indonesia)
3. iPhone 13 (iOS mid-range)

Opsional:
4. Samsung Galaxy Tab A8 (tablet)
5. Chrome Desktop (untuk admin dashboard)
```

---

## 10. Test Coverage Targets

| Layer | Tool | Target Coverage | Minimum |
|-------|------|----------------|---------|
| Frontend Unit | Vitest | 80% | 70% |
| Frontend Integration | RTL | 60% | 50% |
| Backend Unit | Go test | 85% | 75% |
| Backend Integration | Go test + testcontainers | 70% | 60% |
| E2E Critical Paths | Playwright | 5 critical journeys | 3 journeys |
| Performance | Lighthouse | Score > 70 | Score > 60 |
| Security | Automated + manual | Checklist 100% | Checklist 80% |

---

## 11. CI Pipeline Testing Flow

```yaml
# .github/workflows/test.yml

name: Test Suite

on:
  pull_request:
    branches: [main, develop]
  push:
    branches: [main]

jobs:
  frontend-test:
    name: Frontend Tests
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: '20' }
      - run: cd web && npm ci
      - run: cd web && npm run test:unit        # Vitest unit
      - run: cd web && npm run test:integration # RTL integration
      - run: cd web && npm run coverage
      - uses: codecov/codecov-action@v4

  backend-test:
    name: Backend Tests
    runs-on: ubuntu-latest
    services:
      postgres:
        image: postgres:15
        env: { POSTGRES_PASSWORD: test, POSTGRES_DB: tasafkids_test }
        options: --health-cmd pg_isready
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-go@v5
        with: { go-version: '1.21' }
      - run: cd server && go test ./... -v -coverprofile=coverage.out
      - run: cd server && go tool cover -html=coverage.out

  e2e-test:
    name: E2E Tests
    runs-on: ubuntu-latest
    needs: [frontend-test]
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: '20' }
      - run: cd web && npm ci
      - run: npx playwright install --with-deps chromium
      - run: cd web && npm run build && npm run preview &
      - run: cd web && npx playwright test --project=android-chrome

  security-scan:
    name: Security Scan
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: cd web && npm audit --audit-level=high
      - run: cd server && govulncheck ./...
```

---

## 12. Bug Reporting Template

Setiap bug yang ditemukan dicatat dengan format ini:

```markdown
## Bug Report: [Judul singkat]

**ID:** BUG-001
**Reporter:** @username
**Date:** 2025-XX-XX
**Severity:** Critical / High / Medium / Low

### Environment
- Device: Samsung Galaxy A14
- OS: Android 12
- Browser: Chrome 120
- App Version: 1.0.2

### Steps to Reproduce
1. Buka app di tasaf-kids.app
2. Pilih World 1
3. Mulai misi "Cari 3 Objek Merah"
4. Tap pada benda merah
5. ...

### Expected Behavior
Counter bertambah dari 0/3 menjadi 1/3

### Actual Behavior
Counter tidak bertambah meski tap pada benda merah yang jelas

### Screenshots / Video
[Attach screenshot atau screen recording]

### Additional Context
- Terjadi di lighting terang (outdoor)
- Tidak terjadi di indoor
- Reproducible: 100%

### Logs
[Console error jika ada]
```

---

*Tasaf Kids Testing Plan v1.0 | Covers Phase 1–3*
*Update testing plan setiap akhir phase berdasarkan feature yang ditambahkan.*
