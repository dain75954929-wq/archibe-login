import { useState } from 'react'
import { THEMES, getTheme, applyTheme } from '../themes.js'
import { useT } from '../i18n.js'

/* Visual theme swatch — shows the theme's background + point (accent) colors
   instead of describing it in words (design.md §5.2). Selecting applies it live. */
function Swatch({ theme, selected, onSelect }) {
  return (
    <button
      type="button"
      onClick={() => onSelect(theme.id)}
      title={theme.name}
      style={{ padding: 0, background: 'transparent', border: 0, cursor: 'pointer' }}
    >
      {/* preview tile: filled with the theme bg, point colors as dots + text sample */}
      <div style={{
        position: 'relative', height: 72, borderRadius: 'var(--radius-md)',
        background: theme.bg,
        border: selected ? '2px solid var(--color-accent-1)' : '1px solid var(--color-border)',
        boxShadow: selected ? '0 0 0 3px color-mix(in srgb, var(--color-accent-1) 22%, transparent)' : 'none',
        padding: 14, display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
        transition: 'box-shadow var(--motion-fast) var(--ease)',
      }}>
        <span style={{ fontSize: 15, fontWeight: 700, color: theme.text, lineHeight: 1 }}>Aa</span>
        <div style={{ display: 'flex', gap: 6 }}>
          {theme.accents.map((c, i) => (
            <span key={i} style={{ width: 14, height: 14, borderRadius: '50%', background: c, boxShadow: 'inset 0 0 0 1px rgba(127,127,127,0.25)' }} />
          ))}
        </div>
      </div>
    </button>
  )
}

function Group({ label, themes, current, onSelect }) {
  return (
    <div style={{ marginBottom: 20 }}>
      <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: 'var(--ls-caps)', color: 'var(--color-text-muted)', textTransform: 'uppercase', marginBottom: 10, padding: '0 2px' }}>{label}</div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        {themes.map((t) => <Swatch key={t.id} theme={t} selected={current === t.id} onSelect={onSelect} />)}
      </div>
    </div>
  )
}

export default function ThemePicker() {
  const t = useT()
  const [current, setCurrent] = useState(getTheme())
  const select = (id) => { applyTheme(id); setCurrent(id) }
  return <Group label={t('theme.section.color')} themes={THEMES} current={current} onSelect={select} />
}
