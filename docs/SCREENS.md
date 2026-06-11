# 화면 · 버튼 카탈로그

`archibe-profile` 모듈의 모든 화면과 각 화면의 버튼/입력 요소를 정리합니다.
모바일 폼팩터(`max-width: 460px`) 기준이며, 데스크탑 레이아웃은 별도 작업입니다.

- **이동(Nav)**: 스택 기반. 상단 헤더의 `← 뒤로`가 항상 직전 화면으로 pop.
- **컨트롤 유형 표기**: `IconBtn` · `Input` · `Toggle` · `Pill` · `NavRow` · `Tile` · `Card` · `Primary CTA` · `Text Btn`.
- **(placeholder)** = UI만 있고 실제 동작은 추후 구현.

---

## 1. 화면 이동 맵

```
Profile (main)
├── ⇪ 공유      → 프로필 공유 (share)
│                 └── ✎ 명함 수정      → 명함 수정 (edit · isCard=true)
├── ⚙ 설정      → 설정 (settings)
│                 ├── 프로필 편집      → 프로필 편집 (edit · isCard=false)
│                 ├── 테마 설정        → 테마 설정 (theme)
│                 ├── 계정             → 계정 (account)
│                 ├── 알림             → 알림 (notifications)
│                 └── 그 외            (placeholder)
├── 보드 (stat)  (placeholder — 추후 보드 섹션 스크롤)
├── 팔로워 (stat) → 팔로워 (followers)
└── 팔로잉 (stat) → 팔로잉 (following)
```

---

## 2. Profile (메인 / `view = 'main'`)

| 요소 | 유형 | 위치 | 기능 |
|---|---|---|---|
| 헤더 타이틀 `Profile` + `@username` | 텍스트 | 헤더 좌측 | — |
| ⇪ 공유 | IconBtn | 헤더 우측 1 | `share` 화면으로 push |
| ⚙ 설정 | IconBtn | 헤더 우측 2 | `settings` 화면으로 push |
| **프로필 사진 (아바타)** | Button (원형) | hero | 탭 → 숨겨진 `<input type="file" accept="image/*">` 트리거 → 모바일 카메라/갤러리 picker. 선택 이미지는 256×256 정사각 JPEG로 리사이즈 후 hero에 즉시 반영하고 `updateMyProfile({avatar_url})`로 mock 영속 |
| 카메라 배지 (아바타 우하단) | 데코 | hero | 탭 가능 표시. 아바타 버튼 안쪽 요소라 별도 핸들러 없음 |
| 보드 (수치 셀) | NavRow (Stat) | stats grid | (placeholder) `onClick={() => {}}` |
| 팔로워 (수치 셀) | NavRow (Stat) | stats grid | `followers` 화면으로 push |
| 팔로잉 (수치 셀) | NavRow (Stat) | stats grid | `following` 화면으로 push |
| **+ 프로젝트 업로드** | Primary CTA | upload block | (placeholder) `console.log('[upload]')` |
| 보드 카드 | Card | boards list | (placeholder) — 추후 보드 상세 |
| 공개/비공개 | Toggle Pill | 각 보드 카드 우상단 | 즉시 토글 + `setBoardVisibility(id, value)` 호출. mock은 로컬, 백엔드는 `PATCH /boards/<id>/` |

---

## 3. 프로필 공유 (`view = 'share'`)

| 요소 | 유형 | 위치 | 기능 |
|---|---|---|---|
| ← 뒤로 | IconBtn | 헤더 좌측 | 이전 화면(`main`)으로 pop |
| ✎ 명함 수정 | IconBtn | 헤더 우측 | `editMode = 'card'`로 세팅 후 `edit` 화면으로 push (추가 항목 노출 모드) |
| **명함 카드** | Card (탭) | body | 탭 시 3D rotateY로 앞/뒷면 전환 (always white) |
| 명함 앞면 항목들 | 텍스트 | 카드 안 | 이름·역할·소속·`@username`·추가 항목·QR — 표시만 |
| 명함 뒷면 항목들 | 텍스트 | 카드 안 | 큰 QR + 이름·소속 — 표시만 |
| 안내 캡션 | 텍스트 | 카드 하단 | "카드를 누르면 뒤집어집니다 · QR을 스캔하면 프로필이 열립니다." |

