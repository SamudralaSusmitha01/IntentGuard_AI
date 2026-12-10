import { AlertTriangle } from 'lucide-react'
import './DistractionOverview.css'

const distractionData = [
  { label: 'High Severity', count: 2, color: 'high', percentage: 25 },
  { label: 'Medium Severity', count: 4, color: 'medium', percentage: 50 },
  { label: 'Low Severity', count: 2, color: 'low', percentage: 25 },
]

function DistractionOverview() {
  return (
    <section className="distraction-card">
      <div className="distraction-heading">
        <div>
          <span className="section-eyebrow">ACTIVITY ANALYSIS</span>
          <h3>Distraction Overview</h3>
        </div>
        <div className="distraction-icon">
          <AlertTriangle size={20} />
        </div>
      </div>

      <div className="distraction-total">
        <h2>8</h2>
        <span>Distractions detected today</span>
      </div>

      <div className="distraction-breakdown">
        {distractionData.map((item) => (
          <div className="severity-item" key={item.label}>
            <div className="severity-label">
              <span className={`severity-dot ${item.color}`} />
              <span>{item.label}</span>
              <strong>{item.count}</strong>
            </div>

            <div className="severity-track">
              <div
                className={`severity-fill ${item.color}`}
                style={{ width: `${item.percentage}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      <p className="distraction-note">
        Sample data for dashboard development. Actual detection will be connected later.
      </p>
    </section>
  )
}

export default DistractionOverview
