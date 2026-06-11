# ArchiBe · Profile (standalone React module)

The Profile tab, built as real frontend code (React 18 + Vite) so it can be
dropped into `archi-tinder` / `archithon-app` later. Same conventions as those
apps: **inline styles + CSS-variable tokens** (`var(--color-*)`), a `callApi`
fetch wrapper with JWT, and an API layer that falls back to mock data.

## 스코프 — 모바일 기준

이 모듈은 **모바일 폼팩터 기준으로만** 기능을 구현합니다. (`max-width: 460px` 단일 컬럼 셸,
sticky glassmorphic 헤더, 한 화면 한 작업.) 데스크탑/태블릿 레이아웃은 추후 별도 작업으로
분리하고, 그 전까지는 기능 추가·디자인 변경 모두 모바일을 우선합니다.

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

> Mock 상태에서 한 편집(`avatar_url`, 이름, 역할, 소속, 추가 항목 등)은
> `localStorage.archibe_mock_me` 에 누적 저장되어 새로고침에도 유지됩니다.
> `USE_MOCK = false`로 전환하면 실제 백엔드 응답이 우선합니다.

## 각 버튼 기능 (모바일)

화면별로 정리. (`(placeholder)` = UI만 있고 실제 동작은 추후 구현)

> 📑 더 자세한 화면별 버튼 카탈로그 + 이동 맵은 [`docs/SCREENS.md`](docs/SCREENS.md) 참고.

### Profile 메인
| 요소 | 기능 |
|---|---|
| **프로필 사진 (아바타)** | 탭 → 모바일 네이티브 카메라/갤러리 picker. 선택한 이미지는 256×256 정사각으로 리사이즈·JPEG 인코딩되어 즉시 hero에 반영. mock 저장(`updateMyProfile({avatar_url})`)으로 새로고침 후 유지. 우하단 카메라 배지 = 탭 가능 표시. |
| **⇪ 공유 아이콘 (헤더)** | 명함 화면(share)으로 이동. |
| **⚙ 설정 아이콘 (헤더)** | 설정 화면(settings)으로 이동. |
| **보드 수치 셀** | (placeholder) — 추후 보드 섹션으로 부드러운 스크롤. |
| **팔로워 수치 셀** | 팔로워 리스트 화면으로 이동. |
| **팔로잉 수치 셀** | 팔로잉 리스트 화면으로 이동. |
| **+ 프로젝트 업로드 (Primary CTA)** | (placeholder) — 추후 업로드 플로우. |
| **보드 카드 본체** | (placeholder) — 추후 보드 상세. |
| **공개/비공개 pill (보드 우상단)** | 공개 ↔ 비공개 즉시 토글. mock은 로컬, 실제 백엔드 매핑은 `setBoardVisibility(id, value)` → `PATCH /boards/<id>/`. |

### 프로필 공유 (Share)
| 요소 | 기능 |
|---|---|
| **← 뒤로** | Profile 메인으로 복귀 (nav 스택 pop). |
| **✎ 명함 수정 아이콘 (헤더)** | 명함 수정(추가 항목 포함) 모드로 진입. |
| **명함 카드 (탭)** | 3D rotateY flip — 앞면 ↔ 뒷면 전환. |

### 팔로잉 / 팔로워
| 요소 | 기능 |
|---|---|
| **← 뒤로** | Profile 메인으로 복귀. |
| **유저 행** | (placeholder) — 추후 해당 유저의 `/user/:id` 라우트로 이동. 현재는 콘솔 로그. |

### 설정
| 요소 | 기능 |
|---|---|
| **← 뒤로** | Profile 메인으로 복귀. |
| **프로필 편집** | 정보 수정 화면 (이름·역할·소속만, **추가 항목 없음**). |
| **테마 설정** | 색상 · 글꼴 · 언어 선택 화면. hint: `색상 · 글꼴 · 언어`. |
| **계정** | 계정 화면 진입. 사용자 ID·이메일 변경 + 비밀번호 변경. 저장 시 hero·명함의 핸들에 즉시 반영. |
| **알림** | 5개 카테고리(소셜·내 보드·계정 보안·추천·마케팅) × 푸시·이메일 토글. 변경 즉시 저장. 보안은 잠금(항상 ON). |
| **그 외** | (placeholder) — 버전·약관·오픈소스. |

