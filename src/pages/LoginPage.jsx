import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import TinderCard from 'react-tinder-card'
import { login, register, socialLogin, guestLogin } from '../api/auth.js'
import { getTheme, applyTheme, getFont, applyFont } from '../themes.js'
import { useT, LANGS, applyLang, getLang } from '../i18n.js'

/* ── card geometry (design.md §8.6 canonical card) ── */
const CARD_W = 340                          // fixed width
/* Fixed ABSOLUTE height for every step so the card doesn't resize between
   choice → login → register. 540px is the snug floor: the tallest form
   (register: name + handle + password + confirm) fits with little slack, trimming
   the empty space the shorter cards used to show. design.md §8.6 specifies a 4/5
   ratio; this is a deliberate taller-than-4/5 choice (≈0.63). */
const CARD_H = 540

/* ── glassmorphic input (design.md §8.5) — radius-md square variant ── */
const field = {
  width: '100%', padding: '12px 18px',      // §8.5 padding
  background: 'color-mix(in srgb, var(--color-surface) 72%, transparent)',  // §8.5 glass
  border: '1px solid var(--color-border)',
  borderRadius: 'var(--radius-md)', color: 'var(--color-text)',
  fontSize: 16, fontFamily: 'var(--mono)',
}
const labelStyle = {
  fontSize: 11, fontWeight: 600, letterSpacing: 'var(--ls-caps)',
  color: 'var(--color-text-muted)', textTransform: 'uppercase',
  display: 'block', marginBottom: 6,
}
const hintStyle = { fontSize: 12, color: 'var(--color-text-dim)', marginTop: 6, display: 'block', lineHeight: 1.5 }

/**
 * LoginPage — swipe-card onboarding, themed to the Profile module.
 * Keeps the original archi-tinder intent (a card deck you swipe left/right) but
 * styled with our tokens + the 명함 카드 geometry (340px, 5:7, soft shadow).
 *
 *   choice  → swipe ← Sign in  /  Sign up → swipe
 *   login   → handle+password card (+ Google / guest)
 *   register→ name+handle+password card
 *
 * Calls onLogin(user) on success.
 */
export default function LoginPage({ onLogin }) {
  const t = useT()
  const [step, setStep] = useState('choice')   // 'choice' | 'login' | 'register'
  const [busy, setBusy] = useState(null)       // 'login' | 'register' | 'google' | 'guest' | null
  const [error, setError] = useState(null)
  /* Gesture-intro popup shown once on load (in-memory only → re-shows on reload,
     handy for design review; persist to localStorage for a real one-time intro). */
  const [showIntro, setShowIntro] = useState(true)

  useEffect(() => { applyTheme(getTheme()); applyFont(getFont()) }, [])

  const isBusy = busy !== null
  const goto = (s) => { setError(null); setStep(s) }

  async function run(kind, fn) {
    if (isBusy) return
    setError(null); setBusy(kind)
    try { onLogin(await fn()) }
    catch (err) { setError(err?.message || t(`login.error.${kind === 'register' ? 'register' : kind === 'google' ? 'google' : 'login'}`)) }
    finally { setBusy(null) }
  }

  const caption = t(
    step === 'choice' ? 'login.caption.choice'
    : step === 'login' ? 'login.caption.login'
    : 'login.caption.register'
  )

  return (
    <div style={shell}>
      <main style={{ width: '100%', maxWidth: 460, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
        <header style={{ textAlign: 'center' }}>
          <h1 style={{ fontSize: 26, fontWeight: 700, letterSpacing: 'var(--ls-wordmark)', color: 'var(--color-text)', margin: 0 }}>
            ARCHIBE
          </h1>
          <p style={{ fontSize: 13, color: 'var(--color-text-muted)', marginTop: 8, lineHeight: 1.5 }}>{t('login.tagline')}</p>
        </header>

        {step === 'choice' && (
          <ChoiceCard t={t} disabled={isBusy} onPick={(s) => goto(s)} />
        )}

        {step === 'login' && (
          <LoginCard
            t={t} busy={busy} error={error}
            onBack={() => goto('choice')}
            onSubmit={(handle, password) => run('login', () => login(handle, password))}
            onGoogle={() => run('google', () => socialLogin(null))}
            onGuest={() => run('guest', () => guestLogin({ display_name: 'Guest', consent_accepted: true, consent_policy_version: 1 }))}
          />
        )}

        {step === 'register' && (
          <RegisterCard
            t={t} busy={busy} error={error}
            onBack={() => goto('choice')}
            onSubmit={(handle, password, name) => run('register', () => register(handle, password, name))}
          />
        )}

        {/* card summary caption */}
        <p style={{ fontSize: 13, color: 'var(--color-text-muted)', textAlign: 'center', lineHeight: 1.5, margin: 0 }}>{caption}</p>
      </main>

      {showIntro && <IntroOverlay t={t} onDone={() => setShowIntro(false)} />}
    </div>
  )
}

/* ───────────────────────── gesture-intro popup ───────────────────────── */
function IntroOverlay({ t, onDone }) {
  return (
    <div style={introBackdrop} role="dialog" aria-modal="true" aria-label={t('login.intro.title')}>
      <div className="lp-card-in" style={introModal}>
        <div style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
          <p style={eyebrow}>{t('login.intro.eyebrow')}</p>
          <LangToggle />
        </div>
        <h2 style={{ ...cardTitle, fontSize: 24, textAlign: 'center', width: '100%' }}>{t('login.intro.title')}</h2>

        <div style={{ flexGrow: 1 }} />{/* center the demo+body block between title and CTA */}

        {/* animated swipe demo */}
        <div style={demoStage}>
          <span className="lp-arrow-left" style={{ ...demoArrow, left: 0 }}>←</span>
          <div className="lp-swipe-demo" style={demoCard}>
            <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: 'var(--ls-wordmark)', color: 'var(--color-text-muted)' }}>ARCHIBE</span>
          </div>
          <span className="lp-arrow-right" style={{ ...demoArrow, right: 0 }}>→</span>
        </div>

        <p style={{ fontSize: 14, color: 'var(--color-text-muted)', lineHeight: 1.6, textAlign: 'center', whiteSpace: 'pre-line', margin: 0 }}>
          {t('login.intro.body')}
        </p>

        <div style={{ flexGrow: 1 }} />{/* push CTA to the bottom, matching the card layout */}
        <button type="button" className="lp-cta" onClick={onDone} style={{ ...primaryCta(false), width: '100%' }}>
          {t('login.intro.cta')}
        </button>
      </div>
    </div>
  )
}

