import { Navigate, Route, Routes } from 'react-router-dom'

import MainLayout from './components/layout/MainLayout'
import ProtectedRoute from './components/ProtectedRoute'

import AuthPage from './pages/AuthPage'
import Dashboard from './pages/Dashboard'
import Intentions from './pages/Intentions'
import FocusSessions from './pages/FocusSessions'
import ActivityHistory from './pages/ActivityHistory'
import Settings from './pages/Settings'

function App() {
  return (
    <Routes>
      {/* Public authentication route */}
      <Route path="/login" element={<AuthPage />} />

      {/* Protected application routes */}
      <Route element={<ProtectedRoute />}>
        <Route element={<MainLayout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/intentions" element={<Intentions />} />
          <Route path="/sessions" element={<FocusSessions />} />
          <Route path="/activity" element={<ActivityHistory />} />
          <Route path="/settings" element={<Settings />} />
        </Route>
      </Route>

      {/* Fallback route */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App