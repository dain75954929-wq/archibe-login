import { LANGS, applyLang, useT, getLang } from '../i18n.js'

/* Language picker — mirrors FontPicker visually. Each tile shows the
   language NAME in its own script (한국어 in Hangul, ENGLISH in Latin
   uppercase) so the label itself previews what the toggle will become. */
function LangTile({ lang, selected, onSelect }) {
  return (
    <button
      type="button"
      onClick={() => onSelect(lang.id)}
      title={lang.name}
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
        <span style={{
          fontSize: 18, fontWeight: 600,
          letterSpacing: lang.id === 'en' ? '0.16em' : '0.04em',
          color: 'var(--color-text)',
        }}>
          {lang.preview}
        </span>
      </div>
    </button>
  )
}

export default function LanguagePicker() {
  const t = useT()
  const current = getLang()
  return (
    <div>
      <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: 'var(--ls-caps)', color: 'var(--color-text-muted)', textTransform: 'uppercase', marginBottom: 10, padding: '0 2px' }}>
        {t('theme.section.lang')}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        {LANGS.map((l) => (
          <LangTile key={l.id} lang={l} selected={current === l.id} onSelect={applyLang} />
        ))}
      </div>
    </div>
  )
}
