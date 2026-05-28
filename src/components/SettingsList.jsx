const ROWS = [
  { key: 'edit', label: '프로필 편집', hint: '정보 수정' },
  { key: 'theme', label: '테마 설정', hint: '색상 · 글꼴' },
  { key: 'account', label: '계정', hint: '아이디 · 이메일' },
  { key: 'notifications', label: '알림', hint: '' },
  { key: 'more', label: '그 외', hint: '버전 · 약관 · 오픈소스' },
]

export default function SettingsList({ onSelect }) {
  return (
    <div style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>
      {ROWS.map((r) => (
        <button
          key={r.key}
          type="button"
          onClick={() => onSelect?.(r.key)}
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
          <span style={{ flex: 1, fontWeight: 500 }}>{r.label}</span>
          {r.hint && <span style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>{r.hint}</span>}
          <span style={{ color: 'var(--color-text-dim)', fontSize: 18, lineHeight: 1 }}>›</span>
        </button>
      ))}
    </div>
  )
}