---

## 4. 팔로잉 (`view = 'following'`) / 팔로워 (`view = 'followers'`)

동일 컴포넌트(`FollowList`) 사용. 라벨·데이터만 다름.

| 요소 | 유형 | 위치 | 기능 |
|---|---|---|---|
| ← 뒤로 | IconBtn | 헤더 좌측 | `main`으로 pop |
| 헤더 sub `N명` | 텍스트 | 헤더 | 인원 수 표시 |
| **유저 행** | NavRow | 리스트 | (placeholder) — 현재는 `console.log('[nav] user', username)`. 추후 `/user/:id` 라우트로 이동 |
| 빈 상태 메시지 | 텍스트 | 리스트 비어있을 때 | "아직 팔로우하는 유저가 없습니다." / "아직 팔로워가 없습니다." |

---

## 5. 설정 (`view = 'settings'`)

`SettingsList`의 5개 NavRow.

| 라벨 | hint | 유형 | 이동 / 동작 |
|---|---|---|---|
| **프로필 편집** | 정보 수정 | NavRow | `editMode = 'profile'`로 세팅 후 `edit` push (이름·역할·소속만, 추가 항목 없음) |
| **테마 설정** | 색상 · 글꼴 · 언어 | NavRow | `theme` push |
| **계정** | 아이디 · 이메일 | NavRow | `account` push |
| **알림** | (없음) | NavRow | `notifications` push |
| **그 외** | 버전 · 약관 · 오픈소스 | NavRow | (placeholder) `console.log('[settings]', 'more')` |
| ← 뒤로 | IconBtn | `main`으로 pop |

---

## 6. 테마 설정 (`view = 'theme'`)

`ThemePicker`(색상 4종) + `FontPicker`(글꼴 2종) + `LanguagePicker`(언어 2종). 선택 즉시 적용 + `localStorage` 영속.

| 요소 | 유형 | 동작 |
|---|---|---|
| ← 뒤로 | IconBtn | `settings`로 pop |
| **GitHub Light** 스와치 | Tile | `applyTheme('github-light')` |
| **Ayu Light** 스와치 | Tile | `applyTheme('ayu-light')` |
| **GitHub Dark** 스와치 | Tile | `applyTheme('github-dark')` |
| **SynthWave '84** 스와치 | Tile | `applyTheme('synthwave')` |
| **IBM Plex Sans KR** 타일 (ARCHIBE 미리보기) | Tile | `applyFont('ibm-plex')` |
| **Noto Serif KR** 타일 (ARCHIBE 미리보기) | Tile | `applyFont('noto-serif')` |
| **한국어** 타일 | Tile | `applyLang('ko')` — `<html lang="ko">` + `localStorage.archibe_lang`, 모든 UI 즉시 한국어 |
| **ENGLISH** 타일 | Tile | `applyLang('en')` — `<html lang="en">` + `localStorage.archibe_lang`, 모든 UI 즉시 영어 |

- 선택된 항목은 강조 테두리 + 외곽 글로우.
- 테마 변경 시 `<meta name="theme-color">`도 함께 업데이트 (iOS 오버스크롤 배경 일치).
- 언어 변경은 `useT()` 훅(`useSyncExternalStore` 기반)이 ProfilePage에 구독되어 있어 전체 화면 트리가 즉시 리렌더 — 새로고침 불필요.

---

## 7. 계정 (`view = 'account'`)

`AccountForm`. 기본 정보(아이디 + 이메일)는 헤더 `저장` 1개 버튼으로 함께 PATCH, 비밀번호 변경은 자체 `변경` 버튼.

