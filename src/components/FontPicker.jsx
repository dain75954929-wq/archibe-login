import { useState } from 'react'
import { FONTS, getFont, applyFont } from '../themes.js'
import { useT } from '../i18n.js'

/* Font picker — previews each candidate font with the word "ARCHIBE"
   (design.md §6: the label itself shows the font). Selecting applies the
   app-wide --font-stack. */
function FontTile({ font, selected, onSelect }) {
  return (
    <button
      type="button"
      onClick={() => onSelect(font.id)}
      title={font.name}
      style={{ padding: 0, background: 'transparent', border: 0, cursor: 'pointer' }}
    >
      <div style={{
        height: 72, borderRadius: 'var(--radius-md)',
        background: 'var(--color-surface)',
        border: selected ? '2px solid var(--color-accent-1)' : '1px solid var(--color-border)',
        boxShadow: selected ? '0 0 0 3px color-mix(in srgb, var(--color-accent-1) 22%, transparent)' : 'none',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        transition: 'box-shadow var(--motion-fast) var(--ease)',
      }}>
        <span style={{ fontFamily: font.stack, fontSize: 20, fontWeight: 600, letterSpacing: '0.18em', color: 'var(--color-text)' }}>
          ARCHIBE
        </span>
      </div>
    </button>
  )
}

export default function FontPicker() {
  const t = useT()
  const [current, setCurrent] = useState(getFont())
  const select = (id) => { applyFont(id); setCurrent(id) }
  return (
    <div>
      <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: 'var(--ls-caps)', color: 'var(--color-text-muted)', textTransform: 'uppercase', marginBottom: 10, padding: '0 2px' }}>{t('theme.section.font')}</div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        {FONTS.map((f) => <FontTile key={f.id} font={f} selected={current === f.id} onSelect={select} />)}
      </div>
    </div>
  )
}
