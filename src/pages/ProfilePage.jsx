import { useEffect, useState, useRef } from 'react'
import { getMyProfile, getBoards, getFollowing, getFollowers, updateMyProfile, updateNotificationPrefs, changePassword } from '../api/profiles.js'
import BusinessCard from '../components/BusinessCard.jsx'
import BoardList from '../components/BoardList.jsx'
import FollowList from '../components/FollowList.jsx'
import SettingsList from '../components/SettingsList.jsx'
import EditCardForm from '../components/EditCardForm.jsx'
import AccountForm from '../components/AccountForm.jsx'
import NotificationsForm from '../components/NotificationsForm.jsx'
import ThemePicker from '../components/ThemePicker.jsx'
import FontPicker from '../components/FontPicker.jsx'
import LanguagePicker from '../components/LanguagePicker.jsx'
import { getTheme, applyTheme, getFont, applyFont } from '../themes.js'
import { useT } from '../i18n.js'
import { IconBack, IconShare, IconSettings, IconEdit, IconUpload, IconCamera } from '../components/icons.jsx'

const initials = (name) =>
  (name || '').split(/\s+/).map((w) => w[0] || '').join('').slice(0, 2).toUpperCase()
const composeBio = (u) => [u.role, u.affiliation].filter(Boolean).join(' · ')

/* Resize+square-crop the picked image to a small JPEG data URL — keeps the
   localStorage payload tiny while mock-persisted, and matches what an avatar
   upload endpoint would do server-side. */
function resizeToSquareDataUrl(file, size = 256) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      const canvas = document.createElement('canvas')
      canvas.width = size; canvas.height = size
      const ctx = canvas.getContext('2d')
      const scale = size / Math.min(img.width, img.height)
      const w = img.width * scale, h = img.height * scale
      ctx.drawImage(img, (size - w) / 2, (size - h) / 2, w, h)
      URL.revokeObjectURL(url)
      resolve(canvas.toDataURL('image/jpeg', 0.85))
    }
    img.onerror = (e) => { URL.revokeObjectURL(url); reject(e) }
    img.src = url
  })
}

