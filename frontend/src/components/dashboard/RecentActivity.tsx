import {
  Code2,
  Globe,
  FileText,
  Video,
  Clock,
} from 'lucide-react'
import './RecentActivity.css'

const activities = [
  {
    application: 'Visual Studio Code',
    description: 'Working on AI/ML project',
    time: '10:30 AM',
    status: 'Focused',
    icon: Code2,
    type: 'focused',
  },
  {
    application: 'Google Chrome',
    description: 'Reading technical documentation',
    time: '10:15 AM',
    status: 'Focused',
    icon: Globe,
    type: 'focused',
  },
  {
    application: 'YouTube',
    description: 'Watching unrelated video',
    time: '09:52 AM',
    status: 'Distraction',
        icon: Video,
    type: 'distracted',
  },
  {
    application: 'Notepad',
    description: 'Writing project notes',
    time: '09:35 AM',
    status: 'Focused',
    icon: FileText,
    type: 'focused',
  },
]

function RecentActivity() {
  return (
    <section className="recent-activity-card">
      <div className="recent-activity-heading">
        <div>
          <span className="section-eyebrow">MONITORING HISTORY</span>
          <h3>Recent Activity</h3>
        </div>

        <button className="activity-view-button" type="button">
          View All
        </button>
      </div>

      <div className="activity-list">
        {activities.map((activity, index) => {
          const Icon = activity.icon

          return (
            <div className="activity-item" key={`${activity.application}-${index}`}>
              <div className="activity-app-icon">
                <Icon size={19} />
              </div>

              <div className="activity-details">
                <h4>{activity.application}</h4>
                <p>{activity.description}</p>
              </div>

              <div className="activity-meta">
                <span className={`activity-status ${activity.type}`}>
                  {activity.status}
                </span>

                <span className="activity-time">
                  <Clock size={12} />
                  {activity.time}
                </span>
              </div>
            </div>
          )
        })}
      </div>

      <p className="activity-demo-note">
        Illustrative sample activities. Live monitoring is not connected.
      </p>
    </section>
  )
}

export default RecentActivity
