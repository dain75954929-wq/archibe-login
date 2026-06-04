import { useState } from 'react'

const field = {
  width: '100%', padding: '12px 14px',
  background: 'var(--color-surface)', border: '1px solid var(--color-border)',
  borderRadius: 'var(--radius-md)', color: 'var(--color-text)',
  fontSize: 16,                                          /* prevents iOS focus-zoom */
  fontFamily: 'var(--mono)',
}
const labelStyle = {
  fontSize: 11, fontWeight: 600, letterSpacing: 'var(--ls-caps)',
  color: 'var(--color-text-muted)', textTransform: 'uppercase',
  display: 'block', marginBottom: 6,
}
const sectionTitle = {
  fontSize: 11, fontWeight: 600, letterSpacing: 'var(--ls-caps)',
  color: 'var(--color-text)', textTransform: 'uppercase',
  marginBottom: 14,
}
const hintStyle = {
  fontSize: 12, color: 'var(--color-text-dim)', marginTop: 6,
  display: 'block', lineHeight: 1.5,
}

/* 계정 화면 — 사용자 ID(username) + 이메일 (단일 저장 버튼으로 함께 PATCH),
   그 아래에 비밀번호 변경 sub-form (자체 제출 버튼). */
export default function AccountForm({ user, onChange, onPasswordChange }) {
  const [draft, setDraft] = useState({
    username: user.username || '',
    email: user.email || '',
  })
  const commit = (next) => { setDraft(next); onChange?.(next) }

  /* Password change is a separate flow (different endpoint, requires current
     password verification) — handled here, not via the parent's 저장 button. */
  const [pw, setPw] = useState({ current: '', next: '', confirm: '' })
  const [pwStatus, setPwStatus] = useState(null)   // { type: 'success'|'error'|'pending', msg }

  const submitPassword = async () => {
    setPwStatus(null)
    if (pw.next !== pw.confirm) {
      setPwStatus({ type: 'error', msg: '새 비밀번호가 일치하지 않습니다.' })
      return
    }
    setPwStatus({ type: 'pending', msg: '변경 중…' })
    try {
      await onPasswordChange?.({ current_password: pw.current, new_password: pw.next })
      setPw({ current: '', next: '', confirm: '' })
      setPwStatus({ type: 'success', msg: '비밀번호가 변경되었습니다.' })
    } catch (err) {
      setPwStatus({ type: 'error', msg: err?.message || '변경에 실패했습니다.' })
    }
  }

  const statusColor =
    pwStatus?.type === 'error' ? 'var(--color-accent-3)' :
    pwStatus?.type === 'success' ? 'var(--color-accent-2)' :
    'var(--color-text-muted)'

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* ── 기본 정보 (저장은 헤더 우측 '저장' 버튼) ── */}
      <section style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={sectionTitle}>기본 정보</div>
        <label>
          <span style={labelStyle}>사용자 ID (Username)</span>
          <input
            style={field}
            value={draft.username}
            onChange={(e) => commit({ ...draft, username: e.target.value })}
            autoCapitalize="off" autoComplete="username" spellCheck={false}
          />
          <span style={hintStyle}>다른 사용자가 나를 찾을 때 쓰는 고유 핸들입니다.</span>
        </label>
        <label>
          <span style={labelStyle}>이메일 (Email)</span>
          <input
            style={field} type="email" inputMode="email"
            value={draft.email}
            onChange={(e) => commit({ ...draft, email: e.target.value })}
            autoCapitalize="off" autoComplete="email" spellCheck={false}
          />
          <span style={hintStyle}>로그인·알림·비밀번호 재설정에 사용됩니다.</span>
        </label>
      </section>

      {/* ── 비밀번호 변경 (자체 '변경' 버튼) ── */}
      <section style={{ display: 'flex', flexDirection: 'column', gap: 14, paddingTop: 20, borderTop: '1px solid var(--color-border)' }}>
        <div style={sectionTitle}>비밀번호 변경</div>
        <label>
          <span style={labelStyle}>현재 비밀번호</span>
          <input
            style={field} type="password"
            value={pw.current}
            onChange={(e) => setPw({ ...pw, current: e.target.value })}
            autoComplete="current-password"
          />
        </label>
        <label>
          <span style={labelStyle}>새 비밀번호</span>
          <input
            style={field} type="password"
            value={pw.next}
            onChange={(e) => setPw({ ...pw, next: e.target.value })}
            autoComplete="new-password"
          />
          <span style={hintStyle}>8자 이상.</span>
        </label>
        <label>
          <span style={labelStyle}>새 비밀번호 확인</span>
          <input
            style={field} type="password"
            value={pw.confirm}
            onChange={(e) => setPw({ ...pw, confirm: e.target.value })}
            autoComplete="new-password"
          />
        </label>
        {pwStatus && (
          <div style={{ fontSize: 12, color: statusColor, lineHeight: 1.5 }}>{pwStatus.msg}</div>
        )}
        <button
          type="button"
          onClick={submitPassword}
          disabled={pwStatus?.type === 'pending' || !pw.current || !pw.next || !pw.confirm}
          style={{
            padding: '12px 14px', minHeight: 44,
            background: 'var(--color-accent-1)', color: '#fff',
            border: 0, borderRadius: 'var(--radius-md)',
            fontSize: 14, fontWeight: 600, cursor: 'pointer',
            opacity: pwStatus?.type === 'pending' || !pw.current || !pw.next || !pw.confirm ? 0.55 : 1,
          }}
        >비밀번호 변경</button>
      </section>
    </div>
  )
}
