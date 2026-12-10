import { NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  Target,
  Timer,
  Activity,
  Settings,
  ShieldCheck,
  LogOut,
} from 'lucide-react'

import { useAuth } from '../../context/useAuth'
import './Sidebar.css'

const navigationItems = [
  { name: 'Dashboard', path: '/', icon: LayoutDashboard },
  { name: 'Intentions', path: '/intentions', icon: Target },
  { name: 'Focus Sessions', path: '/sessions', icon: Timer },
  { name: 'Activity History', path: '/activity', icon: Activity },
]

function Sidebar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="brand-icon">
          <ShieldCheck size={23} />
        </div>

        <div className="brand-text">
          <h2>IntentGuard</h2>
          <span>AI FOCUS ASSISTANT</span>
        </div>
      </div>

      <div className="sidebar-section-label">WORKSPACE</div>

      <nav className="sidebar-navigation">
        {navigationItems.map((item) => {
          const Icon = item.icon

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? 'active' : ''}`
              }
            >
              <Icon size={19} />
              <span>{item.name}</span>
            </NavLink>
          )
        })}
      </nav>

      <div className="sidebar-bottom">
        <NavLink
          to="/settings"
          className={({ isActive }) =>
            `sidebar-link ${isActive ? 'active' : ''}`
          }
        >
          <Settings size={19} />
          <span>Settings</span>
        </NavLink>

        <button
          type="button"
          className="sidebar-link sidebar-logout"
          onClick={handleLogout}
        >
          <LogOut size={19} />
          <span>Sign Out</span>
        </button>

        <div className="sidebar-footer">
          <div className="footer-status-dot" />
          <span>{user?.username ?? 'Authenticated user'}</span>
        </div>
      </div>
    </aside>
  )
}

export default Sidebar