| 요소 | 유형 | 라벨/속성 | 기능 |
|---|---|---|---|
| ← 뒤로 | IconBtn | 헤더 좌측 | pop |
| **저장** | Text Btn | 헤더 우측 | draft에서 빈 값이 아닌 필드만 모아 `updateMyProfile(patch)`. 저장 후 자동 pop. hero·명함의 `@username`·이메일에 즉시 반영 |
| **사용자 ID (Username)** | Input (text) | `autoCapitalize="off"`, `autoComplete="username"` | 핸들 변경. 빈 hint: "다른 사용자가 나를 찾을 때 쓰는 고유 핸들" |
| **이메일 (Email)** | Input (email) | `type="email"`, `inputMode="email"`, `autoComplete="email"` | hint: "로그인·알림·비밀번호 재설정에 사용됩니다." |
| **현재 비밀번호** | Input (password) | `autoComplete="current-password"` | 비밀번호 변경 폼 1번 칸 |
| **새 비밀번호** | Input (password) | `autoComplete="new-password"` | hint: "8자 이상" |
| **새 비밀번호 확인** | Input (password) | `autoComplete="new-password"` | 일치 여부 검증 |
| **비밀번호 변경** | Primary CTA | section CTA | `changePassword({current_password, new_password})` 호출. 3개 칸 모두 채워야 활성화. 진행/성공/실패 상태가 버튼 위에 텍스트로 표시 |

백엔드 매핑:
- 기본 정보 → `PATCH /users/me/ { username, email }`
- 비밀번호 → `POST /auth/password/change/ { current_password, new_password }`
  (SimpleJWT 단독으로는 없는 엔드포인트 — dj-rest-auth / djoser / 커스텀 뷰 중 실제 path 확인 필요)

---

## 8. 알림 (`view = 'notifications'`)

`NotificationsForm`. 5개 카테고리 × 2채널(푸시/이메일) = 10개 토글. **저장 버튼 없음** — 토글 즉시 `updateNotificationPrefs(prefs)`로 fire-and-forget.

| 카테고리 | 푸시 | 이메일 | 기본값 (mock) | 비고 |
|---|---|---|---|---|
| **소셜 활동** (팔로우·좋아요·댓글·멘션) | Toggle | Toggle | ON / ON | — |
| **내 보드 · 프로젝트** (저장·공유·초대·추천 노출) | Toggle | Toggle | ON / ON | — |
| **계정 보안** (새 기기 로그인·비밀번호 변경) | 🔒 Toggle (잠금) | 🔒 Toggle (잠금) | ON / ON | 라벨 옆 자물쇠 아이콘. 토글 `disabled`, 항상 ON으로 강제 렌더. 하단 hint: "보안 알림은 계정 보호를 위해 항상 켜집니다." |
| **추천 · 트렌드** (개인화 추천·주간 다이제스트) | Toggle | Toggle | ON / OFF | — |
| **마케팅 · 이벤트** (프로모션 안내) | Toggle | Toggle | OFF / OFF | 옵트인 (한국 정보통신망법·GDPR — 기본 동의 OFF) |

| 요소 | 유형 | 위치 | 기능 |
|---|---|---|---|
| ← 뒤로 | IconBtn | 헤더 좌측 | `settings`로 pop |
| 안내 텍스트 | 텍스트 | body 상단 | "각 카테고리마다 푸시와 이메일을 따로 켜고 끌 수 있습니다. 변경 즉시 저장됩니다." |
| **카테고리 카드 × 5** | Card | body | 라벨 + hint + 채널 2개 + (잠금 시) 자물쇠 아이콘 + 잠금 안내 |
| **푸시 토글 / 이메일 토글** | Toggle | 각 카드 안 | 탭 시 `prefs` 전체 객체 만들어 부모 `onChange(next)` 호출 → `setUser` 낙관적 업데이트 + `updateNotificationPrefs(next)` |

백엔드 매핑:
- `PATCH /users/me/ { notifications: {...} }` ← UserProfile에 nested로
- 또는 `PATCH /users/me/notifications/ { ... }` ← 전용 엔드포인트
  (현재 코드는 `updateMyProfile`로 위임 → 첫 번째 형태로 보냄)

---

## 9. 프로필 편집 (`view = 'edit'`, `editMode = 'profile'`)

`EditCardForm` with `showItems={false}`. 명함 수정과 동일 폼이지만 **추가 항목 섹션이 숨겨짐**.

| 요소 | 유형 | 기능 |
|---|---|---|
| ← 뒤로 | IconBtn | `settings`로 pop |
| **저장** | Text Btn (헤더 우측) | draft를 `updateMyProfile(d)`로 PATCH + setUser + pop |
| **이름 (Display name)** | Input | `display_name` |
| **역할 (Role)** | Input | `role`, placeholder: 
스와이프하여 로그인 또는 가입"Architecture Student" |
| **소속 (Affiliation)** | Input | `affiliation`, placeholder: "Korea University" |

