import { useEffect, useState, useRef } from 'react'
import { getMyProfile, getBoards, getFollowing, getFollowers, updateMyProfile } from '../api/profiles.js'
import BusinessCard from '../components/BusinessCard.jsx'
import BoardList from '../components/BoardList.jsx'
import FollowList from '../components/FollowList.jsx'
import SettingsList from '../components/SettingsList.jsx'
import EditCardForm from '../components/EditCardForm.jsx'
import ThemePicker from '../components/ThemePicker.jsx'
import FontPicker from '../components/FontPicker.jsx'
import { getTheme, applyTheme, getFont, applyFont } from '../themes.js'
import { IconBack, IconShare, IconSettings, IconMore, IconEdit, IconUpload } from '../components/icons.jsx'

const initials = (name) =>
  (name || '').split(/\s+/).map((w) => w[0] || '').join('').slice(0, 2).toUpperCase()
const composeBio = (u) => [u.role, u.affiliation].filter(Boolean).join(' · ')

/* ── small UI atoms ── */
function IconBtn({ children, onClick, title }) {
  return (
    <button type="button" onClick={onClick} title={title} aria-label={title}
      style={{ width: 36, height: 36, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', background: 'transparent', border: 0, borderRadius: '50%', color: 'var(--color-text)', cursor: 'pointer' }}
      onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--color-surface)')}
      onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
    >{children}</button>
  )
}

function Header({ title, sub, onBack, right }) {
  return (
    <header style={{
      position: 'sticky', top: 0, zIndex: 5,
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      gap: 8, padding: '12px 16px',
      background: 'color-mix(in srgb, var(--color-bg) 72%, transparent)',
      backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)',
      borderBottom: '1px solid var(--color-border)',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
        {onBack && <IconBtn onClick={onBack} title="뒤로"><IconBack /></IconBtn>}
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: 16, fontWeight: 600, color: 'var(--color-text)' }}>{title}</div>
          {sub && <div style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 2 }}>{sub}</div>}
        </div>
      </div>
      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 2 }}>{right}</div>
    </header>
  )
}

function SectionTitle({ children, count }) {
  return (
    <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: 'var(--ls-caps)', color: 'var(--color-text-muted)', textTransform: 'uppercase', margin: '0 2px 10px', display: 'flex', alignItems: 'baseline', gap: 6 }}>
      {children}{count != null && <span style={{ color: 'var(--color-text-dim)' }}>{count}</span>}
    </div>
  )
}

