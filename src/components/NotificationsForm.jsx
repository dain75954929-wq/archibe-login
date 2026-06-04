/**
 * NotificationsForm — 5 카테고리 × 2 채널(푸시·이메일) 토글.
 * 각 토글이 바뀔 때마다 onChange로 prefs 전체를 부모에게 넘김 (저장 버튼 없음).
 *
 * 잠금(locked) 카테고리는 저장된 값과 무관하게 항상 ON으로 표시합니다.
 * (백엔드는 어차피 보안 알림을 강제로 보내므로, UI도 그 사실을 그대로 반영.)
 */
import { IconLock } from './icons.jsx'

const CATEGORIES = [
  { key: 'social',    label: '소셜 활동',          hint: '팔로우 · 좋아요 · 댓글 · 멘션' },
  { key: 'content',   label: '내 보드 · 프로젝트', hint: '저장 · 공유 · 초대 · 추천 노출' },
  { key: 'security',  label: '계정 보안',          hint: '새 기기 로그인 · 비밀번호 변경', locked: true },
  { key: 'recommend', label: '추천 · 트렌드',      hint: '개인화 추천 · 주간 다이제스트' },
  { key: 'marketing', label: '마케팅 · 이벤트',    hint: '프로모션 안내' },
]

function Toggle({ checked, onChange, disabled }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => !disabled && onChange(!checked)}
      disabled={disabled}
      style={{
        flexShrink: 0,
        width: 44, height: 26, padding: 0,
        border: 0, borderRadius: 999,
        background: checked ? 'var(--color-accent-1)' : 'var(--color-surface-3)',
        opacity: disabled ? 0.55 : 1,
        cursor: disabled ? 'not-allowed' : 'pointer',
        position: 'relative',
        transition: 'background var(--motion-fast) var(--ease)',
      }}
    >
      <span
        aria-hidden="true"
        style={{
          position: 'absolute', top: 3,
          left: checked ? 21 : 3,
          width: 20, height: 20,
          borderRadius: '50%', background: '#fff',
          boxShadow: '0 1px 3px rgba(0,0,0,0.25)',
          transition: 'left var(--motion-fast) var(--ease)',
        }}
      />
    </button>
  )
}

function ChannelRow({ label, checked, onChange, disabled }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '4px 0' }}>
      <span style={{ fontSize: 13, color: 'var(--color-text)' }}>{label}</span>
      <Toggle checked={checked} onChange={onChange} disabled={disabled} />
    </div>
  )
}

function CategoryBlock({ cat, value, onChange }) {
  /* security is locked ON: ignore attempts to turn it off, render checked=true regardless of stored value */
  const setChannel = (ch, v) => {
    if (cat.locked) return
    onChange({ ...value, [ch]: v })
  }
  const pushChecked  = cat.locked ? true : !!value.push
  const emailChecked = cat.locked ? true : !!value.email
  return (
    <section
      style={{
        background: 'var(--color-surface)',
        border: '1px solid var(--color-border)',
        borderRadius: 'var(--radius-lg)',
        padding: 16, marginBottom: 12,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--color-text)' }}>{cat.label}</div>
        {cat.locked && (
          <IconLock width={12} height={12} style={{ color: 'var(--color-text-dim)', flexShrink: 0 }} />
        )}
      </div>
      <div style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 4, lineHeight: 1.5 }}>{cat.hint}</div>
      <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 4 }}>
        <ChannelRow label="푸시"   checked={pushChecked}  onChange={(v) => setChannel('push',  v)} disabled={cat.locked} />
        <ChannelRow label="이메일" checked={emailChecked} onChange={(v) => setChannel('email', v)} disabled={cat.locked} />
      </div>
      {cat.locked && (
        <div style={{ marginTop: 10, fontSize: 11, color: 'var(--color-text-dim)', lineHeight: 1.5 }}>
          보안 알림은 계정 보호를 위해 항상 켜집니다.
        </div>
      )}
    </section>
  )
}

const DEFAULT_VALUE = { push: false, email: false }

export default function NotificationsForm({ prefs, onChange }) {
  const setCat = (key, value) => onChange({ ...prefs, [key]: value })
  return (
    <div>
      {CATEGORIES.map((cat) => (
        <CategoryBlock
          key={cat.key}
          cat={cat}
          value={prefs?.[cat.key] || DEFAULT_VALUE}
          onChange={(v) => setCat(cat.key, v)}
        />
      ))}
    </div>
  )
}
