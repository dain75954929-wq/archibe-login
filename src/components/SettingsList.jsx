import { useT } from '../i18n.js'

const ROW_KEYS = ['edit', 'theme', 'account', 'notifications', 'more']

export default function SettingsList({ onSelect }) {
  const t = useT()
  return (
    <div style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>
      {ROW_KEYS.map((key) => {
        const label = t(`settings.row.${key}`)
        const hint  = t(`settings.row.${key}.hint`)
        return (
          <button
            key={key}
            type="button"
            onClick={() => onSelect?.(key)}
            style={{
              width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12,
              padding: '14px 16px', background: 'transparent',
              border: 0, borderBottom: '1px solid var(--color-border)',
              fontSize: 14, textAlign: 'left', color: 'var(--color-text)', cursor: 'pointer',
              transition: 'background var(--motion-fast) var(--ease)',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--color-surface-2)')}
            onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
          >
            <span style={{ flex: 1, fontWeight: 500 }}>{label}</span>
            {hint && <span style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>{hint}</span>}
            <span style={{ color: 'var(--color-text-dim)', fontSize: 18, lineHeight: 1 }}>›</span>
          </button>
        )
      })}
    </div>
  )
}