> 사용자 ID(Username)는 여기 없음 — **설정 → 계정**에서 별도 관리.

---

## 10. 명함 수정 (`view = 'edit'`, `editMode = 'card'`)

`EditCardForm` with `showItems={true}`. 프로필 편집 + 추가 항목 섹션.

| 요소 | 유형 | 기능 |
|---|---|---|
| ← 뒤로 | IconBtn | `share`로 pop |
| **저장** | Text Btn (헤더 우측) | draft(이름·역할·소속·items 포함)를 `updateMyProfile(d)`로 PATCH + pop |
| 이름 / 역할 / 소속 | Input × 3 | 프로필 편집과 동일 |
| **+ Instagram** | Chip Btn | `items`에 `{type:'instagram', placeholder:'@handle'}` 행 추가 + 새 입력에 자동 포커스 + visualViewport 리사이즈 대기 후 `scrollIntoView` |
| **+ 포트폴리오 URL** | Chip Btn | `{type:'portfolio', placeholder:'yoursite.com'}` 행 추가 (이하 동일) |
| **+ 이메일** | Chip Btn | `{type:'email', placeholder:'you@email.com'}` 행 추가 |
| **+ 직접 추가** | Chip Btn | `{type:'custom', label:'Link', placeholder:'내용 입력'}` 행 추가 |
| 추가 항목 입력 행 | Input + × Btn | 입력은 명함 앞면에 실시간 반영. × 누르면 해당 행 제거 |

UX 디테일:
- 모든 Input은 `fontSize: 16` (iOS Safari 포커스 시 자동 줌인 방지).
- 새 행 추가 시 키보드가 visualViewport를 줄인 다음 `scrollIntoView({block:'center'})` — 키보드에 가려지지 않도록 보장 (400ms fallback).

---

## 11. 헤더 공통 동작

모든 sub-view에 공통으로 적용:

| 요소 | 동작 |
|---|---|
| 헤더 컨테이너 | `position: sticky`, top 0, 반투명 + `backdrop-filter: blur(12px)`. 페이지 스크롤 시 상단 고정 |
| ← 뒤로 | 스택에서 pop. 스택이 비면 `main`으로 |
| 저장 (`account`, `edit`) | draft 적용 → `updateMyProfile` → 자동 pop |
| 화면 전환 | 로컬 상태(`view`)로만 처리. 라우터 미사용 (archi-tinder에 통합 시 라우트로 승격 가능) |

---

## 12. 영속 / 백엔드 연동 정리

- `USE_MOCK = true` (기본): 모든 편집은 `localStorage.archibe_mock_me`에 누적 저장. 새로고침 후에도 유지.
- `USE_MOCK = false`: 아래 엔드포인트 호출. archi-tinder 백엔드의 실제 path와 대조해서 필요 시 조정.

| 동작 | API 함수 | 엔드포인트 (예상) |
|---|---|---|
| 프로필 조회 | `getMyProfile()` | `GET /auth/me/` |
| 프로필 패치 (이름·역할·소속·이메일·아이디·아바타·items·notifications) | `updateMyProfile(patch)` | `PATCH /users/me/` |
| 알림 설정 | `updateNotificationPrefs(prefs)` | `PATCH /users/me/ { notifications: {...} }` (또는 전용 엔드포인트) |
| 비밀번호 변경 | `changePassword({current_password, new_password})` | `POST /auth/password/change/` |
| 보드 목록 | `getBoards(userId)` | `GET /users/<id>/boards/` |
| 팔로잉 / 팔로워 | `getFollowing(id)` / `getFollowers(id)` | `GET /users/<id>/following/` `…/followers/` |
| 보드 공개 토글 | `setBoardVisibility(id, v)` | `PATCH /boards/<id>/ { visibility }` |

JWT는 `core.js`가 `localStorage.archithon_access`에서 읽어 `Authorization: Bearer …` 자동 첨부, 401 시 `/auth/token/refresh/`로 자동 갱신.
