const API_BASE =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_URL) ||
  'http://localhost:8080'

let tokenAccessor = () => ({ token: null, refreshToken: null })
let tokenUpdater = () => {}

export const configureApiAuth = ({ getTokens, onTokensRefreshed }) => {
  tokenAccessor = getTokens
  tokenUpdater = onTokensRefreshed
}

async function request(path, options = {}, retryOn401 = true) {
  const { token, refreshToken } = tokenAccessor() || {}
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  })

  if (res.status === 401 && retryOn401 && refreshToken && !path.includes('/auth/')) {
    const refreshRes = await fetch(`${API_BASE}/v1/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh_token: refreshToken }),
    })
    if (refreshRes.ok) {
      const refreshed = await refreshRes.json()
      tokenUpdater(refreshed.token, refreshed.refresh_token)
      return request(path, options, false)
    }
  }

  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const err = new Error(data.error || data.message || `HTTP ${res.status}`)
    err.status = res.status
    err.payload = data
    throw err
  }
  return data
}

export const apiClient = {
  // Auth
  register: (payload) =>
    request('/v1/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  login: (payload) =>
    request('/v1/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  me: () => request('/v1/auth/me'),
  logout: () => request('/v1/auth/logout', { method: 'POST' }),

  // Children
  listChildren: () => request('/v1/children'),
  createChild: (payload) =>
    request('/v1/children', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateChild: (id, payload) =>
    request(`/v1/children/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  deleteChild: (id) =>
    request(`/v1/children/${id}`, {
      method: 'DELETE',
    }),

  // Game Progress & Leaderboard
  getProgress: (childId) => request(`/v1/game/progress/${childId}`),
  syncProgress: (childId, items) =>
    request(`/v1/game/progress/${childId}/sync`, {
      method: 'POST',
      body: JSON.stringify({ items }),
    }),
  getGlobalLeaderboard: () => request('/v1/game/leaderboard'),

  // Content
  getFreeLevels: () => request('/v1/content/levels'),
  getAllPremiumLevels: () => request('/v1/content/levels/all'),

  // Subscription
  getSubscription: () => request('/v1/subscription'),
  initiateUpgrade: () =>
    request('/v1/subscription/upgrade', { method: 'POST' }),
  cancelSubscription: () =>
    request('/v1/subscription/cancel', { method: 'POST' }),
  simulateWebhookSettlement: (orderId) =>
    request('/v1/webhook/payment', {
      method: 'POST',
      body: JSON.stringify({
        order_id: orderId,
        transaction_status: 'settlement',
        transaction_id: `SIM-${Date.now()}`,
      }),
    }),

  // Admin CMS
  adminGetStats: () => request('/v1/admin/stats'),
  adminListLevels: () => request('/v1/admin/levels'),
  adminListLevelVersions: (id) => request(`/v1/admin/levels/${id}/versions`),
  adminCreateLevel: (payload) =>
    request('/v1/admin/levels', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  adminUpdateLevel: (id, payload) =>
    request(`/v1/admin/levels/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  adminPublishLevel: (id) =>
    request(`/v1/admin/levels/${id}/publish`, { method: 'POST' }),
  adminUnpublishLevel: (id) =>
    request(`/v1/admin/levels/${id}/unpublish`, { method: 'POST' }),
  adminRollbackLevel: (id, version) =>
    request(`/v1/admin/levels/${id}/rollback`, {
      method: 'POST',
      body: JSON.stringify({ version }),
    }),
  adminDeleteLevel: (id) =>
    request(`/v1/admin/levels/${id}`, { method: 'DELETE' }),
}