export default function ProfilePage() {
  const [user, setUser] = useState(null)
  const [boards, setBoards] = useState([])
  const [following, setFollowing] = useState([])
  const [followers, setFollowers] = useState([])
  const [view, setView] = useState('main')
  const [editMode, setEditMode] = useState('card')  // 'profile' (no items) | 'card' (with 추가 항목)
  const stack = useRef([])
  const editDraft = useRef(null)

  useEffect(() => { applyTheme(getTheme()); applyFont(getFont()) }, [])  // restore persisted theme + font

  useEffect(() => {
    let alive = true
    getMyProfile().then(async (me) => {
      if (!alive) return
      setUser(me)
      const [b, fg, fr] = await Promise.all([
        getBoards(me.user_id), getFollowing(me.user_id), getFollowers(me.user_id),
      ])
      if (!alive) return
      setBoards(b); setFollowing(fg); setFollowers(fr)
    }).catch((e) => console.error('[profile] load failed', e))
    return () => { alive = false }
  }, [])

  const goto = (v) => { stack.current.push(view); setView(v) }
  const back = () => { setView(stack.current.pop() || 'main') }

  const saveEdit = async () => {
    const d = editDraft.current
    if (d) {
      setUser((u) => ({ ...u, ...d }))
      updateMyProfile(d).catch(() => {})  // fire-and-forget (mock no-ops)
    }
    back()
  }

  if (!user) {
    return <div style={{ padding: 40, textAlign: 'center', color: 'var(--color-text-muted)' }}>불러오는 중…</div>
  }

  const shell = { maxWidth: 460, margin: '0 auto', minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--color-bg)' }
  const body = { flex: 1, overflowY: 'auto', padding: 16 }

  /* ── views ── */
  if (view === 'share') {
    return (
      <div style={shell}>
        <Header title="프로필 공유" onBack={back} right={<IconBtn onClick={() => { setEditMode('card'); goto('edit') }} title="명함 수정"><IconEdit /></IconBtn>} />
        <div style={body}>
          <BusinessCard user={user} />
          <p style={{ textAlign: 'center', fontSize: 12, color: 'var(--color-text-muted)', marginTop: 16 }}>카드를 누르면 뒤집어집니다 · QR을 스캔하면 프로필이 열립니다.</p>
        </div>
      </div>
    )
  }
  if (view === 'following') {
    return (
      <div style={shell}>
        <Header title="팔로잉" sub={`${following.length}명`} onBack={back} />
        <div style={body}><FollowList users={following} emptyMessage="아직 팔로우하는 유저가 없습니다." onOpenUser={(u) => console.log('[nav] user', u.username)} /></div>
      </div>
    )
  }
  if (view === 'followers') {
    return (
      <div style={shell}>
        <Header title="팔로워" sub={`${followers.length}명`} onBack={back} />
        <div style={body}><FollowList users={followers} emptyMessage="아직 팔로워가 없습니다." onOpenUser={(u) => console.log('[nav] user', u.username)} /></div>
      </div>
    )
  }
  if (view === 'settings') {
    return (
      <div style={shell}>
        <Header title="설정" onBack={back} />
        <div style={body}>
          <SettingsList onSelect={(k) => {
            if (k === 'edit') { setEditMode('profile'); goto('edit') }
            else if (k === 'theme') goto('theme')
            else console.log('[settings]', k)
          }} />
        </div>
      </div>
    )
  }
  if (view === 'theme') {
    return (
      <div style={shell}>
        <Header title="테마 설정" onBack={back} />
        <div style={body}>
          <p style={{ fontSize: 12, color: 'var(--color-text-muted)', marginBottom: 20, lineHeight: 1.5 }}>색상과 글꼴을 고르세요. 선택 즉시 적용됩니다.</p>
          <ThemePicker />
          <div style={{ height: 1, background: 'var(--color-border)', margin: '4px 0 20px' }} />
          <FontPicker />
        </div>
      </div>
    )
  }
  if (view === 'edit') {
    editDraft.current = null
    const isCard = editMode === 'card'
    return (
      <div style={shell}>
        <Header title={isCard ? '명함 수정' : '프로필 편집'} onBack={back} right={
          <button type="button" onClick={saveEdit} style={{ height: 36, padding: '0 10px', display: 'inline-flex', alignItems: 'center', background: 'transparent', border: 0, color: 'var(--color-accent-1)', fontSize: 14, fontWeight: 600, cursor: 'pointer', borderRadius: 18 }}>저장</button>
        } />
        <div style={body}>
          <p style={{ fontSize: 12, color: 'var(--color-text-muted)', marginBottom: 20, lineHeight: 1.5 }}>
            {isCard
              ? '명함에 표시될 정보를 수정합니다. QR이 가리키는 프로필 URL은 변경되지 않습니다.'
              : '프로필 기본 정보를 수정합니다.'}
          </p>
          <EditCardForm user={user} showItems={isCard} onChange={(d) => { editDraft.current = d }} />
        </div>
      </div>
    )
  }

  /* ── main ── */
  const Stat = ({ value, label, onClick, last }) => (
    <button type="button" onClick={onClick}
      style={{ width: '100%', background: 'transparent', border: 0, borderRight: last ? 0 : '1px solid var(--color-border)', padding: '12px 6px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, cursor: 'pointer', color: 'var(--color-text)' }}>
      <span style={{ fontSize: 18, fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>{value}</span>
      <span style={{ fontSize: 11, fontWeight: 500, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: 'var(--ls-caps)' }}>{label}</span>
    </button>
  )

  return (
    <div style={shell}>
      <Header title="Profile" sub={`@${user.username}`} right={<>
        <IconBtn onClick={() => goto('share')} title="프로필 공유"><IconShare /></IconBtn>
        <IconBtn onClick={() => goto('settings')} title="설정"><IconSettings /></IconBtn>
        <IconBtn title="더보기"><IconMore /></IconBtn>
      </>} />
      <div style={body}>
        {/* hero */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 6, padding: '8px 0 18px' }}>
          <div style={{ width: 96, height: 96, borderRadius: '50%', background: 'linear-gradient(135deg, var(--color-accent-1), var(--color-accent-2))', color: '#fff', fontSize: 32, fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{initials(user.display_name)}</div>
          <div style={{ fontSize: 22, fontWeight: 700, color: 'var(--color-text)', marginTop: 10 }}>{user.display_name}</div>
          <div style={{ fontSize: 13, color: 'var(--color-text-muted)', fontFamily: 'var(--mono)' }}>@{user.username}</div>
          <div style={{ fontSize: 14, color: 'var(--color-text-muted)', maxWidth: 320, marginTop: 2, lineHeight: 1.5 }}>{composeBio(user)}</div>
        </div>

        {/* stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', marginBottom: 24, overflow: 'hidden' }}>
          <Stat value={boards.length} label="보드" onClick={() => {}} />
          <Stat value={followers.length} label="팔로워" onClick={() => goto('followers')} />
          <Stat value={following.length} label="팔로잉" onClick={() => goto('following')} last />
        </div>

        {/* upload */}
        <button type="button" onClick={() => console.log('[upload]')}
          style={{ width: '100%', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '14px 16px', minHeight: 48, background: 'linear-gradient(135deg, var(--color-accent-1), var(--color-accent-2))', color: '#fff', border: 0, borderRadius: 'var(--radius-md)', fontSize: 15, fontWeight: 600, cursor: 'pointer', marginBottom: 24 }}>
          <IconUpload width={18} height={18} /> 프로젝트 업로드
        </button>

        {/* boards */}
        <div style={{ marginBottom: 24 }}>
          <SectionTitle count={boards.length}>보드</SectionTitle>
          <BoardList boards={boards} />
        </div>
      </div>
    </div>
  )
}
