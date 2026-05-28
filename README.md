# ArchiBe · Profile (standalone React module)

The Profile tab, built as real frontend code (React 18 + Vite) so it can be
dropped into `archi-tinder` / `archithon-app` later. Same conventions as those
apps: **inline styles + CSS-variable tokens** (`var(--color-*)`), a `callApi`
fetch wrapper with JWT, and an API layer that falls back to mock data.

## Run

```bash
npm install
npm run dev        # http://localhost:5175
```

Runs with **mock data** out of the box (no backend needed).

## Connect the real backend

1. `src/api/profiles.js` → set `USE_MOCK = false`.
2. (optional) point at a local Django: create `.env` with
   `VITE_API_BASE_URL=http://localhost:8001/api/v1`
   (default is the deployed Railway backend).
3. Auth: `core.js` reads the JWT access token from `localStorage.archithon_access`
   and auto-refreshes via `/auth/token/refresh/`. Log in elsewhere to populate it,
   or set it manually for testing.

## Structure

```
src/
  api/
    core.js        callApi (Bearer JWT + 401 refresh, configurable base URL)
    profiles.js    getMyProfile / updateMyProfile / getBoards / getFollowing / getFollowers
    mock.js        placeholder data (field names mirror the Django shapes)
  components/
    BusinessCard.jsx   front/back flip card + QR (always white paper)
    FakeQr.jsx         inline-SVG placeholder QR (swap for a real QR lib)
    BoardList.jsx      magazine board cards + 공개/비공개 toggle
    FollowList.jsx     following / followers list rows
    SettingsList.jsx   settings rows
    EditCardForm.jsx   edit name/role/affiliation + 추가 항목
    icons.jsx          stroke-1.5 SVG icon set (design.md §8.12)
  pages/
    ProfilePage.jsx    hero + stats + upload + boards, with sub-view navigation
```

## Porting into archi-tinder

- Components use only `var(--color-*)` tokens + inline styles → drop into
  `frontend/src/components/profile/` and `frontend/src/pages/`.
- Replace this module's `core.js`/`profiles.js` with archi-tinder's existing
  `src/api/` client; the function names/shapes are aligned.
- Sub-view navigation here is local state; in archi-tinder it can become routes.

> Boards currently render the **Magazine** variant. Ledger / Photo-strip / Index
> variants exist in the design preview and can be ported as additional renderers.
