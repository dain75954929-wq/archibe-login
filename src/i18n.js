/**
 * i18n.js — string catalog + applyLang / useT hook.
 *
 * Mirrors the theme/font module: localStorage-persisted, subscribers
 * notified on change, top-level component (ProfilePage) calls useT()
 * so the whole sub-tree re-renders when the user toggles language.
 *
 * Dictionary keys are namespaced (`section.thing.subkey`). Add new
 * strings to BOTH ko and en — fallback to ko if a key is missing in en.
 *
 * Param substitution: `t('follow.count', { n: 12 })` → "12명" / "12 people".
 */
import { useSyncExternalStore } from 'react'

export const LANGS = [
  { id: 'ko', name: '한국어',  preview: '한국어'  },
  { id: 'en', name: 'English', preview: 'ENGLISH' },
]

const STRINGS = {
  ko: {
    /* common */
    'common.back':           '뒤로',
    'common.save':           '저장',
    'common.delete':         '삭제',
    'common.loading':        '불러오는 중…',
    'common.more':           '더보기',

    /* profile (main) */
    'profile.title':            'Profile',
    'profile.share':            '프로필 공유',
    'profile.settings':         '설정',
    'profile.avatar.change':    '프로필 사진 변경',
    'profile.upload':           '프로젝트 업로드',
    'profile.stats.boards':     '보드',
    'profile.stats.followers':  '팔로워',
    'profile.stats.following':  '팔로잉',
    'profile.section.boards':   '보드',

    /* share */
    'share.title':       '프로필 공유',
    'share.editCard':    '명함 수정',
    'share.caption':     '카드를 누르면 뒤집어집니다 · QR을 스캔하면 프로필이 열립니다.',

    /* follow lists */
    'follow.following.title':    '팔로잉',
    'follow.followers.title':    '팔로워',
    'follow.count':              '{n}명',
    'follow.empty.following':    '아직 팔로우하는 유저가 없습니다.',
    'follow.empty.followers':    '아직 팔로워가 없습니다.',
    'follow.boardCount':         '보드 {n}',

    /* settings list */
    'settings.title':                 '설정',
    'settings.row.edit':              '프로필 편집',
    'settings.row.edit.hint':         '정보 수정',
    'settings.row.theme':             '테마 설정',
    'settings.row.theme.hint':        '색상 · 글꼴 · 언어',
    'settings.row.account':           '계정',
    'settings.row.account.hint':      '아이디 · 이메일',
    'settings.row.notifications':     '알림',
    'settings.row.notifications.hint': '',
    'settings.row.more':              '그 외',
    'settings.row.more.hint':         '버전 · 약관 · 오픈소스',

    /* theme view */
    'theme.title':           '테마 설정',
    'theme.description':     '색상, 글꼴, 언어를 고르세요. 선택 즉시 적용됩니다.',
    'theme.section.color':   '색상',
    'theme.section.font':    '글꼴',
    'theme.section.lang':    '언어',

    /* account */
    'account.title':                 '계정',
    'account.section.basic':         '기본 정보',
    'account.username':              '사용자 ID (Username)',
    'account.username.hint':         '다른 사용자가 나를 찾을 때 쓰는 고유 핸들입니다.',
    'account.email':                 '이메일 (Email)',
    'account.email.hint':            '로그인·알림·비밀번호 재설정에 사용됩니다.',
    'account.section.password':      '비밀번호 변경',
    'account.password.current':      '현재 비밀번호',
    'account.password.new':          '새 비밀번호',
    'account.password.new.hint':     '8자 이상 입력합니다.',
    'account.password.confirm':      '새 비밀번호 확인',
    'account.password.submit':       '비밀번호 변경',
    'account.password.error.mismatch': '새 비밀번호가 일치하지 않습니다.',
    'account.password.pending':      '변경 중…',
    'account.password.success':      '비밀번호가 변경되었습니다.',
    'account.password.fail':         '변경에 실패했습니다.',
    'account.password.error.tooShort': '새 비밀번호는 8자 이상이어야 합니다.',
    'account.password.error.noCurrent': '현재 비밀번호를 입력해주세요.',
    'account.section.session':       '세션',
    'account.logout':                '로그아웃',
    'account.logout.hint':           '이 기기에서 로그아웃합니다.',

    /* edit card / edit profile */
    'edit.card.title':           '명함 수정',
    'edit.profile.title':        '프로필 편집',
    'edit.card.description':     '명함에 표시될 정보를 수정합니다. QR이 가리키는 프로필 URL은 변경되지 않습니다.',
    'edit.profile.description':  '프로필 기본 정보를 수정합니다.',
    'edit.field.name':           '이름 (Display name)',
    'edit.field.role':           '역할 (Role)',
    'edit.field.role.placeholder': 'Architecture Student',
    'edit.field.affiliation':    '소속 (Affiliation)',
    'edit.field.affiliation.placeholder': 'Korea University',
    'edit.items.title':          '추가 항목',
    'edit.items.subtitle':       'SNS · 포트폴리오 · 이메일 등',
    'edit.items.add.instagram':  'Instagram',
    'edit.items.add.portfolio':  '포트폴리오 URL',
    'edit.items.add.email':      '이메일',
    'edit.items.add.custom':     '직접 추가',
    'edit.items.type.instagram': 'Instagram',
    'edit.items.type.portfolio': 'Portfolio',
    'edit.items.type.email':     'Email',
    'edit.items.type.custom':    'Link',
    'edit.items.placeholder.instagram': '@handle',
    'edit.items.placeholder.portfolio': 'yoursite.com',
    'edit.items.placeholder.email':     'you@email.com',
    'edit.items.placeholder.custom':    '내용 입력',

    /* notifications */
    'notif.title':                  '알림',
    'notif.description':            '각 카테고리마다 푸시와 이메일을 따로 켜고 끌 수 있습니다. 변경 즉시 저장됩니다.',
    'notif.channel.push':           '푸시',
    'notif.channel.email':          '이메일',
    'notif.cat.social':             '소셜 활동',
    'notif.cat.social.hint':        '팔로우 · 좋아요 · 댓글 · 멘션',
    'notif.cat.content':            '내 보드 · 프로젝트',
    'notif.cat.content.hint':       '저장 · 공유 · 초대 · 추천 노출',
    'notif.cat.security':           '계정 보안',
    'notif.cat.security.hint':      '새 기기 로그인 · 비밀번호 변경',
    'notif.cat.recommend':          '추천 · 트렌드',
    'notif.cat.recommend.hint':     '개인화 추천 · 주간 다이제스트',
    'notif.cat.marketing':          '마케팅 · 이벤트',
    'notif.cat.marketing.hint':     '프로모션 안내',
    'notif.locked.notice':          '보안 알림은 계정 보호를 위해 항상 켜집니다.',

    /* boards */
    'board.public':              '공개',
    'board.private':             '비공개',
    'board.projects.suffix':     'Projects',

    /* login */
    'login.tagline':             '스와이프로 나만의 취향을 찾아보세요',
    'login.mode.login':          '로그인',
    'login.mode.register':       '회원가입',
    'login.field.handle':        '아이디 (Username)',
    'login.field.handle.placeholder': 'dain_architect',
    'login.field.password':      '비밀번호',
    'login.field.password.placeholder': '••••••••',
    'login.field.password.hint': '8자 이상 입력합니다.',
    'login.field.passwordConfirm': '비밀번호 확인',
    'login.field.passwordConfirm.placeholder': '••••••••',
    'login.field.name':          '이름 (선택)',
    'login.field.name.placeholder': '홍길동',
    'login.submit.login':        '로그인',
    'login.submit.register':     '회원가입',
    'login.divider':             '또는',
    'login.google':              'Google로 계속하기',
    'login.guest':               '게스트로 둘러보기',
    'login.switch.toRegister':   '계정이 없으신가요? 회원가입',
    'login.switch.toLogin':      '이미 계정이 있으신가요? 로그인',
    'login.error.required':      '아이디와 비밀번호를 입력해주세요.',
    'login.error.tooShort':      '비밀번호는 8자 이상이어야 합니다.',
    'login.error.login':         '로그인에 실패했습니다.',
    'login.error.register':      '회원가입에 실패했습니다.',
    'login.error.google':        'Google 로그인에 실패했습니다.',
    'login.error.mismatch':      '비밀번호가 일치하지 않습니다.',
    'login.choice.eyebrow':      '첫 카드',
    'login.choice.title':        '처음 오셨나요?',
    'login.choice.hint':         '카드를 좌우로 밀어 선택하세요.',
    'login.choice.left':         '로그인',
    'login.choice.left.sub':     '왼쪽으로 밀기',
    'login.choice.right':        '회원가입',
    'login.choice.right.sub':    '오른쪽으로 밀기',
    'login.back':                '뒤로',
    'login.caption.choice':      '스와이프하여 로그인 또는 회원가입',
    'login.caption.login':       '아이디 · 비밀번호로 로그인',
    'login.caption.register':    '아이디 · 비밀번호로 회원가입',
    'login.intro.eyebrow':       '시작하기 전에',
    'login.intro.title':         '스와이프로 움직여요',
    'login.intro.body':          '카드를 좌우로 밀어 선택해요.',
    'login.intro.cta':           '이해했어요',
  },
  en: {
    /* common */
    'common.back':           'Back',
    'common.save':           'Save',
    'common.delete':         'Delete',
    'common.loading':        'Loading…',
    'common.more':           'More',

    /* profile (main) */
    'profile.title':            'Profile',
    'profile.share':            'Share profile',
    'profile.settings':         'Settings',
    'profile.avatar.change':    'Change profile photo',
    'profile.upload':           'Upload project',
    'profile.stats.boards':     'Boards',
    'profile.stats.followers':  'Followers',
    'profile.stats.following':  'Following',
    'profile.section.boards':   'Boards',

    /* share */
    'share.title':       'Share profile',
    'share.editCard':    'Edit card',
    'share.caption':     'Tap the card to flip · Scan the QR to open this profile.',

    /* follow lists */
    'follow.following.title':    'Following',
    'follow.followers.title':    'Followers',
    'follow.count':              '{n} people',
    'follow.empty.following':    'Not following anyone yet.',
    'follow.empty.followers':    'No followers yet.',
    'follow.boardCount':         '{n} boards',

    /* settings list */
    'settings.title':                 'Settings',
    'settings.row.edit':              'Edit profile',
    'settings.row.edit.hint':         'Profile info',
    'settings.row.theme':             'Appearance',
    'settings.row.theme.hint':        'Color · Font · Language',
    'settings.row.account':           'Account',
    'settings.row.account.hint':      'Username · Email',
    'settings.row.notifications':     'Notifications',
    'settings.row.notifications.hint': '',
    'settings.row.more':              'Other',
    'settings.row.more.hint':         'Version · Terms · Open source',

    /* theme view */
    'theme.title':           'Appearance',
    'theme.description':     'Pick a color, font, and language. Applied instantly.',
    'theme.section.color':   'Color',
    'theme.section.font':    'Font',
    'theme.section.lang':    'Language',

    /* account */
    'account.title':                 'Account',
    'account.section.basic':         'Basic info',
    'account.username':              'Username',
    'account.username.hint':         'Your unique handle — others use this to find you.',
    'account.email':                 'Email',
    'account.email.hint':            'Used for sign-in, notifications, and password reset.',
    'account.section.password':      'Change password',
    'account.password.current':      'Current password',
    'account.password.new':          'New password',
    'account.password.new.hint':     'At least 8 characters.',
    'account.password.confirm':      'Confirm new password',
    'account.password.submit':       'Change password',
    'account.password.error.mismatch': "New passwords don't match.",
    'account.password.pending':      'Changing…',
    'account.password.success':      'Password changed.',
    'account.password.fail':         'Failed to change password.',
    'account.password.error.tooShort': 'New password must be at least 8 characters.',
    'account.password.error.noCurrent': 'Please enter your current password.',
    'account.section.session':       'Session',
    'account.logout':                'Sign out',
    'account.logout.hint':           'Sign out on this device.',

    /* edit card / edit profile */
    'edit.card.title':           'Edit card',
    'edit.profile.title':        'Edit profile',
    'edit.card.description':     "Edit the info shown on your business card. The QR's profile URL doesn't change.",
    'edit.profile.description':  'Edit your basic profile info.',
    'edit.field.name':           'Display name',
    'edit.field.role':           'Role',
    'edit.field.role.placeholder': 'Architecture Student',
    'edit.field.affiliation':    'Affiliation',
    'edit.field.affiliation.placeholder': 'Korea University',
    'edit.items.title':          'Extra items',
    'edit.items.subtitle':       'Socials · portfolio · email · etc.',
    'edit.items.add.instagram':  'Instagram',
    'edit.items.add.portfolio':  'Portfolio URL',
    'edit.items.add.email':      'Email',
    'edit.items.add.custom':     'Custom',
    'edit.items.type.instagram': 'Instagram',
    'edit.items.type.portfolio': 'Portfolio',
    'edit.items.type.email':     'Email',
    'edit.items.type.custom':    'Link',
    'edit.items.placeholder.instagram': '@handle',
    'edit.items.placeholder.portfolio': 'yoursite.com',
    'edit.items.placeholder.email':     'you@email.com',
    'edit.items.placeholder.custom':    'Enter value',

    /* notifications */
    'notif.title':                  'Notifications',
    'notif.description':            'Toggle push and email separately for each category. Saved instantly.',
    'notif.channel.push':           'Push',
    'notif.channel.email':          'Email',
    'notif.cat.social':             'Social activity',
    'notif.cat.social.hint':        'Follows · likes · comments · mentions',
    'notif.cat.content':            'My boards · projects',
    'notif.cat.content.hint':       'Saves · shares · invites · recommendations',
    'notif.cat.security':           'Account security',
    'notif.cat.security.hint':      'New device login · password changes',
    'notif.cat.recommend':          'Recommendations · trends',
    'notif.cat.recommend.hint':     'Personalized picks · weekly digest',
    'notif.cat.marketing':          'Marketing · events',
    'notif.cat.marketing.hint':     'Promotions',
    'notif.locked.notice':          'Security alerts stay on to protect your account.',

    /* boards */
    'board.public':              'PUBLIC',
    'board.private':             'PRIVATE',
    'board.projects.suffix':     'Projects',

    /* login */
    'login.tagline':             'Start with a swipe, then tune a taste profile.',
    'login.mode.login':          'Sign in',
    'login.mode.register':       'Sign up',
    'login.field.handle':        'Username',
    'login.field.handle.placeholder': 'dain_architect',
    'login.field.password':      'Password',
    'login.field.password.placeholder': '••••••••',
    'login.field.password.hint': 'At least 8 characters.',
    'login.field.passwordConfirm': 'Confirm password',
    'login.field.passwordConfirm.placeholder': '••••••••',
    'login.field.name':          'Display name (optional)',
    'login.field.name.placeholder': 'Alex',
    'login.submit.login':        'Sign in',
    'login.submit.register':     'Create account',
    'login.divider':             'or',
    'login.google':              'Continue with Google',
    'login.guest':               'Browse as guest',
    'login.switch.toRegister':   "Don't have an account? Sign up",
    'login.switch.toLogin':      'Already have an account? Sign in',
    'login.error.required':      'Enter your username and password.',
    'login.error.tooShort':      'Password must be at least 8 characters.',
    'login.error.login':         'Sign-in failed.',
    'login.error.register':      'Sign-up failed.',
    'login.error.google':        'Google sign-in failed.',
    'login.error.mismatch':      "Passwords don't match.",
    'login.choice.eyebrow':      'First card',
    'login.choice.title':        'New here?',
    'login.choice.hint':         'Swipe the card left or right to choose.',
    'login.choice.left':         'Sign in',
    'login.choice.left.sub':     'swipe left',
    'login.choice.right':        'Sign up',
    'login.choice.right.sub':    'swipe right',
    'login.back':                'Back',
    'login.caption.choice':      'Swipe to sign in or sign up',
    'login.caption.login':       'Sign in with username · password',
    'login.caption.register':    'Sign up with username · password',
    'login.intro.eyebrow':       'Before you start',
    'login.intro.title':         'Swipe to navigate',
    'login.intro.body':          'Drag the card left or right to choose.',
    'login.intro.cta':           'Got it',
  },
}

