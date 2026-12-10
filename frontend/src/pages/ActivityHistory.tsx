import { useState } from 'react'
import {
  Search,
  Clock,
  CalendarDays,
  Code2,
  Globe,
  PlayCircle,
  FileText,
  Eye,
  X,
  Activity,
} from 'lucide-react'
import './ActivityHistory.css'

type ActivityCategory =
  | 'Development'
  | 'Browser'
  | 'Entertainment'
  | 'Productivity'

type ActivityRecord = {
  id: number
  application: string
  category: ActivityCategory
  title: string
  startTime: string
  duration: number
  description: string
}

const initialActivities: ActivityRecord[] = [
  {
    id: 1,
    application: 'Visual Studio Code',
    category: 'Development',
    title: 'Working on React components',
    startTime: '2026-12-07T09:15:00',
    duration: 65,
    description: 'Developing the IntentGuard AI frontend.',
  },
  {
    id: 2,
    application: 'Google Chrome',
    category: 'Browser',
    title: 'Researching React documentation',
    startTime: '2026-12-07T10:20:00',
    duration: 25,
    description: 'Reading documentation about React hooks and routing.',
  },
  {
    id: 3,
    application: 'YouTube',
    category: 'Entertainment',
    title: 'Watching recommended videos',
    startTime: '2026-12-06T19:00:00',
    duration: 35,
    description: 'Illustrative entertainment activity.',
  },
  {
    id: 4,
    application: 'Notepad',
    category: 'Productivity',
    title: 'Writing project notes',
    startTime: '2026-12-06T16:00:00',
    duration: 20,
    description: 'Preparing notes for project development.',
  },
  {
    id: 5,
    application: 'Visual Studio Code',
    category: 'Development',
    title: 'Implementing dashboard layout',
    startTime: '2026-12-06T14:00:00',
    duration: 90,
    description: 'Building the dashboard and reusable UI components.',
  },
  {
    id: 6,
    application: 'Google Chrome',
    category: 'Browser',
    title: 'Learning TypeScript',
    startTime: '2026-12-05T11:30:00',
    duration: 45,
    description: 'Studying TypeScript interfaces and types.',
  },
  {
    id: 7,
    application: 'Notepad',
    category: 'Productivity',
    title: 'Planning daily tasks',
    startTime: '2026-12-05T09:00:00',
    duration: 15,
    description: 'Organizing development tasks.',
  },
]

const categoryIcons = {
  Development: Code2,
  Browser: Globe,
  Entertainment: PlayCircle,
  Productivity: FileText,
}

function formatDuration(minutes: number) {
  const hours = Math.floor(minutes / 60)
  const remainingMinutes = minutes % 60

  if (hours === 0) return `${remainingMinutes} min`
  if (remainingMinutes === 0) return `${hours} hr`

  return `${hours} hr ${remainingMinutes} min`
}