/* ───────────────────────── language toggle (Profile-tab idiom) ───────────────────────── */
function LangToggle() {
  useT()                       // subscribe → re-render on language change
  const current = getLang()
  return (
    /* stopPropagation so the choice card's drag handler (setPointerCapture) doesn't
       swallow the toggle's click. Harmless on the form cards (no drag there). */
    <div
      onPointerDown={(e) => e.stopPropagation()}
      onPointerUp={(e) => e.stopPropagation()}
      style={{ display: 'inline-flex', gap: 2, padding: 3, background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-pill)' }}
    >
      {LANGS.map((l) => {
        const sel = current === l.id
        return (
          <button
            key={l.id} type="button" onClick={() => applyLang(l.id)} title={l.name}
            style={{
              padding: '3px 9px', borderRadius: 'var(--radius-pill)', border: 0,
              background: sel ? 'var(--color-bg)' : 'transparent',
              color: sel ? 'var(--color-text)' : 'var(--color-text-muted)',
              fontSize: 11, fontWeight: 600, letterSpacing: l.id === 'en' ? '0.1em' : '0.02em',
              cursor: 'pointer', boxShadow: sel ? '0 1px 3px rgba(0,0,0,0.12)' : 'none',
              transition: 'background var(--motion-fast), color var(--motion-fast)',
            }}
          >{l.preview}</button>
        )
      })}
    </div>
  )
}

/* ───────────────────────── swipe choice card ─────────────────────────
   Uses react-tinder-card (same lib + config as the original archi-tinder login)
   so the swipe/fly-off physics are byte-for-byte the original — full-diagonal
   animateOut, spring drag, position swipeRequirement, 120px threshold. */
function ChoiceCard({ t, disabled, onPick }) {
  const pending = useRef(null)
  const [intent, setIntent] = useState(null)   // live highlight when dragged past threshold

  /* These MUST be stable across renders: react-tinder-card re-binds its drag
     listeners whenever a callback / preventSwipe identity changes, which would
     abort an in-progress swipe the moment setIntent re-renders mid-drag. */
  const onSwipe = useCallback((dir) => { if (dir === 'left' || dir === 'right') pending.current = dir }, [])
  const onCardLeftScreen = useCallback(() => {
    // left = Sign in, right = Sign up (mirrors archi-tinder)
    if (pending.current === 'left') onPick('login')
    else if (pending.current === 'right') onPick('register')
  }, [onPick])
  const onFulfilled = useCallback((dir) => { if (dir === 'left' || dir === 'right') setIntent(dir) }, [])
  const onUnfulfilled = useCallback(() => setIntent(null), [])
  const preventSwipe = useMemo(() => (disabled ? ['up', 'down', 'left', 'right'] : ['up', 'down']), [disabled])

  return (
    <div className="lp-card-in" style={deckWrap}>
      {/* depth: two faux cards behind */}
      <div style={{ ...cardBase, position: 'absolute', inset: 0, transform: 'translateY(14px) scale(0.94)', opacity: 0.4, pointerEvents: 'none' }} />
      <div style={{ ...cardBase, position: 'absolute', inset: 0, transform: 'translateY(7px) scale(0.97)', opacity: 0.7, pointerEvents: 'none' }} />

      <TinderCard
        className="lp-tinder"
        onSwipe={onSwipe}
        onCardLeftScreen={onCardLeftScreen}
        onSwipeRequirementFulfilled={onFulfilled}
        onSwipeRequirementUnfulfilled={onUnfulfilled}
        preventSwipe={preventSwipe}
        swipeRequirementType="position"
        swipeThreshold={120}
      >
        <div style={{
          ...cardBase, position: 'absolute', inset: 0,
          display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
          cursor: disabled ? 'default' : 'grab', userSelect: 'none', touchAction: 'pan-y',
        }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
              <p style={eyebrow}>{t('login.choice.eyebrow')}</p>
              <LangToggle />
            </div>
            <h2 style={cardTitle}>{t('login.choice.title')}</h2>
          </div>

          {/* gesture explanation (NOT buttons) — plain swipe hints, color-coded */}
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 12 }}>
            <GestureHint side="left" active={intent === 'left'} accent="var(--color-accent-1)"
              label={t('login.choice.left')} sub={t('login.choice.left.sub')} />
            <GestureHint side="right" active={intent === 'right'} accent="var(--color-accent-1)"
              label={t('login.choice.right')} sub={t('login.choice.right.sub')} />
          </div>
        </div>
      </TinderCard>
    </div>
  )
}

