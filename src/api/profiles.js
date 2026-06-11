/**
 * profiles.js — Profile-tab data access.
 *
 * USE_MOCK = true  → returns local mock (runs with no backend).
 * USE_MOCK = false → calls the real Django endpoints via callApi.
 *
 * Endpoint mapping (when connecting the backend — verify paths against
 * hongikarchi/archi-tinder):
 *   getMyProfile   → GET   /auth/me/            (UserSerializer)
 *   updateMyProfile→ PATCH /users/me/
 *   getBoards      → GET   /users/<id>/boards/
 *   getFollowing   → GET   /users/<id>/following/
 *   getFollowers   → GET   /users/<id>/followers/
 */
import { callApi } from './core.js'
import { MOCK_ME, MOCK_FOLLOWING, MOCK_FOLLOWERS, MOCK_BOARDS } from './mock.js'
import { t } from '../i18n.js'

export const USE_MOCK = true

const clone = (x) => JSON.parse(JSON.stringify(x))

/* While USE_MOCK is on, accumulate updates (avatar_url, display_name, items, …)
   into localStorage so they survive a reload. Wiped automatically when the
   real backend is connected. */
const LS_PATCH = 'archibe_mock_me'
const readPatch = () => { try { return JSON.parse(localStorage.getItem(LS_PATCH) || '{}') } catch { return {} } }
const writePatch = (p) => localStorage.setItem(LS_PATCH, JSON.stringify(p))

export async function getMyProfile() {
  if (USE_MOCK) return { ...clone(MOCK_ME), ...readPatch() }
  return callApi('GET', '/auth/me/')
}

export async function updateMyProfile(patch) {
  if (USE_MOCK) {
    const merged = { ...readPatch(), ...patch }
    writePatch(merged)
    return { ...clone(MOCK_ME), ...merged }
  }
  return callApi('PATCH', '/users/me/', patch)
}

/**
 * Update notification preferences.
 *
 * `patch` is the FULL preferences object — { social: { push, email }, content: {...}, ... }
 * (UI sends the merged result so backend doesn't need partial-merge logic).
 *
 * Backend mapping (verify against archi-tinder):
 *   PATCH /users/me/  { notifications: {...} }     ← if it's a nested field on UserProfile
 *   PATCH /users/me/notifications/  {...}           ← if exposed as a dedicated endpoint
 * Currently we pipe through updateMyProfile so the mock LS_PATCH persists it
 * the same way as other profile fields.
 */
export async function updateNotificationPrefs(prefs) {
  return updateMyProfile({ notifications: prefs })
}

export async function getBoards(userId) {
  if (USE_MOCK) return clone(MOCK_BOARDS)
  return callApi('GET', `/users/${userId}/boards/`)
}

export async function getFollowing(userId) {
  if (USE_MOCK) return clone(MOCK_FOLLOWING)
  return callApi('GET', `/users/${userId}/following/`)
}

export async function getFollowers(userId) {
  if (USE_MOCK) return clone(MOCK_FOLLOWERS)
  return callApi('GET', `/users/${userId}/followers/`)
}

export async function setBoardVisibility(boardId, visibility) {
  if (USE_MOCK) return { id: boardId, visibility }
  return callApi('PATCH', `/boards/${boardId}/`, { visibility })
}

/**
 * Change password.
 *
 * Backend mapping (verify against archi-tinder when wiring):
 *   POST /auth/password/change/  { current_password, new_password }
 * SimpleJWT alone doesn't ship this endpoint — the backend probably
 * exposes it through dj-rest-auth / djoser / a custom view. Adjust the
 * path here if the backend uses a different one (e.g. `/users/me/password/`).
 */
export async function changePassword({ current_password, new_password }) {
  if (!current_password) throw new Error(t('account.password.error.noCurrent'))
  if (!new_password || new_password.length < 8) throw new Error(t('account.password.error.tooShort'))
  if (USE_MOCK) {
    /* Mock can't actually verify the current password — pretend success
       so the UI flow can be tested. Real verification happens server-side. */
    return { detail: 'password changed (mock)' }
  }
  return callApi('POST', '/auth/password/change/', { current_password, new_password })
}