function formatDate(date: string) {
  return new Date(date).toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

function ActivityHistory() {
  const [activities] = useState<ActivityRecord[]>(initialActivities)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [sort, setSort] = useState('newest')
  const [selectedActivity, setSelectedActivity] =
    useState<ActivityRecord | null>(null)

  const totalDuration = activities.reduce(
    (total, activity) => total + activity.duration,
    0,
  )

  const uniqueApplications = new Set(
    activities.map((activity) => activity.application),
  ).size

  const filteredActivities = (() => {
    const result = activities.filter((activity) => {
      const query = search.toLowerCase()

      const matchesSearch =
        activity.application.toLowerCase().includes(query) ||
        activity.title.toLowerCase().includes(query)

      const matchesCategory =
        category === 'All' || activity.category === category

      return matchesSearch && matchesCategory
    })

    return [...result].sort((a, b) => {
      if (sort === 'oldest') {
        return (
          new Date(a.startTime).getTime() -
          new Date(b.startTime).getTime()
        )
      }

      if (sort === 'longest') {
        return b.duration - a.duration
      }

      return (
        new Date(b.startTime).getTime() -
        new Date(a.startTime).getTime()
      )
    })
  })()

  const categories = [
    'All',
    'Development',
    'Browser',
    'Entertainment',
    'Productivity',
  ]

  return (
    <div className="activity-page">
      <div className="activity-heading">
        <div>
          <span className="activity-eyebrow">MONITORING OVERVIEW</span>
          <h1>Activity History</h1>
          <p>Review application activity and understand how your time is spent.</p>
        </div>
      </div>

      <div className="activity-stats">
        <div className="activity-stat-card">
          <div className="activity-stat-icon purple">
            <Clock size={20} />
          </div>
          <span>Total Activity Time</span>
          <h2>{formatDuration(totalDuration)}</h2>
          <small>Across recorded activities</small>
        </div>

        <div className="activity-stat-card">
          <div className="activity-stat-icon green">
            <Activity size={20} />
          </div>
          <span>Recorded Activities</span>
          <h2>{activities.length}</h2>
          <small>Sample activity records</small>
        </div>

        <div className="activity-stat-card">
          <div className="activity-stat-icon blue">
            <FileText size={20} />
          </div>
          <span>Applications Used</span>
          <h2>{uniqueApplications}</h2>
          <small>Unique applications</small>
        </div>

        <div className="activity-stat-card">
          <div className="activity-stat-icon orange">
            <CalendarDays size={20} />
          </div>
          <span>Average Activity</span>
          <h2>
            {formatDuration(
              activities.length > 0
                ? Math.round(totalDuration / activities.length)
                : 0,
            )}
          </h2>
          <small>Per activity record</small>
        </div>
      </div>

      <section className="activity-history-card">
        <div className="activity-section-heading">
          <div>
            <h2>Activity Timeline</h2>
            <p>Explore your recorded application activity.</p>
          </div>

          <span>{filteredActivities.length} results</span>
        </div>

        <div className="activity-toolbar">
          <div className="activity-search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search applications or activities..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <select
            value={sort}
            onChange={(event) => setSort(event.target.value)}
            aria-label="Sort activities"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="longest">Longest Duration</option>
          </select>
        </div>

        <div className="activity-category-tabs">
          {categories.map((item) => (
            <button
              key={item}
              className={category === item ? 'active' : ''}
              onClick={() => setCategory(item)}
            >
              {item}
            </button>
          ))}
        </div>

        <div className="activity-list">
          {filteredActivities.length > 0 ? (
            filteredActivities.map((activity) => {
              const Icon = categoryIcons[activity.category]

              return (
                <div className="activity-item" key={activity.id}>
                  <div className={`activity-app-icon ${activity.category.toLowerCase()}`}>
                    <Icon size={21} />
                  </div>

                  <div className="activity-item-content">
                    <h3>{activity.application}</h3>
                    <p>{activity.title}</p>

                    <div className="activity-item-meta">
                      <span>
                        <CalendarDays size={14} />
                        {formatDate(activity.startTime)}
                      </span>
                      <span>
                        <Clock size={14} />
                        {formatDuration(activity.duration)}
                      </span>
                    </div>
                  </div>

                  <span
                    className={`activity-category-badge ${activity.category.toLowerCase()}`}
                  >
                    {activity.category}
                  </span>

                  <button
                    className="activity-details-button"
                    onClick={() => setSelectedActivity(activity)}
                    aria-label={`View ${activity.application} activity details`}
                  >
                    <Eye size={17} />
                    <span>Details</span>
                  </button>
                </div>
              )
            })
          ) : (
            <div className="activity-empty-state">
              <Activity size={34} />
              <h3>No activities found</h3>
              <p>Try another search term or category.</p>
            </div>
          )}
        </div>
      </section>

      {selectedActivity && (
        <div
          className="activity-modal-overlay"
          onClick={() => setSelectedActivity(null)}
        >
          <div
            className="activity-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="activity-modal-header">
              <div>
                <span>ACTIVITY DETAILS</span>
                <h2>Activity Record</h2>
              </div>

              <button
                onClick={() => setSelectedActivity(null)}
                aria-label="Close activity details"
              >
                <X size={20} />
              </button>
            </div>

            <div className="activity-detail-content">
              <span>Application</span>
              <h3>{selectedActivity.application}</h3>

              <span>Activity</span>
              <p>{selectedActivity.title}</p>

              <span>Category</span>
              <p>{selectedActivity.category}</p>

              <span>Start Time</span>
              <p>{formatDate(selectedActivity.startTime)}</p>

              <span>Duration</span>
              <p>{formatDuration(selectedActivity.duration)}</p>

              <span>Description</span>
              <p>{selectedActivity.description}</p>
            </div>

            <button
              className="activity-modal-close"
              onClick={() => setSelectedActivity(null)}
            >
              Close
            </button>
          </div>
        </div>
      )}

      <p className="activity-demo-note">
        Frontend demonstration only. Activity records are illustrative sample
        data. Actual application monitoring is not yet implemented.
      </p>
    </div>
  )
}

export default ActivityHistory