/* A swipe-direction explanation — text + arrow, no border/background (not a button). */
function GestureHint({ side, active, accent, label, sub }) {
  const isLeft = side === 'left'
  const arrow = isLeft ? '←' : '→'
  return (
    <div style={{
      display: 'flex', flexDirection: 'column', alignItems: isLeft ? 'flex-start' : 'flex-end', gap: 3,
      opacity: active ? 1 : 0.85, transition: 'opacity var(--motion-fast) var(--ease)',
    }}>
      <span style={{
        fontSize: 16, fontWeight: 700, color: active ? accent : 'var(--color-text-2)',
        display: 'inline-flex', alignItems: 'center', gap: 6,
        transition: 'color var(--motion-fast) var(--ease)',
      }}>
        {isLeft ? <>{arrow} {label}</> : <>{label} {arrow}</>}
      </span>
      <span style={{ fontSize: 12, fontWeight: 500, color: 'var(--color-text-dim)' }}>{sub}</span>
    </div>
  )
}

/* ───────────────────────── login form card ───────────────────────── */
function LoginCard({ t, busy, error, onBack, onSubmit, onGoogle, onGuest }) {
  const [handle, setHandle] = useState('')
  const [password, setPassword] = useState('')
  const isBusy = busy !== null
  const can = handle.trim() && password
  const submit = (e) => { e.preventDefault(); if (can && !isBusy) onSubmit(handle.trim(), password) }

  return (
    <form onSubmit={submit} className="lp-card-in" style={formCard}>
      <CardHead t={t} onBack={onBack} disabled={isBusy} />
      <Field label={t('login.field.handle')} value={handle} onChange={setHandle}
        placeholder={t('login.field.handle.placeholder')} autoComplete="username" disabled={isBusy} />
      <Field label={t('login.field.password')} value={password} onChange={setPassword} type="password"
        placeholder={t('login.field.password.placeholder')} autoComplete="current-password" disabled={isBusy} />
      {error && <ErrLine>{error}</ErrLine>}

      <Divider t={t} />{/* 또는 — between password and the Google button */}
      <button type="button" className="lp-btn" onClick={onGoogle} disabled={isBusy} style={secondaryBtn(isBusy)}>
        {busy === 'google' ? <Spinner /> : t('login.google')}
      </button>
      <button type="button" className="lp-btn" onClick={onGuest} disabled={isBusy} style={ghostBtn(isBusy)}>
        {busy === 'guest' ? <Spinner /> : t('login.guest')}
      </button>

      <div style={{ flexGrow: 1 }} />{/* push the main button to the card bottom */}
      <button type="submit" className="lp-cta" disabled={isBusy || !can} style={primaryCta(isBusy || !can)}>
        {busy === 'login' ? <Spinner /> : t('login.submit.login')}
      </button>
    </form>
  )
}

