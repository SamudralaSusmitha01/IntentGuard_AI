import {
  Clock3,
  CheckCircle2,
  Target,
  AlertTriangle,
} from 'lucide-react'
import './StatsGrid.css'

const stats = [
  {
    label: 'Focus Time',
    value: '3h 25m',
    description: 'Total focused time today',
    icon: Clock3,
    color: 'purple',
  },
  {
    label: 'Completed Sessions',
    value: '5',
    description: 'Sessions completed today',
    icon: CheckCircle2,
    color: 'green',
  },
  {
    label: 'Focus Score',
    value: '87%',
    description: 'Your focus consistency',
    icon: Target,
    color: 'blue',
  },
  {
    label: 'Distractions',
    value: '8',
    description: 'Detected distractions today',
    icon: AlertTriangle,
    color: 'orange',
  },
]

function StatsGrid() {
  return (
    <section className="stats-grid">
      {stats.map((stat) => {
        const Icon = stat.icon

        return (
          <article className="stat-card" key={stat.label}>
            <div className={`stat-icon ${stat.color}`}>
              <Icon size={21} />
            </div>

            <div className="stat-information">
              <span className="stat-label">{stat.label}</span>
              <h3>{stat.value}</h3>
              <p>{stat.description}</p>
            </div>
          </article>
        )
      })}
    </section>
  )
}

export default StatsGrid
