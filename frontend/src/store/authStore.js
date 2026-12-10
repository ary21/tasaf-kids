import { create } from 'zustand'
import { apiClient, configureApiAuth } from '@/services/api'
import {
  clearSyncQueue,
  getAllMissionProgress,
  getPendingSyncQueue,
} from '@/utils/db'

const STORAGE_KEY = 'tasaf_auth_session_v1'

const loadPersistedSession = () => {
  if (typeof window === 'undefined' || !window.localStorage) return null
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

const persistSession = (data) => {
  if (typeof window === 'undefined' || !window.localStorage) return
  try {
    if (!data) {
      window.localStorage.removeItem(STORAGE_KEY)
    } else {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
    }
  } catch {
    // ignore storage quota errors
  }
}

const saved = loadPersistedSession()

export const useAuthStore = create((set, get) => ({
  user: saved?.user || null,
  token: saved?.token || null,
  refreshToken: saved?.refreshToken || null,
  children: saved?.children || [],
  activeChildId: saved?.activeChildId || saved?.children?.[0]?.id || null,
  subscription: saved?.subscription || { tier: 'free', status: 'active' },
  syncStatus: 'idle', // 'idle' | 'syncing' | 'synced' | 'error'
  lastSyncedAt: null,

  isAuthenticated: () => Boolean(get().token && get().user),

  isPremium: () => {
    const sub = get().subscription
    if (!sub || sub.tier !== 'premium') return false
    if (sub.expires_at && new Date(sub.expires_at).getTime() < Date.now()) {
      return false
    }
    return true
  },

  isAdmin: () => get().user?.role === 'admin',

  getActiveChild: () => {
    const { children, activeChildId } = get()
    return children.find((c) => c.id === activeChildId) || children[0] || null
  },

  saveSnapshot: () => {
    const { user, token, refreshToken, children, activeChildId, subscription } =
      get()
    if (!token) {
      persistSession(null)
      return
    }
    persistSession({
      user,
      token,
      refreshToken,
      children,
      activeChildId,
      subscription,
    })
  },

  setTokens: (token, refreshToken) => {
    set({ token, refreshToken })
    get().saveSnapshot()
  },

  register: async (payload) => {
    const res = await apiClient.register(payload)
    const activeChildId = res.children?.[0]?.id || null
    set({
      user: res.user,
      token: res.token,
      refreshToken: res.refresh_token,
      children: res.children || [],
      activeChildId,
      subscription: res.subscription || { tier: 'free', status: 'active' },
    })
    get().saveSnapshot()
    return res
  },

  login: async (payload) => {
    const res = await apiClient.login(payload)
    const activeChildId = res.children?.[0]?.id || null
    set({
      user: res.user,
      token: res.token,
      refreshToken: res.refresh_token,
      children: res.children || [],
      activeChildId,
      subscription: res.subscription || { tier: 'free', status: 'active' },
    })
    get().saveSnapshot()
    return res
  },

  refreshSession: async () => {
    if (!get().token) return null
    try {
      const res = await apiClient.me()
      const currentActive = get().activeChildId
      const validActive =
        res.children?.find((c) => c.id === currentActive)?.id ||
        res.children?.[0]?.id ||
        null
      set({
        user: res.user,
        children: res.children || [],
        activeChildId: validActive,
        subscription: res.subscription || { tier: 'free', status: 'active' },
      })
      get().saveSnapshot()
      return res
    } catch {
      return null
    }
  },

  logout: () => {
    apiClient.logout().catch(() => {})
    set({
      user: null,
      token: null,
      refreshToken: null,
      children: [],
      activeChildId: null,
      subscription: { tier: 'free', status: 'active' },
      syncStatus: 'idle',
    })
    persistSession(null)
  },

  selectChildProfile: (childId) => {
    set({ activeChildId: childId })
    get().saveSnapshot()
  },

  addChildProfile: async (payload) => {
    const res = await apiClient.createChild(payload)
    set((state) => ({
      children: [...state.children, res.child],
      activeChildId: res.child.id,
    }))
    get().saveSnapshot()
    return res.child
  },

  removeChildProfile: async (childId) => {
    await apiClient.deleteChild(childId)
    set((state) => {
      const next = state.children.filter((c) => c.id !== childId)
      return {
        children: next,
        activeChildId:
          state.activeChildId === childId
            ? next[0]?.id || null
            : state.activeChildId,
      }
    })
    get().saveSnapshot()
  },

  syncProgressWithCloud: async (onRemoteProgressMerged) => {
    const { token, activeChildId } = get()
    if (!token || !activeChildId) return null
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      return null
    }

    set({ syncStatus: 'syncing' })
    try {
      const [pending, allLocal] = await Promise.all([
        getPendingSyncQueue(),
        getAllMissionProgress(),
      ])

      // Merge pending queue + local missions so initial login uploads local progress
      const mapByMission = new Map()
      for (const item of allLocal || []) {
        if (item.missionId) {
          mapByMission.set(item.missionId, {
            mission_id: item.missionId,
            world_id: item.worldId || 'world_1',
            module: item.module || 'ar',
            score: item.score || 0,
            stars: item.stars || 1,
            completed_at: item.completedAt || Date.now(),
          })
        }
      }
      for (const item of pending || []) {
        if (item.missionId) {
          mapByMission.set(item.missionId, {
            mission_id: item.missionId,
            world_id: item.worldId || 'world_1',
            module: item.module || 'ar',
            score: item.score || 0,
            stars: item.stars || 1,
            completed_at: item.completedAt || Date.now(),
          })
        }
      }

      const items = Array.from(mapByMission.values())
      let res
      if (items.length > 0) {
        res = await apiClient.syncProgress(activeChildId, items)
        await clearSyncQueue(items.map((i) => i.mission_id))
      } else {
        res = await apiClient.getProgress(activeChildId)
      }

      if (res?.child) {
        set((state) => ({
          children: state.children.map((c) =>
            c.id === res.child.id ? res.child : c
          ),
          syncStatus: 'synced',
          lastSyncedAt: Date.now(),
        }))
        get().saveSnapshot()
      } else {
        set({ syncStatus: 'synced', lastSyncedAt: Date.now() })
      }

      if (res?.progress && onRemoteProgressMerged) {
        onRemoteProgressMerged(res.progress, res.child)
      }

      return res
    } catch (err) {
      set({ syncStatus: 'error' })
      return null
    }
  },

  upgradeToPremiumSandboxOrSnap: async () => {
    const upg = await apiClient.initiateUpgrade()
    if (upg.mode === 'sandbox_simulation') {
      await apiClient.simulateWebhookSettlement(upg.order_id)
      const subRes = await apiClient.getSubscription()
      set({ subscription: subRes.subscription })
      get().saveSnapshot()
      return { simulated: true, subscription: subRes.subscription }
    }
    if (upg.redirect_url && typeof window !== 'undefined') {
      window.open(upg.redirect_url, '_blank', 'noopener,noreferrer')
    }
    return { simulated: false, ...upg }
  },

  refreshSubscriptionStatus: async () => {
    if (!get().token) return null
    const subRes = await apiClient.getSubscription()
    set({ subscription: subRes.subscription })
    get().saveSnapshot()
    return subRes
  },

  // Demo local toggle when running purely offline without backend server
  activateLocalDemoPremium: () => {
    const exp = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
    set({
      subscription: {
        tier: 'premium',
        status: 'active',
        expires_at: exp,
      },
    })
    get().saveSnapshot()
  },

  resetAuthForTesting: () => {
    set({
      user: null,
      token: null,
      refreshToken: null,
      children: [],
      activeChildId: null,
      subscription: { tier: 'free', status: 'active' },
      syncStatus: 'idle',
      lastSyncedAt: null,
    })
    persistSession(null)
  },
}))

configureApiAuth({
  getTokens: () => ({
    token: useAuthStore.getState().token,
    refreshToken: useAuthStore.getState().refreshToken,
  }),
  onTokensRefreshed: (token, refreshToken) => {
    useAuthStore.getState().setTokens(token, refreshToken)
  },
})
