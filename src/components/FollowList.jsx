import { useT } from '../i18n.js'

const initials = (name) =>
  (name || '').split(/\s+/).map((w) => w[0] || '').join('').slice(0, 2).toUpperCase()

export default function FollowList({ users, onOpenUser, emptyMessage }) {
  const t = useT()
  if (!users || users.length === 0) {
    return (
      <div style={{ padding: '24px 14px', textAlign: 'center', fontSize: 13, color: 'var(--color-text-muted)' }}>
        {emptyMessage}
      </div>
    )
  }
  return (
    <div style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>
      {users.map((u) => (
        <button
          key={u.user_id}
          type="button"
          onClick={() => onOpenUser?.(u)}
          style={{
            width: '100%', display: 'flex', alignItems: 'center', gap: 12,
            padding: '12px 14px', background: 'transparent',
            border: 0, borderBottom: '1px solid var(--color-border)',
            textAlign: 'left', cursor: 'pointer', color: 'var(--color-text)',
            transition: 'background var(--motion-fast) var(--ease)',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--color-surface-2)')}
          onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
        >
          <span style={{ width: 40, height: 40, borderRadius: '50%', flexShrink: 0, background: 'linear-gradient(135deg, var(--color-accent-2), var(--color-accent-3))', color: '#fff', fontSize: 14, fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {initials(u.display_name)}
          </span>
          <span style={{ flex: 1, minWidth: 0 }}>
            <span style={{ display: 'block', fontSize: 14, fontWeight: 600, color: 'var(--color-text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{u.display_name}</span>
            <span style={{ display: 'block', fontSize: 12, color: 'var(--color-text-muted)', marginTop: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>@{u.username} · {t('follow.boardCount', { n: u.board_count })}</span>
          </span>
          <span style={{ color: 'var(--color-text-dim)', fontSize: 18, lineHeight: 1, flexShrink: 0 }}>›</span>
        </button>
      ))}
    </div>
  )
}
