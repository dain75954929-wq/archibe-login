import { useState } from 'react'
import ProfilePage from './pages/ProfilePage.jsx'
import LoginPage from './pages/LoginPage.jsx'
import { getAccess } from './api/core.js'
import { logout as apiLogout } from './api/auth.js'

/* Standalone Profile-tab module. In the real app these would be routes
   (e.g. /login, /user/me) inside the main layout + TabBar. Here we gate on a
   stored access token: no token → LoginPage, otherwise → ProfilePage.
   (USE_MOCK auth stores a placeholder token, so the flow works with no backend.) */
export default function App() {
  const [authed, setAuthed] = useState(() => !!getAccess())

  const handleLogout = async () => {
    await apiLogout()      // blacklist refresh (real backend) + clear local tokens
    setAuthed(false)       // → renders LoginPage
  }

  if (!authed) {
    return <LoginPage onLogin={() => setAuthed(true)} />
  }
  return <ProfilePage onLogout={handleLogout} />
}
