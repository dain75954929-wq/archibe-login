/**
 * themes.js — the 4 color themes from design.md (§1 / §5.3).
 * Used by the theme picker for the visual swatch (bg + point colors)
 * and to set <html data-theme="..."> which drives the --color-* tokens.
 */
export const THEMES = [
  { id: 'github-light', name: 'GitHub Light',  mode: 'light', bg: '#FFFFFF', surface: '#F6F8FA', text: '#1F2328', accents: ['#0969DA', '#8250DF', '#953800'] },
  { id: 'ayu-light',    name: 'Ayu Light',     mode: 'light', bg: '#FAFAFA', surface: '#FFFFFF', text: '#5C6773', accents: ['#F29718', '#F07178', '#36A3D9'] },
  { id: 'github-dark',  name: 'GitHub Dark',   mode: 'dark',  bg: '#0D1117', surface: '#161B22', text: '#C9D1D9', accents: ['#58A6FF', '#7EE787', '#FFA657'] },
  { id: 'synthwave',    name: "SynthWave '84", mode: 'dark',  bg: '#262335', surface: '#34294F', text: '#F4EEE4', accents: ['#FF7EDB', '#FEF983', '#36ADF1'] },
]

const STORE_KEY = 'archibe_theme'
const DEFAULT_THEME = 'github-light'

export function getTheme() {
  return localStorage.getItem(STORE_KEY) || document.documentElement.dataset.theme || DEFAULT_THEME
}

function setMetaThemeColor(hex) {
  let meta = document.querySelector('meta[name="theme-color"]')
  if (!meta) {
    meta = document.createElement('meta')
    meta.setAttribute('name', 'theme-color')
    document.head.appendChild(meta)
  }
  meta.setAttribute('content', hex)
}

export function applyTheme(id) {
  const t = THEMES.find((x) => x.id === id) || THEMES[0]
  document.documentElement.dataset.theme = t.id
  localStorage.setItem(STORE_KEY, t.id)
  /* Drive the mobile browser-chrome / overscroll tint with the theme bg —
     this is what fixes the white peeking on iOS Safari when bouncing the
     document past its bounds in a dark theme. */
  setMetaThemeColor(t.bg)
}

/* ─── Fonts (design.md §2 / §6 — the two body-font candidates) ─── */
export const FONTS = [
  {
    id: 'ibm-plex',
    name: 'IBM Plex Sans KR',
    note: '기하학적 산세리프',
    stack: '"IBM Plex Sans KR", "Noto Sans KR", "Apple SD Gothic Neo", "Malgun Gothic", system-ui, -apple-system, sans-serif',
  },
  {
    id: 'noto-serif',
    name: 'Noto Serif KR',
    note: '고전 명조',
    stack: '"Noto Serif KR", "Nanum Myeongjo", "AppleMyungjo", "Batang", Georgia, serif',
  },
]

const FONT_KEY = 'archibe_font'
const DEFAULT_FONT = 'ibm-plex'

export function getFont() {
  return localStorage.getItem(FONT_KEY) || DEFAULT_FONT
}

export function applyFont(id) {
  const f = FONTS.find((x) => x.id === id) || FONTS[0]
  document.documentElement.style.setProperty('--font-stack', f.stack)
  localStorage.setItem(FONT_KEY, f.id)
}
