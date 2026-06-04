import { useState, useRef } from 'react'

const ITEM_TYPES = {
  instagram: { label: 'Instagram', placeholder: '@handle' },
  portfolio: { label: 'Portfolio', placeholder: 'yoursite.com' },
  email: { label: 'Email', placeholder: 'you@email.com' },
  custom: { label: 'Link', placeholder: '내용 입력' },
}

const field = {
  width: '100%', padding: '12px 14px',
  background: 'var(--color-surface)', border: '1px solid var(--color-border)',
  borderRadius: 'var(--radius-md)', color: 'var(--color-text)',
  /* 16px 이상이어야 iOS Safari가 포커스 시 자동 줌인을 안 함 (모바일 가독성 표준값) */
  fontSize: 16,
}
const label = {
  fontSize: 11, fontWeight: 600, letterSpacing: 'var(--ls-caps)',
  color: 'var(--color-text-muted)', textTransform: 'uppercase',
  display: 'block', marginBottom: 6,
}

export default function EditCardForm({ user, onChange, showItems = true }) {
  const [draft, setDraft] = useState(() => ({
    display_name: user.display_name || '',
    role: user.role || '',
    affiliation: user.affiliation || '',
    items: (user.items || []).map((it, i) => ({ id: i + 1, ...it })),
  }))
  const [seq, setSeq] = useState((user.items || []).length)
  /* When a new item is added, remember its id so the next render can focus
     its input and scroll it into view (otherwise the new row appears below
     the viewport and the user doesn't notice). Cleared once consumed. */
  const focusItemId = useRef(null)

  // push changes up live
  const commit = (next) => { setDraft(next); onChange?.(next) }

  const setText = (key) => (e) => commit({ ...draft, [key]: e.target.value })

  const addItem = (type) => {
    const id = seq + 1; setSeq(id)
    focusItemId.current = id
    commit({ ...draft, items: [...draft.items, { id, type, label: ITEM_TYPES[type].label, value: '' }] })
  }
  const setItemValue = (id, value) =>
    commit({ ...draft, items: draft.items.map((it) => (it.id === id ? { ...it, value } : it)) })
  const removeItem = (id) =>
    commit({ ...draft, items: draft.items.filter((it) => it.id !== id) })

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <label>
        <span style={label}>이름 (Display name)</span>
        <input style={field} value={draft.display_name} onChange={setText('display_name')} />
      </label>
      <label>
        <span style={label}>역할 (Role)</span>
        <input style={field} value={draft.role} onChange={setText('role')} placeholder="Architecture Student" />
      </label>
      <label>
        <span style={label}>소속 (Affiliation)</span>
        <input style={field} value={draft.affiliation} onChange={setText('affiliation')} placeholder="Korea University" />
      </label>
      {/* 사용자 ID는 설정 → 계정에서 별도 관리. 명함/프로필 수정 폼에서는 노출하지 않음. */}

      {/* 추가 항목 — 명함 수정에서만 노출 (프로필 수정에는 없음) */}
      {showItems && (
      <section style={{ marginTop: 14, paddingTop: 20, borderTop: '1px solid var(--color-border)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 14 }}>
          <span style={{ fontSize: 11, fontWeight: 600, letterSpacing: 'var(--ls-caps)', color: 'var(--color-text)', textTransform: 'uppercase' }}>추가 항목</span>
          <span style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>SNS · 포트폴리오 · 이메일 등</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          {Object.entries(ITEM_TYPES).map(([type, t]) => (
            <button
              key={type} type="button" onClick={() => addItem(type)}
              style={{
                display: 'inline-flex', alignItems: 'center', gap: 8, padding: '12px 14px', minHeight: 44,
                background: 'transparent', color: 'var(--color-text)',
                border: '1px dashed var(--color-border-soft)', borderRadius: 'var(--radius-md)',
                fontSize: 13, fontWeight: 500, textAlign: 'left', cursor: 'pointer',
              }}
            >
              <span style={{ color: 'var(--color-text-muted)', fontSize: 14 }}>＋</span>
              {type === 'portfolio' ? '포트폴리오 URL' : type === 'email' ? '이메일' : type === 'custom' ? '직접 추가' : t.label}
            </button>
          ))}
        </div>

        {draft.items.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 10 }}>
            {draft.items.map((it) => (
              <div key={it.id} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ flexShrink: 0, width: 76, fontSize: 11, fontWeight: 600, color: 'var(--color-text-muted)' }}>{ITEM_TYPES[it.type]?.label || 'Link'}</span>
                <input
                  ref={(el) => {
                    if (el && it.id === focusItemId.current) {
                      focusItemId.current = null
                      el.focus()
                      /* Wait until the on-screen keyboard finishes resizing the
                         visual viewport, THEN scroll so the input lands in the
                         remaining (smaller) visible area — not behind the keyboard. */
                      const vv = window.visualViewport
                      let done = false
                      const reveal = () => {
                        if (done) return
                        done = true
                        el.scrollIntoView({ behavior: 'smooth', block: 'center' })
                      }
                      if (vv) {
                        const onResize = () => { vv.removeEventListener('resize', onResize); reveal() }
                        vv.addEventListener('resize', onResize)
                        setTimeout(reveal, 400)     // fallback if no resize fires (desktop, etc.)
                      } else {
                        requestAnimationFrame(reveal)
                      }
                    }
                  }}
                  style={{ ...field, flex: 1, minWidth: 0 }}
                  value={it.value}
                  placeholder={ITEM_TYPES[it.type]?.placeholder}
                  onChange={(e) => setItemValue(it.id, e.target.value)}
                />
                <button type="button" onClick={() => removeItem(it.id)} aria-label="삭제"
                  style={{ flexShrink: 0, width: 34, height: 40, border: 0, background: 'transparent', color: 'var(--color-text-dim)', fontSize: 20, cursor: 'pointer', borderRadius: 'var(--radius-sm)' }}>
                  ×
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
      )}
    </div>
  )
}
