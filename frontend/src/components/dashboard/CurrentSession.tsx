import { Play, Pause, Square, Clock3, Target } from 'lucide-react'
import { useEffect, useState } from 'react'
import './CurrentSession.css'

function CurrentSession() {
  const [isRunning, setIsRunning] = useState(false)
  const [elapsedSeconds, setElapsedSeconds] = useState(0)

  useEffect(() => {
    if (!isRunning) return

    const interval = setInterval(() => {
      setElapsedSeconds((previous) => previous + 1)
    }, 1000)

    return () => clearInterval(interval)
  }, [isRunning])

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    const remainingSeconds = seconds % 60

    return [hours, minutes, remainingSeconds]
      .map((value) => String(value).padStart(2, '0'))
      .join(':')
  }

  const handleStop = () => {
    const confirmed = window.confirm(
      'Are you sure you want to stop this focus session?',
    )

    if (confirmed) {
      setIsRunning(false)
      setElapsedSeconds(0)
    }
  }

  return (
    <section className="current-session-card">
      <div className="session-heading">
        <div>
          <span className="section-eyebrow">FOCUS SESSION</span>
          <h3>Current Session</h3>
        </div>

        <span className={`session-status ${isRunning ? 'running' : 'idle'}`}>
          <span className="status-dot" />
          {isRunning ? 'Running' : elapsedSeconds > 0 ? 'Paused' : 'Not Started'}
        </span>
      </div>

      <div className="session-intention">
        <div className="session-target-icon">
          <Target size={20} />
        </div>

        <div>
          <span>YOUR CURRENT INTENTION</span>
          <h4>Complete AI/ML project development</h4>
        </div>
      </div>

      <div className="session-timer">
        <Clock3 size={22} />
        <span>{formatTime(elapsedSeconds)}</span>
      </div>

      <div className="session-actions">
        <button
          className={`session-action-button ${isRunning ? 'pause' : 'start'}`}
          onClick={() => setIsRunning((previous) => !previous)}
        >
          {isRunning ? <Pause size={18} /> : <Play size={18} />}
          {isRunning
            ? 'Pause Session'
            : elapsedSeconds > 0
              ? 'Resume Session'
              : 'Start Session'}
        </button>

        {elapsedSeconds > 0 && (
          <button
            className="session-stop-button"
            onClick={handleStop}
          >
            <Square size={16} />
            Stop Session
          </button>
        )}
      </div>

      <p className="session-note">
        Frontend demonstration only. Session data is not yet saved to the backend.
      </p>
    </section>
  )
}

export default CurrentSession