const STORE_KEY = 'archibe_lang'
const DEFAULT_LANG = 'ko'

let currentLang = DEFAULT_LANG
const listeners = new Set()

export function getLang() {
  return currentLang
}

export function applyLang(id) {
  const next = LANGS.find((l) => l.id === id) ? id : DEFAULT_LANG
  currentLang = next
  document.documentElement.lang = next
  try { localStorage.setItem(STORE_KEY, next) } catch (_) { /* private mode */ }
  listeners.forEach((fn) => fn())
}

/* Restore persisted lang at module load — safe to call before any render. */
try {
  const stored = localStorage.getItem(STORE_KEY)
  if (stored && LANGS.find((l) => l.id === stored)) currentLang = stored
} catch (_) { /* no-op */ }
document.documentElement.lang = currentLang

export function t(key, params) {
  let s = STRINGS[currentLang]?.[key]
  if (s == null) s = STRINGS[DEFAULT_LANG]?.[key]
  if (s == null) return key
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      s = s.split(`{${k}}`).join(String(v))
    }
  }
  return s
}

/* React hook — subscribes to lang changes so the component re-renders
   on toggle. Returns the t() function for convenience:
     const t = useT(); return <h1>{t('profile.title')}</h1> */
const subscribe = (cb) => { listeners.add(cb); return () => { listeners.delete(cb) } }
const getSnapshot = () => currentLang
export function useT() {
  useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
  return t
}
