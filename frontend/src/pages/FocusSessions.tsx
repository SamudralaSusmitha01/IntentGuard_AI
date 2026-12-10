import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Clock,
  Search,
  CalendarDays,
  CheckCircle2,
  Timer,
  Target,
  Eye,
  X,
  Play,
  Square,
  RefreshCw,
} from 'lucide-react'

import './FocusSessions.css'

import { getIntentions, type Intention } from '../api/intentions'
import {
  getSessions,
  startSession,
  endSession,
  type FocusSession,
} from '../api/sessions'

type SessionFilter = 'All' | 'Completed' | 'Active'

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

function getElapsedSeconds(session: FocusSession) {
  const start = new Date(session.start_time).getTime()
  const end = session.end_time
    ? new Date(session.end_time).getTime()
    : Date.now()

  return Math.max(0, Math.floor((end - start) / 1000))
}

function formatElapsedTime(seconds: number) {
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const remainingSeconds = seconds % 60

  return [
    String(hours).padStart(2, '0'),
    String(minutes).padStart(2, '0'),
    String(remainingSeconds).padStart(2, '0'),
  ].join(':')
}

function FocusSessions() {
  const [sessions, setSessions] = useState<FocusSession[]>([])
  const [intentions, setIntentions] = useState<Intention[]>([])

  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState(false)

  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [selectedIntention, setSelectedIntention] = useState('')
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<SessionFilter>('All')
  const [sort, setSort] = useState('newest')

  const [selectedSession, setSelectedSession] =
    useState<FocusSession | null>(null)

  const [currentTime, setCurrentTime] = useState(Date.now())

  const loadData = useCallback(async () => {
    try {
      setError('')

      const [sessionData, intentionData] = await Promise.all([
        getSessions(),
        getIntentions(),
      ])

      setSessions(sessionData)
      setIntentions(intentionData)

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load focus sessions.',
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadData()
  }, [loadData])

  // Update the active session timer every second.
  useEffect(() => {
    const timer = window.setInterval(() => {
      setCurrentTime(Date.now())
    }, 1000)

    return () => window.clearInterval(timer)
  }, [])

  const activeSession = sessions.find(
    (session) => session.status === 'active',
  )

  const getIntentionTitle = (intentionId: number) => {
    return (
      intentions.find(
        (intention) => intention.intention_id === intentionId,
      )?.title ?? `Intention #${intentionId}`
    )
  }

  const completedSessions = sessions.filter(
    (session) => session.status === 'completed',
  )

  const completedMinutes = completedSessions.reduce(
    (total, session) =>
      total + Math.floor(session.total_focus_duration / 60),
    0,
  )

  const completedCount = completedSessions.length

  const averageDuration =
    completedCount > 0
      ? Math.round(completedMinutes / completedCount)
      : 0

  const completionRate =
    sessions.length > 0
      ? Math.round((completedCount / sessions.length) * 100)
      : 0

  const filteredSessions = useMemo(() => {
    const result = sessions.filter((session) => {
      const intentionTitle = getIntentionTitle(session.intention_id)

      const matchesSearch = intentionTitle
        .toLowerCase()
        .includes(search.toLowerCase())

      const displayStatus =
        session.status === 'active' ? 'Active' : 'Completed'

      const matchesFilter =
        filter === 'All' || displayStatus === filter

      return matchesSearch && matchesFilter
    })

    return [...result].sort((a, b) => {
      if (sort === 'oldest') {
        return (
          new Date(a.start_time).getTime() -
          new Date(b.start_time).getTime()
        )
      }

      if (sort === 'longest') {
        return (
          b.total_focus_duration - a.total_focus_duration
        )
      }

      return (
        new Date(b.start_time).getTime() -
        new Date(a.start_time).getTime()
      )
    })
  }, [sessions, search, filter, sort, intentions])

  async function handleStartSession() {
    if (!selectedIntention) {
      setError('Please select an intention first.')
      return
    }

    try {
      setActionLoading(true)
      setError('')
      setSuccess('')

      const newSession = await startSession({
        intention_id: Number(selectedIntention),
      })

      setSessions((previous) => [newSession, ...previous])
      setSuccess('Focus session started successfully.')
      setSelectedIntention('')

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to start focus session.',
      )
    } finally {
      setActionLoading(false)
    }
  }

  async function handleEndSession() {
    if (!activeSession) return

    const confirmed = window.confirm(
      'Are you sure you want to end this focus session?',
    )

    if (!confirmed) return

    try {
      setActionLoading(true)
      setError('')
      setSuccess('')

      const updatedSession = await endSession(
        activeSession.session_id,
      )

      setSessions((previous) =>
        previous.map((session) =>
          session.session_id === updatedSession.session_id
            ? updatedSession
            : session,
        ),
      )

      setSuccess('Focus session completed successfully.')

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to end focus session.',
      )
    } finally {
      setActionLoading(false)
    }
  }

  const totalFocusSeconds = completedSessions.reduce(
    (total, session) =>
      total + session.total_focus_duration,
    0,
  )

  const totalMinutes = Math.floor(totalFocusSeconds / 60)

  const activeElapsedSeconds = activeSession
    ? Math.max(
        0,
        Math.floor(
          (currentTime -
            new Date(activeSession.start_time).getTime()) /
            1000,
        ),
      )
    : 0

  return (
    <div className="sessions-page">

      <div className="sessions-heading">
        <div>
          <span className="sessions-eyebrow">
            FOCUS MANAGEMENT
          </span>

          <h1>Focus Sessions</h1>

          <p>
            Start focused work, monitor your progress, and review
            your session history.
          </p>
        </div>
      </div>

      {error && (
        <div className="session-message error" role="alert">
          {error}
        </div>
      )}

      {success && (
        <div className="session-message success" role="status">
          {success}
        </div>
      )}

      {/* START SESSION */}

      <section className="session-control-card">

        <div className="session-control-heading">
          <div>
            <h2>Start a Focus Session</h2>
            <p>Select an intention to begin focused work.</p>
          </div>

          <Target size={23} />
        </div>

        {activeSession ? (
          <div className="active-session-panel">

            <div className="active-session-info">
              <span className="active-session-label">
                CURRENTLY FOCUSED
              </span>

              <h3>
                {getIntentionTitle(activeSession.intention_id)}
              </h3>

              <div className="active-session-timer">
                <Timer size={19} />
                {formatElapsedTime(activeElapsedSeconds)}
              </div>
            </div>

            <button
              className="session-action-button end"
              onClick={handleEndSession}
              disabled={actionLoading}
            >
              <Square size={17} />
              {actionLoading ? 'Ending...' : 'End Session'}
            </button>

          </div>
        ) : (
          <div className="session-start-controls">

            <select
              value={selectedIntention}
              onChange={(event) =>
                setSelectedIntention(event.target.value)
              }
              aria-label="Select intention"
              disabled={actionLoading}
            >
              <option value="">Select an intention</option>

              {intentions.map((intention) => (
                <option
                  key={intention.intention_id}
                  value={intention.intention_id}
                >
                  {intention.title}
                </option>
              ))}
            </select>

            <button
              className="session-action-button start"
              onClick={handleStartSession}
              disabled={
                actionLoading ||
                !selectedIntention ||
                intentions.length === 0
              }
            >
              <Play size={17} />
              {actionLoading ? 'Starting...' : 'Start Session'}
            </button>

          </div>
        )}

        {!activeSession && intentions.length === 0 && !loading && (
          <p className="session-hint">
            Create an intention before starting a focus session.
          </p>
        )}

      </section>

      {/* STATISTICS */}

      <div className="session-stats">

        <div className="session-stat-card">
          <div className="session-stat-icon purple">
            <Timer size={20} />
          </div>

          <span>Total Focus Time</span>
          <h2>{formatDuration(totalMinutes)}</h2>
          <small>Across completed sessions</small>
        </div>

        <div className="session-stat-card">
          <div className="session-stat-icon green">
            <CheckCircle2 size={20} />
          </div>

          <span>Completed Sessions</span>
          <h2>{completedCount}</h2>
          <small>Successfully completed</small>
        </div>

        <div className="session-stat-card">
          <div className="session-stat-icon orange">
            <Clock size={20} />
          </div>

          <span>Active Sessions</span>
          <h2>{activeSession ? 1 : 0}</h2>
          <small>Currently running</small>
        </div>

        <div className="session-stat-card">
          <div className="session-stat-icon blue">
            <Clock size={20} />
          </div>

          <span>Average Duration</span>
          <h2>{formatDuration(averageDuration)}</h2>
          <small>Per completed session</small>
        </div>

      </div>

      {/* COMPLETION RATE */}

      <div className="session-progress-card">

        <div className="session-progress-header">
          <div>
            <h3>Session Completion Rate</h3>
            <p>
              Percentage of sessions successfully completed
            </p>
          </div>

          <strong>{completionRate}%</strong>
        </div>

        <div className="session-progress-track">
          <div
            className="session-progress-fill"
            style={{ width: `${completionRate}%` }}
          />
        </div>

        <div className="session-progress-footer">
          <span>{completedCount} completed</span>
          <span>{sessions.length} total sessions</span>
        </div>

      </div>

      {/* SESSION HISTORY */}

      <section className="session-history">

        <div className="session-history-heading">
          <div>
            <h2>Session History</h2>
            <p>
              Review your previously recorded focus sessions.
            </p>
          </div>

          <button
            className="session-refresh-button"
            onClick={() => void loadData()}
            disabled={loading}
          >
            <RefreshCw size={15} />
            Refresh
          </button>

          <span className="session-result-count">
            {filteredSessions.length} results
          </span>
        </div>

        <div className="session-toolbar">

          <div className="session-search">
            <Search size={18} />

            <input
              type="text"
              placeholder="Search by intention..."
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
            />
          </div>

          <select
            value={sort}
            onChange={(event) => setSort(event.target.value)}
            aria-label="Sort sessions"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="longest">Longest Duration</option>
          </select>

        </div>

        <div className="session-filter-tabs">

          {(['All', 'Completed', 'Active'] as const).map(
            (item) => (
              <button
                key={item}
                className={filter === item ? 'active' : ''}
                onClick={() => setFilter(item)}
              >
                {item}
              </button>
            ),
          )}

        </div>

        <div className="session-list">

          {loading ? (
            <div className="session-empty-state">
              <Clock size={32} />
              <h3>Loading sessions...</h3>
              <p>Fetching your session history.</p>
            </div>
          ) : filteredSessions.length > 0 ? (
            filteredSessions.map((session) => {
              const durationMinutes = Math.floor(
                session.total_focus_duration / 60,
              )

              const isActive = session.status === 'active'

              return (
                <div
                  className="session-item"
                  key={session.session_id}
                >

                  <div className="session-item-icon">
                    <Target size={21} />
                  </div>

                  <div className="session-item-main">

                    <h3>
                      {getIntentionTitle(session.intention_id)}
                    </h3>

                    <div className="session-item-meta">

                      <span>
                        <CalendarDays size={14} />
                        {formatDate(session.start_time)}
                      </span>

                      <span>
                        <Clock size={14} />
                        {isActive
                          ? formatElapsedTime(activeElapsedSeconds)
                          : formatDuration(durationMinutes)}
                      </span>

                    </div>
                  </div>

                  <span
                    className={`session-status ${
                      isActive ? 'active' : 'completed'
                    }`}
                  >
                    {isActive ? 'Active' : 'Completed'}
                  </span>

                  <button
                    className="session-view-button"
                    onClick={() => setSelectedSession(session)}
                    aria-label={`View session ${session.session_id}`}
                  >
                    <Eye size={18} />
                    <span>Details</span>
                  </button>

                </div>
              )
            })
          ) : (
            <div className="session-empty-state">
              <Clock size={32} />
              <h3>No sessions found</h3>
              <p>
                Start a focus session or change your search
                and filters.
              </p>
            </div>
          )}

        </div>

      </section>

      {/* SESSION DETAILS MODAL */}

      {selectedSession && (
        <div
          className="session-modal-overlay"
          onClick={() => setSelectedSession(null)}
        >
          <div
            className="session-modal"
            onClick={(event) => event.stopPropagation()}
          >

            <div className="session-modal-header">

              <div>
                <span>SESSION DETAILS</span>
                <h2>Focus Session</h2>
              </div>

              <button
                onClick={() => setSelectedSession(null)}
                aria-label="Close details"
              >
                <X size={20} />
              </button>

            </div>

            <div className="session-detail-content">

              <span>Session ID</span>
              <p>{selectedSession.session_id}</p>

              <span>Intention</span>
              <h3>
                {getIntentionTitle(selectedSession.intention_id)}
              </h3>

              <span>Status</span>
              <p>
                {selectedSession.status === 'active'
                  ? 'Active'
                  : 'Completed'}
              </p>

              <span>Start Time</span>
              <p>{formatDate(selectedSession.start_time)}</p>

              <span>End Time</span>
              <p>
                {selectedSession.end_time
                  ? formatDate(selectedSession.end_time)
                  : 'Session is still active'}
              </p>

              <span>Duration</span>
              <p>
                {formatDuration(
                  Math.floor(
                    (selectedSession.status === 'active'
                      ? getElapsedSeconds(selectedSession)
                      : selectedSession.total_focus_duration) / 60,
                  ),
                )}
              </p>

            </div>

            <button
              className="session-modal-close"
              onClick={() => setSelectedSession(null)}
            >
              Close
            </button>

          </div>
        </div>
      )}

    </div>
  )
}

export default FocusSessions