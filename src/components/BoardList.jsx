import { useState } from 'react'
import { setBoardVisibility } from '../api/profiles.js'
import { useT } from '../i18n.js'

/* Magazine board card — hero image (4:3) + caption (keyword/title/overview/
   rule/meta), with a 공개·비공개 visibility pill. */

function VisibilityPill({ board }) {
  const t = useT()
  const [state, setState] = useState(board.visibility)
  const isPublic = state === 'public'
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation()
        const next = isPublic ? 'private' : 'public'
        setState(next)
        setBoardVisibility(board.id, next).catch(() => {})
      }}
      style={{
        display: 'inline-flex', alignItems: 'center', gap: 6,
        padding: '4px 10px', borderRadius: 'var(--radius-pill)',
        background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        border: `1px solid ${isPublic ? 'rgba(126,231,135,0.5)' : 'rgba(255,255,255,0.2)'}`,
        color: isPublic ? '#7EE787' : 'rgba(255,255,255,0.9)',
        fontSize: 10, fontWeight: 500, fontFamily: 'var(--mono)',
        letterSpacing: 'var(--ls-caps)', textTransform: 'uppercase',
        cursor: 'pointer',
      }}
    >
      <span style={{ width: 5, height: 5, borderRadius: '50%', background: isPublic ? '#7EE787' : 'rgba(255,255,255,0.5)' }} />
      {isPublic ? t('board.public') : t('board.private')}
    </button>
  )
}

function MagazineCard({ board, n }) {
  const t = useT()
  return (
    <div
      style={{
        background: 'var(--color-surface)', border: '1px solid var(--color-border)',
        borderRadius: 'var(--radius-md)', overflow: 'hidden', cursor: 'pointer',
        transition: 'transform var(--motion-fast) var(--ease), border-color var(--motion-fast) var(--ease)',
      }}
      onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.borderColor = 'var(--color-border-soft)' }}
      onMouseLeave={(e) => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.borderColor = 'var(--color-border)' }}
    >
      <div style={{ position: 'relative', aspectRatio: '4 / 3', backgroundColor: 'var(--color-surface-2)', backgroundImage: `url('${board.photos[0]}')`, backgroundSize: 'cover', backgroundPosition: 'center' }}>
        <div style={{ position: 'absolute', top: 12, left: 14, right: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: '#fff', fontSize: 10, fontWeight: 600, letterSpacing: 'var(--ls-caps-extra)', fontFamily: 'var(--mono)', textShadow: '0 1px 4px rgba(0,0,0,0.4)' }}>
          <span>№ {String(n).padStart(2, '0')}</span>
          <VisibilityPill board={board} />
        </div>
      </div>
      <div style={{ padding: '20px 18px 18px' }}>
        <div style={{ fontSize: 22, fontWeight: 600, lineHeight: 1.2, letterSpacing: 'var(--ls-tight)', color: 'var(--color-text)', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden', marginBottom: 10 }}>{board.name}</div>
        <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: 'var(--ls-caps-wide)', color: 'var(--color-text-muted)', fontFamily: 'var(--mono)', textTransform: 'uppercase', marginBottom: 12 }}>{board.summary}</div>
        <div style={{ fontSize: 13, color: 'var(--color-text-muted)', lineHeight: 1.55, marginBottom: 18 }}>{board.overview}</div>
        <div style={{ height: 1, background: 'var(--color-border)', marginBottom: 12 }} />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: 'var(--color-text-muted)', fontSize: 10, fontWeight: 600, letterSpacing: 'var(--ls-caps-wide)', fontFamily: 'var(--mono)', textTransform: 'uppercase' }}>
          <span>{board.project_count} {t('board.projects.suffix')}</span>
          <span>{board.date}</span>
        </div>
      </div>
    </div>
  )
}

export default function BoardList({ boards }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {boards.map((b, i) => <MagazineCard key={b.id} board={b} n={i + 1} />)}
    </div>
  )
}