/* ── small UI atoms ── */
function IconBtn({ children, onClick, title }) {
  /* title doubles as aria-label; both translatable strings come from t() at the call site */
  return (
    <button type="button" onClick={onClick} title={title} aria-label={title}
      style={{ width: 36, height: 36, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', background: 'transparent', border: 0, borderRadius: '50%', color: 'var(--color-text)', cursor: 'pointer' }}
      onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--color-surface)')}
      onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
    >{children}</button>
  )
}

function Header({ title, sub, onBack, right, backLabel }) {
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
        {onBack && <IconBtn onClick={onBack} title={backLabel}><IconBack /></IconBtn>}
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

export default function ProfilePage({ onLogout }) {
  const t = useT()           /* subscribes to lang changes → whole subtree re-renders on toggle */
  const [user, setUser] = useState(null)
  const [boards, setBoards] = useState([])
  const [following, setFollowing] = useState([])
  const [followers, setFollowers] = useState([])
  const [view, setView] = useState('main')
  const [editMode, setEditMode] = useState('card')  // 'profile' (no items) | 'card' (with 추가 항목)
  const stack = useRef([])
  const editDraft = useRef(null)
  const accountDraft = useRef(null)
  const fileRef = useRef(null)

  const onPhoto = async (e) => {
    const f = e.target.files?.[0]
    e.target.value = ''      // allow re-picking the same file later
    if (!f) return
    try {
      const dataUrl = await resizeToSquareDataUrl(f)
      setUser((u) => ({ ...u, avatar_url: dataUrl }))
      updateMyProfile({ avatar_url: dataUrl }).catch(() => {})
    } catch (err) { console.error('[avatar] resize failed', err) }
  }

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
  const saveAccount = async () => {
    const d = accountDraft.current
    if (d) {
      const patch = {}
      if (d.username?.trim()) patch.username = d.username.trim()
      if (d.email?.trim())    patch.email    = d.email.trim()
      if (Object.keys(patch).length) {
        setUser((u) => ({ ...u, ...patch }))
        updateMyProfile(patch).catch(() => {})
      }
    }
    back()
  }

  if (!user) {
    return <div style={{ padding: 40, textAlign: 'center', color: 'var(--color-text-muted)' }}>{t('common.loading')}</div>
  }

  const shell = { maxWidth: 460, margin: '0 auto', minHeight: '100vh', background: 'var(--color-bg)' }
  /* No inner scroll container — let the document itself scroll. Pull-to-refresh
     keeps working, and the sticky <Header> sticks to the top of the viewport. */
  const body = { padding: 16 }

  /* ── views ── */
  const backLabel = t('common.back')
  if (view === 'share') {
    return (
      <div style={shell}>
        <Header title={t('share.title')} onBack={back} backLabel={backLabel} right={<IconBtn onClick={() => { setEditMode('card'); goto('edit') }} title={t('share.editCard')}><IconEdit /></IconBtn>} />
        <div style={body}>
          <BusinessCard user={user} />
          <p style={{ textAlign: 'center', fontSize: 12, color: 'var(--color-text-muted)', marginTop: 16 }}>{t('share.caption')}</p>
        </div>
      </div>
    )
  }
  if (view === 'following') {
    return (
      <div style={shell}>
        <Header title={t('follow.following.title')} sub={t('follow.count', { n: following.length })} onBack={back} backLabel={backLabel} />
        <div style={body}><FollowList users={following} emptyMessage={t('follow.empty.following')} onOpenUser={(u) => console.log('[nav] user', u.username)} /></div>
      </div>
    )
  }
  if (view === 'followers') {
    return (
      <div style={shell}>
        <Header title={t('follow.followers.title')} sub={t('follow.count', { n: followers.length })} onBack={back} backLabel={backLabel} />
        <div style={body}><FollowList users={followers} emptyMessage={t('follow.empty.followers')} onOpenUser={(u) => console.log('[nav] user', u.username)} /></div>
      </div>
    )
  }
  if (view === 'settings') {
    return (
      <div style={shell}>
        <Header title={t('settings.title')} onBack={back} backLabel={backLabel} />
        <div style={body}>
          <SettingsList onSelect={(k) => {
            if (k === 'edit') { setEditMode('profile'); goto('edit') }
            else if (k === 'theme') goto('theme')
            else if (k === 'account') goto('account')
            else if (k === 'notifications') goto('notifications')
            else console.log('[settings]', k)
          }} />
        </div>
      </div>
    )
  }
  if (view === 'theme') {
    return (
      <div style={shell}>
        <Header title={t('theme.title')} onBack={back} backLabel={backLabel} />
        <div style={body}>
          <p style={{ fontSize: 12, color: 'var(--color-text-muted)', marginBottom: 20, lineHeight: 1.5 }}>{t('theme.description')}</p>
          <ThemePicker />
          <div style={{ height: 1, background: 'var(--color-border)', margin: '4px 0 20px' }} />
          <FontPicker />
          <div style={{ height: 1, background: 'var(--color-border)', margin: '4px 0 20px' }} />
          <LanguagePicker />
        </div>
      </div>
    )
  }
  if (view === 'notifications') {
    const prefs = user.notifications || {}
    const onPrefsChange = (next) => {
      setUser((u) => ({ ...u, notifications: next }))
      updateNotificationPrefs(next).catch(() => {})
    }
    return (
      <div style={shell}>
        <Header title={t('notif.title')} onBack={back} backLabel={backLabel} />
        <div style={body}>
          <p style={{ fontSize: 12, color: 'var(--color-text-muted)', marginBottom: 20, lineHeight: 1.5 }}>{t('notif.description')}</p>
          <NotificationsForm prefs={prefs} onChange={onPrefsChange} />
        </div>
      </div>
    )
  }
  if (view === 'account') {
    accountDraft.current = null
    return (
      <div style={shell}>
        <Header title={t('account.title')} onBack={back} backLabel={backLabel} right={
          <button type="button" onClick={saveAccount} style={{ height: 36, padding: '0 10px', display: 'inline-flex', alignItems: 'center', background: 'transparent', border: 0, color: 'var(--color-accent-1)', fontSize: 14, fontWeight: 600, cursor: 'pointer', borderRadius: 18 }}>{t('common.save')}</button>
        } />
        <div style={body}>
          <AccountForm
            user={user}
            onChange={(d) => { accountDraft.current = d }}
            onPasswordChange={changePassword}
            onLogout={onLogout}
          />
        </div>
      </div>
    )
  }
  if (view === 'edit') {
    editDraft.current = null
    const isCard = editMode === 'card'
    return (
      <div style={shell}>
        <Header title={isCard ? t('edit.card.title') : t('edit.profile.title')} onBack={back} backLabel={backLabel} right={
          <button type="button" onClick={saveEdit} style={{ height: 36, padding: '0 10px', display: 'inline-flex', alignItems: 'center', background: 'transparent', border: 0, color: 'var(--color-accent-1)', fontSize: 14, fontWeight: 600, cursor: 'pointer', borderRadius: 18 }}>{t('common.save')}</button>
        } />
        <div style={body}>
          <p style={{ fontSize: 12, color: 'var(--color-text-muted)', marginBottom: 20, lineHeight: 1.5 }}>
            {isCard ? t('edit.card.description') : t('edit.profile.description')}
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
      <Header title={t('profile.title')} sub={`@${user.username}`} right={<>
        <IconBtn onClick={() => goto('share')} title={t('profile.share')}><IconShare /></IconBtn>
        <IconBtn onClick={() => goto('settings')} title={t('profile.settings')}><IconSettings /></IconBtn>
      </>} />
      <div style={body}>
        {/* hero */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 6, padding: '8px 0 18px' }}>
          <button type="button" onClick={() => fileRef.current?.click()} aria-label={t('profile.avatar.change')}
            style={{ position: 'relative', width: 96, height: 96, borderRadius: '50%', padding: 0, border: 0, cursor: 'pointer', overflow: 'visible',
              background: user.avatar_url ? 'transparent' : 'linear-gradient(135deg, var(--color-accent-1), var(--color-accent-2))',
              color: '#fff', fontSize: 32, fontWeight: 600 }}>
            <span style={{ position: 'absolute', inset: 0, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
              {user.avatar_url
                ? <img src={user.avatar_url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                : initials(user.display_name)}
            </span>
            {/* camera badge — affordance for tap-to-change */}
            <span style={{ position: 'absolute', right: -2, bottom: -2, width: 30, height: 30, borderRadius: '50%',
              background: 'var(--color-surface)', border: '2px solid var(--color-bg)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-text)',
              boxShadow: '0 1px 4px rgba(0,0,0,0.18)' }}>
              <IconCamera width={14} height={14} />
            </span>
          </button>
          <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={onPhoto} />
          <div style={{ fontSize: 22, fontWeight: 700, color: 'var(--color-text)', marginTop: 10 }}>{user.display_name}</div>
          <div style={{ fontSize: 13, color: 'var(--color-text-muted)', fontFamily: 'var(--mono)' }}>@{user.username}</div>
          <div style={{ fontSize: 14, color: 'var(--color-text-muted)', maxWidth: 320, marginTop: 2, lineHeight: 1.5 }}>{composeBio(user)}</div>
        </div>

        {/* stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', marginBottom: 24, overflow: 'hidden' }}>
          <Stat value={boards.length} label={t('profile.stats.boards')} onClick={() => {}} />
          <Stat value={followers.length} label={t('profile.stats.followers')} onClick={() => goto('followers')} />
          <Stat value={following.length} label={t('profile.stats.following')} onClick={() => goto('following')} last />
        </div>

        {/* upload */}
        <button type="button" onClick={() => console.log('[upload]')}
          style={{ width: '100%', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '14px 16px', minHeight: 48, background: 'linear-gradient(135deg, var(--color-accent-1), var(--color-accent-2))', color: '#fff', border: 0, borderRadius: 'var(--radius-md)', fontSize: 15, fontWeight: 600, cursor: 'pointer', marginBottom: 24 }}>
          <IconUpload width={18} height={18} /> {t('profile.upload')}
        </button>

        {/* boards */}
        <div style={{ marginBottom: 24 }}>
          <SectionTitle count={boards.length}>{t('profile.section.boards')}</SectionTitle>
          <BoardList boards={boards} />
        </div>
      </div>
    </div>
  )
}