/* ───────────────────────── register form card ───────────────────────── */
function RegisterCard({ t, busy, error, onBack, onSubmit }) {
  const [name, setName] = useState('')
  const [handle, setHandle] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [localErr, setLocalErr] = useState(null)   // client-side validation (e.g. mismatch)
  const isBusy = busy !== null
  const can = handle.trim().length >= 3 && password.length >= 8 && confirm.length > 0
  const submit = (e) => {
    e.preventDefault()
    if (isBusy || !can) return
    if (password !== confirm) { setLocalErr(t('login.error.mismatch')); return }
    setLocalErr(null)
    onSubmit(handle.trim(), password, name)
  }

  return (
    <form onSubmit={submit} className="lp-card-in" style={formCard}>
      <CardHead t={t} onBack={onBack} disabled={isBusy} />
      <Field label={t('login.field.name')} value={name} onChange={setName}
        placeholder={t('login.field.name.placeholder')} disabled={isBusy} />
      <Field label={t('login.field.handle')} value={handle} onChange={setHandle}
        placeholder={t('login.field.handle.placeholder')} autoComplete="username" disabled={isBusy} />
      <Field label={t('login.field.password')} value={password} onChange={(v) => { setPassword(v); setLocalErr(null) }} type="password"
        placeholder={t('login.field.password.placeholder')} autoComplete="new-password"
        hint={t('login.field.password.hint')} disabled={isBusy} />
      <Field label={t('login.field.passwordConfirm')} value={confirm} onChange={(v) => { setConfirm(v); setLocalErr(null) }} type="password"
        placeholder={t('login.field.passwordConfirm.placeholder')} autoComplete="new-password" disabled={isBusy} />
      {(localErr || error) && <ErrLine>{localErr || error}</ErrLine>}

      <div style={{ flexGrow: 1 }} />{/* push the main button to the card bottom */}
      <button type="submit" className="lp-cta" disabled={isBusy || !can} style={primaryCta(isBusy || !can)}>
        {busy === 'register' ? <Spinner /> : t('login.submit.register')}
      </button>
    </form>
  )
}

/* ───────────────────────── small parts ───────────────────────── */
function CardHead({ t, onBack, disabled }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
      <button type="button" onClick={onBack} disabled={disabled} aria-label={t('login.back')}
        style={{ width: 34, height: 34, borderRadius: '50%', border: '1px solid var(--color-border)', background: 'var(--color-bg)', color: 'var(--color-text)', cursor: disabled ? 'default' : 'pointer', fontSize: 16, lineHeight: 1, flexShrink: 0 }}>←</button>
      <LangToggle />
    </div>
  )
}

function Field({ label, value, onChange, type = 'text', placeholder, autoComplete, hint, disabled }) {
  return (
    <label style={{ display: 'block' }}>
      <span style={labelStyle}>{label}</span>
      <input
        className="lp-input"
        style={field} type={type} value={value} onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder} autoComplete={autoComplete}
        autoCapitalize="off" spellCheck={false} disabled={disabled} maxLength={128}
      />
      {hint && <span style={hintStyle}>{hint}</span>}
    </label>
  )
}

/* Warning line — below the inputs, red (design.md §1.3 destructive). Same position
   + style for client-side and any backend-surfaced messages. */
const ErrLine = ({ children }) => <div style={{ fontSize: 12, color: 'var(--color-destructive)', lineHeight: 1.5 }}>{children}</div>

function Divider({ t }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <span style={{ flex: 1, height: 1, background: 'var(--color-border)' }} />
      <span style={{ fontSize: 12, color: 'var(--color-text-dim)', fontWeight: 600 }}>{t('login.divider')}</span>
      <span style={{ flex: 1, height: 1, background: 'var(--color-border)' }} />
    </div>
  )
}

