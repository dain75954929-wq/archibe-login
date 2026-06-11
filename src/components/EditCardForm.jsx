import { useState, useRef } from 'react'
import { useT } from '../i18n.js'

/* Only the type keys live here — labels/placeholders come from i18n
   at render time via t(`edit.items.type.${key}`). */
const ITEM_TYPE_KEYS = ['instagram', 'portfolio', 'email', 'custom']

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
  const t = useT()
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
    /* Store the localized label at creation time so the business card front
       (which doesn't know the type) keeps showing it. Stored item.label can
       be stale if the user toggles language after adding — acceptable tradeoff
       (re-typing the item gets a fresh label; backend version will be the
       source of truth post-sync anyway). */
    commit({ ...draft, items: [...draft.items, { id, type, label: t(`edit.items.type.${type}`), value: '' }] })
  }
  const setItemValue = (id, value) =>
    commit({ ...draft, items: draft.items.map((it) => (it.id === id ? { ...it, value } : it)) })
  const removeItem = (id) =>
    commit({ ...draft, items: draft.items.filter((it) => it.id !== id) })

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <label>
        <span style={label}>{t('edit.field.name')}</span>
        <input style={field} value={draft.display_name} onChange={setText('display_name')} />
      </label>
      <label>
        <span style={label}>{t('edit.field.role')}</span>
        <input style={field} value={draft.role} onChange={setText('role')} placeholder={t('edit.field.role.placeholder')} />
      </label>
      <label>
        <span style={label}>{t('edit.field.affiliation')}</span>
        <input style={field} value={draft.affiliation} onChange={setText('affiliation')} placeholder={t('edit.field.affiliation.placeholder')} />
      </label>
      {/* 사용자 ID는 설정 → 계정에서 별도 관리. 명함/프로필 수정 폼에서는 노출하지 않음. */}

      {/* 추가 항목 — 명함 수정에서만 노출 (프로필 수정에는 없음) */}
      {showItems && (
      <section style={{ marginTop: 14, paddingTop: 20, borderTop: '1px solid var(--color-border)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 14 }}>
          <span style={{ fontSize: 11, fontWeight: 600, letterSpacing: 'var(--ls-caps)', color: 'var(--color-text)', textTransform: 'uppercase' }}>{t('edit.items.title')}</span>
          <span style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>{t('edit.items.subtitle')}</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          {ITEM_TYPE_KEYS.map((type) => (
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
              {t(`edit.items.add.${type}`)}
            </button>
          ))}
        </div>

        {draft.items.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 10 }}>
            {draft.items.map((it) => (
              <div key={it.id} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ flexShrink: 0, width: 76, fontSize: 11, fontWeight: 600, color: 'var(--color-text-muted)' }}>{t(`edit.items.type.${it.type}`)}</span>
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
                  placeholder={t(`edit.items.placeholder.${it.type}`)}
                  onChange={(e) => setItemValue(it.id, e.target.value)}
                />
                <button type="button" onClick={() => removeItem(it.id)} aria-label={t('common.delete')}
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
