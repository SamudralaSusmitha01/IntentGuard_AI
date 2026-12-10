import WelcomeSection from '../components/dashboard/WelcomeSection'
import StatsGrid from '../components/dashboard/StatsGrid'
import CurrentSession from '../components/dashboard/CurrentSession'
import DistractionOverview from '../components/dashboard/DistractionOverview'
import RecentActivity from '../components/dashboard/RecentActivity'
import './Dashboard.css'

function Dashboard() {
  return (
    <div className="dashboard-page">
      <WelcomeSection />

      <StatsGrid />

      <div className="dashboard-main-grid">
        <CurrentSession />
        <DistractionOverview />
      </div>

      <RecentActivity />
    </div>
  )
}

export default Dashboard
