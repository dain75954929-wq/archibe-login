import { useState } from 'react'
import FakeQr from './FakeQr.jsx'

/* White paper card, 3-tier ink. Click to flip (3D rotateY). Always white
   regardless of app theme — it's a printed card. */
const PAPER = '#FFFFFF'
const INK1 = '#0A0A0A'  // highest — display name, wordmark
const INK2 = '#3D3D3D'  // middle  — role, username
const INK3 = '#8C8C8C'  // lowest  — affiliation, extra items
const BORDER = '#E6E6E3'
const GAP = 8           // uniform text line gap

const wordmark = {
  fontFamily: 'var(--font-stack)',   /* follows the selected font (글꼴) */
  fontSize: 12, fontWeight: 500, letterSpacing: 'var(--ls-wordmark)',
  color: INK1, lineHeight: 1,
}

export default function BusinessCard({ user }) {
  const [flipped, setFlipped] = useState(false)
  const items = (user.items || []).filter((it) => (it.value || '').trim())

  const faceBase = {
    position: 'absolute', inset: 0,
    background: PAPER, color: INK1,
    border: `1px solid ${BORDER}`, borderRadius: 10,
    padding: '30px 28px',
    boxShadow: '0 1px 0 rgba(0,0,0,0.05) inset, 0 12px 28px rgba(0,0,0,0.18), 0 24px 56px rgba(0,0,0,0.18)',
    display: 'flex', flexDirection: 'column', overflow: 'hidden',
    backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden',
  }

  return (
    <div style={{ perspective: 1400, width: '100%', maxWidth: 340, margin: '8px auto 16px', aspectRatio: '5 / 7' }}>
      <div
        onClick={() => setFlipped((f) => !f)}
        style={{
          position: 'relative', width: '100%', height: '100%', cursor: 'pointer',
          transformStyle: 'preserve-3d',
          transition: 'transform var(--motion-flip) var(--ease)',
          transform: flipped ? 'rotateY(180deg)' : 'none',
        }}
      >
        {/* FRONT */}
        <div style={{ ...faceBase, justifyContent: 'space-between' }}>
          <div style={wordmark}>ARCHIBE</div>

          <section style={{ display: 'flex', flexDirection: 'column', gap: GAP }}>
            <div style={{ fontSize: 26, fontWeight: 700, lineHeight: 1.05, letterSpacing: 'var(--ls-tight)', color: INK1, textTransform: 'uppercase' }}>
              {(user.display_name || '').toUpperCase()}
            </div>
            <div style={{ fontSize: 13, fontWeight: 700, color: INK1, lineHeight: 1.4 }}>{user.role}</div>
            <div style={{ fontSize: 13, fontWeight: 700, color: INK3, lineHeight: 1.4 }}>{user.affiliation}</div>
          </section>

          <footer style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 14 }}>
            <div style={{ minWidth: 0, display: 'flex', flexDirection: 'column', gap: GAP }}>
              <div style={{ fontFamily: 'var(--mono)', fontSize: 12, fontWeight: 600, color: INK2, lineHeight: 1.3, whiteSpace: 'nowrap' }}>
                @ {user.username}
              </div>
              {items.map((it, i) => (
                <div key={i} style={{ fontFamily: 'var(--mono)', fontSize: 11, fontWeight: 500, color: INK3, lineHeight: 1.3, whiteSpace: 'nowrap', display: 'flex', gap: 6 }}>
                  <span style={{ textTransform: 'uppercase', letterSpacing: 'var(--ls-caps)', opacity: 0.7 }}>{it.label || it.type}</span>
                  <span>{it.value}</span>
                </div>
              ))}
            </div>
            <div style={{ flexShrink: 0, width: 72, height: 72 }}>
              <FakeQr seed={user.user_id} size={72} color={INK1} />
            </div>
          </footer>
        </div>

        {/* BACK */}
        <div style={{ ...faceBase, justifyContent: 'space-between', textAlign: 'center', transform: 'rotateY(180deg)' }}>
          <div style={{ ...wordmark, textAlign: 'left' }}>ARCHIBE</div>
          <section style={{ margin: 'auto 0', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18 }}>
            <div style={{ padding: 10, background: PAPER, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <FakeQr seed={user.user_id} size={160} color={INK1} />
            </div>
            <div>
              <div style={{ fontSize: 14, fontWeight: 600, letterSpacing: 'var(--ls-tight)', color: INK2, textTransform: 'uppercase' }}>
                {(user.display_name || '').toUpperCase()}
              </div>
              <div style={{ fontSize: 12, fontWeight: 400, color: INK3, marginTop: GAP }}>{user.affiliation}</div>
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