function Spinner() {
  return <span aria-hidden="true" style={{ width: 18, height: 18, border: '2px solid currentColor', borderTopColor: 'transparent', borderRadius: '50%', display: 'inline-block', animation: 'spin 0.7s linear infinite' }} />
}

/* ───────────────────────── styles ───────────────────────── */
const shell = {
  width: '100%', minHeight: '100vh', boxSizing: 'border-box',
  display: 'flex', alignItems: 'center', justifyContent: 'center',
  padding: 20, background: 'var(--color-bg)',
  overflow: 'hidden',   // clip the card flying off-screen so it never spawns scrollbars
}
const deckWrap = { position: 'relative', width: `min(${CARD_W}px, 100%)`, height: CARD_H }
const cardBase = {
  background: 'var(--color-surface)',
  border: '1px solid var(--color-border-soft)',   // kept for light-on-light definition (§8.6 photo card is borderless)
  borderRadius: 'var(--radius-lg)',                // §8.6 card-radius 20
  boxShadow: '0 12px 32px rgba(0,0,0,0.3)',        // §8.6 card-shadow
  padding: 26,
}
const formCard = {
  ...cardBase, width: `min(${CARD_W}px, 100%)`, height: CARD_H,
  display: 'flex', flexDirection: 'column', gap: 14,
  overflowY: 'auto',   // safety net only — at CARD_H the tallest form already fits
}
/* intro popup (design.md §8.10 modal — themed surface, radius-xl, dim backdrop) */
const introBackdrop = {
  position: 'fixed', inset: 0, zIndex: 50,
  display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20,
  background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(6px)', WebkitBackdropFilter: 'blur(6px)',
}
const introModal = {
  width: `min(${CARD_W}px, 100%)`, height: CARD_H, boxSizing: 'border-box',  // same size as the cards behind
  display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16,
  background: 'var(--color-surface)', border: '1px solid var(--color-border-soft)',
  borderRadius: 'var(--radius-lg)', boxShadow: '0 24px 64px rgba(0,0,0,0.45)', padding: 26,
  overflowY: 'auto',
}
const demoStage = { position: 'relative', width: '100%', height: 168, display: 'flex', alignItems: 'center', justifyContent: 'center' }
const demoArrow = { position: 'absolute', fontSize: 24, fontWeight: 700, top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-dim)' }
const demoCard = {
  width: 112, height: 148, borderRadius: 'var(--radius-md)',
  background: 'linear-gradient(160deg, var(--color-surface-2), var(--color-bg))',
  border: '1px solid var(--color-border-soft)', boxShadow: '0 10px 26px rgba(0,0,0,0.28)',
  display: 'flex', alignItems: 'flex-start', padding: 12,
}
const eyebrow = { margin: 0, fontSize: 11, fontWeight: 700, letterSpacing: 'var(--ls-caps)', textTransform: 'uppercase', color: 'var(--color-accent-1)' }
const cardTitle = { margin: 0, fontSize: 26, fontWeight: 700, lineHeight: 1.15, letterSpacing: 'var(--ls-tight)', color: 'var(--color-text)' }

/* §8.1 Primary CTA — gradient, radius-md, weight 600, min-height 44 */
const primaryCta = (disabled) => ({
  display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
  minHeight: 48, padding: '14px 16px', border: 0, borderRadius: 'var(--radius-md)',
  background: 'linear-gradient(135deg, var(--color-accent-1), var(--color-accent-2))',
  color: '#fff', fontSize: 15, fontWeight: 600, cursor: disabled ? 'default' : 'pointer', opacity: disabled ? 0.55 : 1,
})
/* §8.2 Secondary — surface fill + border */
const secondaryBtn = (disabled) => ({
  display: 'inline-flex', alignItems: 'center', justifyContent: 'center', minHeight: 44, padding: '14px 16px',
  background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)',
  color: 'var(--color-text)', fontSize: 14, fontWeight: 600, cursor: disabled ? 'default' : 'pointer', opacity: disabled ? 0.6 : 1,
})
/* §8.3 Ghost — transparent + border (weakest emphasis) */
const ghostBtn = (disabled) => ({
  display: 'inline-flex', alignItems: 'center', justifyContent: 'center', minHeight: 44, padding: '14px 16px',
  background: 'transparent', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)',
  color: 'var(--color-text-muted)', fontSize: 14, fontWeight: 500, cursor: disabled ? 'default' : 'pointer', opacity: disabled ? 0.6 : 1,
})