### 테마 설정
| 요소 | 기능 |
|---|---|
| **← 뒤로** | 설정으로 복귀. |
| **색상 스와치 × 4** | design.md 4테마(GitHub Light · Ayu Light · GitHub Dark · SynthWave '84) 중 선택. 즉시 `<html data-theme>` 변경 → 전체 UI 반영. `localStorage.archibe_theme` 영속. |
| **글꼴 타일 × 2** | design.md 2폰트(IBM Plex Sans KR · Noto Serif KR) 중 선택. 미리보기는 "ARCHIBE" 글자. 즉시 `--font-stack` 변경. `localStorage.archibe_font` 영속. |
| **언어 타일 × 2** | `한국어` / `ENGLISH` 중 선택. `<html lang>` 변경 + `localStorage.archibe_lang` 영속. `src/i18n.js`의 사전을 통해 모든 UI 문자열이 즉시 한↔영 전환 (저장 버튼 없이 fire-and-forget). |

### 알림 (Settings → 알림)
| 요소 | 기능 |
|---|---|
| **← 뒤로** | 설정으로 복귀. |
| **카테고리 × 2 토글 (5개)** | 푸시 / 이메일 채널을 각각 on/off. 변경 즉시 `updateNotificationPrefs(prefs)` 호출 (mock 영속). 카테고리: **소셜 활동**(팔로우·좋아요·댓글·멘션) · **내 보드·프로젝트**(저장·공유·초대·추천 노출) · **계정 보안**(새 기기 로그인 등 — 잠금, 항상 ON) · **추천·트렌드**(개인화 추천·주간 다이제스트) · **마케팅·이벤트**(프로모션, 기본 OFF). 백엔드 매핑: `PATCH /users/me/ { notifications: {...} }` 또는 전용 `PATCH /users/me/notifications/`. |

### 계정 (Settings → 계정)
| 요소 | 기능 |
|---|---|
| **← 뒤로** | 설정으로 복귀. |
| **저장 (헤더 우측)** | username + email 함께 `PATCH /users/me/` (mock 영속) 후 뒤로. hero·명함 핸들에 즉시 반영. |
| **사용자 ID (Username)** | 핸들 변경. autoComplete=`username`. |
| **이메일 (Email)** | 로그인·알림·비밀번호 재설정 주소. type=`email` · inputMode=`email`. |
| **비밀번호 변경 섹션** | 현재 / 새 / 확인 3개 입력 + 자체 `변경` 버튼. 8자 이상 + 일치 검증. `POST /auth/password/change/ { current_password, new_password }`로 매핑 (백엔드 실제 endpoint와 path 확인 필요). mock에선 입력 검증만 통과시키고 성공 응답. |

### 프로필 편집 (Settings → 프로필 편집)
| 요소 | 기능 |
|---|---|
| **← 뒤로** | 설정으로 복귀. |
| **저장 (헤더 우측)** | draft 적용 → mock/`PATCH /users/me/` 후 뒤로. |
| **이름 / 역할 / 소속 입력** | 실시간 draft 갱신. 저장 시 hero·명함 양쪽 반영. |

### 명함 수정 (Share 화면의 ✎ 진입)
| 요소 | 기능 |
|---|---|
| **← 뒤로** | 공유 화면으로 복귀. |
| **저장 (헤더 우측)** | draft 적용 후 뒤로. |
| **이름 / 역할 / 소속** | 프로필 편집과 동일. |
| **+ Instagram / + 포트폴리오 URL / + 이메일 / + 직접 추가 (칩)** | 클릭 시 해당 타입의 추가 항목 행이 즉시 생성되고 입력 포커스. 값 입력은 명함 앞면 하단에 실시간 반영. |
| **× 삭제 (추가 항목 행)** | 항목 제거. |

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
    EditCardForm.jsx   edit name/role/affiliation + 추가 항목 (showItems prop)
    ThemePicker.jsx    color theme swatches (design.md 4 themes)
    FontPicker.jsx     font swatches with ARCHIBE preview (design.md 2 fonts)
    icons.jsx          stroke-1.5 SVG icon set (design.md §8.12)
  pages/
    ProfilePage.jsx    hero + avatar change + stats + upload + boards + sub-views
  themes.js            theme + font catalogs + apply/get helpers
```

## Porting into archi-tinder

- Components use only `var(--color-*)` tokens + inline styles → drop into
  `frontend/src/components/profile/` and `frontend/src/pages/`.
- Replace this module's `core.js`/`profiles.js` with archi-tinder's existing
  `src/api/` client; the function names/shapes are aligned.
- Sub-view navigation here is local state; in archi-tinder it can become routes.

> Boards currently render the **Magazine** variant. Ledger / Photo-strip / Index
> variants exist in the design preview and can be ported as additional renderers.
