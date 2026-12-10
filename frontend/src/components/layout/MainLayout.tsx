import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'
import './MainLayout.css'

function MainLayout() {
  return (
    <div className="app-layout">
      <Sidebar />

      <main className="main-content">
        <header className="top-header">
          <div>
            <span className="header-label">WORKSPACE</span>
            <h1>IntentGuard AI</h1>
          </div>
        </header>

        <div className="page-content">
          <Outlet />
        </div>
      </main>
    </div>
  )
}

export default MainLayout
