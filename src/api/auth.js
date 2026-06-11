/**
 * auth.js — authentication data access (login / register / social / logout).
 *
 * Mirrors profiles.js: USE_MOCK toggle, callApi for the real Django backend,
 * and core.js token persistence (localStorage Bearer + auto-refresh).
 *
 * Endpoint mapping (verified against hongikarchi/archi-tinder
 *   backend/apps/accounts/urls.py + views/auth.py):
 *   login        → POST /auth/login/          { handle, password }      → { access, refresh, user }
 *   register     → POST /auth/register/       { handle, password, display_name? }
 *   socialLogin  → POST /auth/social/google/  { code }
 *   guestLogin   → POST /auth/guest/          { display_name, onboarding_role, consent_accepted, consent_policy_version }
 *   logout       → POST /auth/logout/         { refresh }
 *   getMe        → GET  /auth/me/
 */
import { callApi, setTokens, clearTokens, getRefresh } from './core.js'
import { MOCK_ME } from './mock.js'

/* Keep this in lockstep with profiles.js USE_MOCK so the whole app runs with
   or without a backend in one switch. */
export const USE_MOCK = true

const clone = (x) => JSON.parse(JSON.stringify(x))

/* A throwaway token pair for mock mode — just needs to be a non-empty string
   so core.js attaches an Authorization header and the app reads as "logged in". */
const MOCK_TOKENS = { access: 'mock-access-token', refresh: 'mock-refresh-token' }

/**
 * Log in with handle (or email) + password.
 * Returns the user object; tokens are stored as a side effect.
 */
export async function login(handle, password) {
  clearTokens()  // drop stale tokens so a bad header isn't sent
  if (USE_MOCK) {
    if (!handle?.trim() || !password) throw new Error('아이디와 비밀번호를 입력해주세요.')
    setTokens(MOCK_TOKENS)
    return { ...clone(MOCK_ME), username: handle.trim() }
  }
  const data = await callApi('POST', '/auth/login/', { handle, password })
  setTokens({ access: data.access, refresh: data.refresh })
  return data.user
}

/**
 * Register a new account with handle + password (+ optional display name).
 * Logs the user in (stores tokens) on success.
 */
export async function register(handle, password, displayName) {
  clearTokens()
  if (USE_MOCK) {
    if (!handle?.trim() || !password) throw new Error('아이디와 비밀번호를 입력해주세요.')
    setTokens(MOCK_TOKENS)
    return { ...clone(MOCK_ME), username: handle.trim(), display_name: displayName?.trim() || handle.trim() }
  }
  const body = { handle, password }
  if (displayName?.trim()) body.display_name = displayName.trim()
  const data = await callApi('POST', '/auth/register/', body)
  setTokens({ access: data.access, refresh: data.refresh })
  return data.user
}

/**
 * Exchange a Google authorization code (auth-code flow) for a backend JWT.
 * `code` comes from the Google OAuth popup; pass null/undefined in mock mode.
 */
export async function socialLogin(code, provider = 'google') {
  clearTokens()
  if (USE_MOCK) {
    setTokens(MOCK_TOKENS)
    return clone(MOCK_ME)
  }
  const data = await callApi('POST', `/auth/social/${provider}/`, { code })
  setTokens({ access: data.access, refresh: data.refresh })
  return data.user
}

/**
 * Create a guest (unverified) account.
 * payload: { display_name, onboarding_role, consent_accepted: true, consent_policy_version }
 */
export async function guestLogin(payload) {
  clearTokens()
  if (USE_MOCK) {
    setTokens(MOCK_TOKENS)
    return { ...clone(MOCK_ME), display_name: payload?.display_name || 'Guest', is_guest: true }
  }
  const data = await callApi('POST', '/auth/guest/', payload)
  setTokens({ access: data.access, refresh: data.refresh })
  return data.user
}

/** Fetch the authenticated user's own profile (same shape as login's user). */
export async function getMe() {
  if (USE_MOCK) return clone(MOCK_ME)
  return callApi('GET', '/auth/me/')
}

/** Log out — blacklist the refresh token server-side, then clear local tokens. */
export async function logout() {
  const refresh = getRefresh()
  if (!USE_MOCK && refresh) {
    try { await callApi('POST', '/auth/logout/', { refresh }) }
    catch (err) { console.error('[auth] logout error (ignoring):', err) }
  }
  clearTokens()
}
