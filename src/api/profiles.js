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

export const USE_MOCK = true

const clone = (x) => JSON.parse(JSON.stringify(x))

export async function getMyProfile() {
  if (USE_MOCK) return clone(MOCK_ME)
  return callApi('GET', '/auth/me/')
}

export async function updateMyProfile(patch) {
  if (USE_MOCK) return { ...clone(MOCK_ME), ...patch }
  return callApi('PATCH', '/users/me/', patch)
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
