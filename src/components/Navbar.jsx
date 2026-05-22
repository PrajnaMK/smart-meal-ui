import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const links = [
  { to: '/', label: 'Dashboard', icon: '📊' },
  { to: '/log', label: 'Log Meal', icon: '🍽️' },
  { to: '/restaurant', label: 'Restaurant', icon: '🗺️' },
  { to: '/recipes', label: 'Recipes', icon: '📖' },
  { to: '/weekly', label: 'Weekly', icon: '📈' },
  { to: '/weight', label: 'Weight', icon: '⚖️' },
]

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => { logout(); navigate('/login') }

  return (
    <nav style={{
      background: 'var(--surface)', borderBottom: '1px solid var(--border)',
      padding: '0 32px', display: 'flex', alignItems: 'center',
      justifyContent: 'space-between', height: 56, position: 'sticky', top: 0, zIndex: 100,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 32 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, fontSize: 16 }}>
          <span style={{ fontSize: 20 }}>💪</span> SmartMeal
        </div>
        <div style={{ display: 'flex', gap: 4 }}>
          {links.map(l => (
            <NavLink key={l.to} to={l.to} end={l.to === '/'}
              style={({ isActive }) => ({
                padding: '6px 14px', borderRadius: 8, fontSize: 13, fontWeight: 500,
                color: isActive ? 'var(--accent)' : 'var(--text-dim)',
                background: isActive ? 'var(--accent-dim)' : 'transparent',
                textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 6,
                transition: 'all 0.15s',
              })}>
              <span>{l.icon}</span> {l.label}
            </NavLink>
          ))}
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 13 }}>
        <span style={{ color: 'var(--text-muted)' }}>Hi, {user?.name?.split(' ')[0]}</span>
        <NavLink to="/setup"
          style={({ isActive }) => ({
            padding: '6px 14px', borderRadius: 8, fontSize: 13, fontWeight: 500,
            color: isActive ? 'var(--accent)' : 'var(--text-dim)',
            background: isActive ? 'var(--accent-dim)' : 'transparent',
            textDecoration: 'none',
          })}>
          Profile
        </NavLink>
        <button className="btn btn-secondary" style={{ padding: '6px 14px', fontSize: 13 }} onClick={handleLogout}>
          Sign out
        </button>
      </div>
    </nav>
  )
}
