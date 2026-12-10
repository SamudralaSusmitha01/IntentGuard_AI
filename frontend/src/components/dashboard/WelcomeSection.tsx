import { CalendarDays } from 'lucide-react'
import './WelcomeSection.css'

function WelcomeSection() {
  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  })

  return (
    <section className="welcome-section">
      <div>
        <span className="welcome-eyebrow">YOUR PRODUCTIVITY OVERVIEW</span>
        <h2>Welcome back!</h2>
        <p>Stay focused, track your intentions, and make every session count.</p>
      </div>

      <div className="welcome-date">
        <CalendarDays size={18} />
        <span>{today}</span>
      </div>
    </section>
  )
}

export default WelcomeSection
