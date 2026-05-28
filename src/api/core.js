/**
 * core.js — fetch wrapper for the Django backend (SimpleJWT).
 * Mirrors archi-tinder's client: Bearer access token from localStorage,
 * auto-refresh on 401 via /auth/token/refresh/.
 *
 * Base URL precedence: VITE_API_BASE_URL env → deployed Railway backend.
 * (Set VITE_API_BASE_URL=http://localhost:8001/api/v1 to hit a local Django.)
 */
const BASE =
  import.meta.env.VITE_API_BASE_URL ||
  'https://archi-tinder.up.railway.app/api/v1'

const ACCESS_KEY = 'archithon_access'
const REFRESH_KEY = 'archithon_refresh'

export const getAccess = () => localStorage.getItem(ACCESS_KEY)
export const getRefresh = () => localStorage.getItem(REFRESH_KEY)
export const setTokens = ({ access, refresh }) => {
  if (access) localStorage.setItem(ACCESS_KEY, access)
  if (refresh) localStorage.setItem(REFRESH_KEY, refresh)
}
export const clearTokens = () => {
  localStorage.removeItem(ACCESS_KEY)
  localStorage.removeItem(REFRESH_KEY)
}

async function refreshAccess() {
  const refresh = getRefresh()
  if (!refresh) return false
  const res = await fetch(`${BASE}/auth/token/refresh/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refresh }),
  })
  if (!res.ok) { clearTokens(); return false }
  const data = await res.json()
  setTokens({ access: data.access })
  return true
}

export async function callApi(method, path, body, _retried = false) {
  const access = getAccess()
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(access ? { Authorization: `Bearer ${access}` } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  })

  if (res.status === 401 && !_retried && (await refreshAccess())) {
    return callApi(method, path, body, true)
  }
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw Object.assign(new Error(err.detail || err.message || 'API error'), {
      status: res.status, data: err,
    })
  }
  if (res.status === 204) return null
  return res.json()
}
