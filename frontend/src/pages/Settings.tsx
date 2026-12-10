import { useState } from 'react'
import {
  User,
  Target,
  Bell,
  ShieldCheck,
  Monitor,
  Clock,
  Save,
  RotateCcw,
} from 'lucide-react'
import './Settings.css'

type SettingsState = {
  displayName: string
  email: string
  dailyFocusGoal: number
  defaultSessionDuration: number
  breakDuration: number
  notificationsEnabled: boolean
  sessionReminders: boolean
  completionNotifications: boolean
  monitoringEnabled: boolean
  showActivityNotifications: boolean
}

const initialSettings: SettingsState = {
  displayName: 'IntentGuard User',
  email: 'user@example.com',
  dailyFocusGoal: 4,
  defaultSessionDuration: 50,
  breakDuration: 10,
  notificationsEnabled: true,
  sessionReminders: true,
  completionNotifications: true,
  monitoringEnabled: false,
  showActivityNotifications: true,
}

function Settings() {
  const [settings, setSettings] = useState<SettingsState>(initialSettings)
  const [saved, setSaved] = useState(false)

  function updateSetting<K extends keyof SettingsState>(
    key: K,
    value: SettingsState[K],
  ) {
    setSettings((previous) => ({
      ...previous,
      [key]: value,
    }))
    setSaved(false)
  }

  function handleSave() {
    // Frontend demonstration: settings are not persisted yet.
    setSaved(true)
  }

  function handleReset() {
    setSettings(initialSettings)
    setSaved(false)
  }

  return (
    <div className="settings-page">
      <div className="settings-heading">
        <span className="settings-eyebrow">PREFERENCES</span>
        <h1>Settings</h1>
        <p>Configure your profile, focus preferences and privacy controls.</p>
      </div>

      <div className="settings-layout">
        <div className="settings-main">

          {/* Profile */}
          <section className="settings-card">
            <div className="settings-card-heading">
              <div className="settings-heading-icon purple">
                <User size={20} />
              </div>
              <div>
                <h2>Profile Information</h2>
                <p>Manage your basic account information.</p>
              </div>
            </div>

            <div className="settings-fields">
              <label>
                Display Name
                <input
                  type="text"
                  value={settings.displayName}
                  onChange={(event) =>
                    updateSetting('displayName', event.target.value)
                  }
                  placeholder="Enter your name"
                />
              </label>

              <label>
                Email Address
                <input
                  type="email"
                  value={settings.email}
                  onChange={(event) =>
                    updateSetting('email', event.target.value)
                  }
                  placeholder="Enter your email"
                />
              </label>
            </div>
          </section>

          {/* Focus Preferences */}
          <section className="settings-card">
            <div className="settings-card-heading">
              <div className="settings-heading-icon green">
                <Target size={20} />
              </div>
              <div>
                <h2>Focus Preferences</h2>
                <p>Customize your daily productivity targets.</p>
              </div>
            </div>

            <div className="settings-fields">
              <label>
                Daily Focus Goal
                <div className="settings-input-suffix">
                  <input
                    type="number"
                    min="1"
                    max="16"
                    value={settings.dailyFocusGoal}
                    onChange={(event) =>
                      updateSetting(
                        'dailyFocusGoal',
                        Number(event.target.value),
                      )
                    }
                  />
                  <span>hours</span>
                </div>
                <small>How many hours do you want to focus each day?</small>
              </label>

              <label>
                Default Focus Session
                <div className="settings-input-suffix">
                  <input
                    type="number"
                    min="5"
                    max="180"
                    value={settings.defaultSessionDuration}
                    onChange={(event) =>
                      updateSetting(
                        'defaultSessionDuration',
                        Number(event.target.value),
                      )
                    }
                  />
                  <span>minutes</span>
                </div>
              </label>

              <label>
                Break Duration
                <div className="settings-input-suffix">
                  <input
                    type="number"
                    min="1"
                    max="60"
                    value={settings.breakDuration}
                    onChange={(event) =>
                      updateSetting(
                        'breakDuration',
                        Number(event.target.value),
                      )
                    }
                  />
                  <span>minutes</span>
                </div>
              </label>
            </div>
          </section>

          {/* Notifications */}
          <section className="settings-card">
            <div className="settings-card-heading">
              <div className="settings-heading-icon orange">
                <Bell size={20} />
              </div>
              <div>
                <h2>Notifications</h2>
                <p>Control how IntentGuard communicates with you.</p>
              </div>
            </div>

            <div className="settings-toggle-list">
              <div className="settings-toggle-row">
                <div>
                  <h3>Enable Notifications</h3>
                  <p>Allow application notifications.</p>
                </div>
                <button
                  className={`settings-switch ${settings.notificationsEnabled ? 'on' : ''}`}
                  onClick={() =>
                    updateSetting(
                      'notificationsEnabled',
                      !settings.notificationsEnabled,
                    )
                  }
                  role="switch"
                  aria-checked={settings.notificationsEnabled}
                  aria-label="Enable notifications"
                >
                  <span />
                </button>
              </div>

              <div className="settings-toggle-row">
                <div>
                  <h3>Session Reminders</h3>
                  <p>Receive reminders about planned focus sessions.</p>
                </div>
                <button
                  className={`settings-switch ${settings.sessionReminders && settings.notificationsEnabled ? 'on' : ''}`}
                  onClick={() =>
                    updateSetting(
                      'sessionReminders',
                      !settings.sessionReminders,
                    )
                  }
                  role="switch"
                  aria-checked={settings.sessionReminders}
                  aria-label="Session reminders"
                  disabled={!settings.notificationsEnabled}
                >
                  <span />
                </button>
              </div>

              <div className="settings-toggle-row">
                <div>
                  <h3>Session Completion Alerts</h3>
                  <p>Get notified when a focus session ends.</p>
                </div>
                <button
                  className={`settings-switch ${settings.completionNotifications && settings.notificationsEnabled ? 'on' : ''}`}
                  onClick={() =>
                    updateSetting(
                      'completionNotifications',
                      !settings.completionNotifications,
                    )
                  }
                  role="switch"
                  aria-checked={settings.completionNotifications}
                  aria-label="Session completion alerts"
                  disabled={!settings.notificationsEnabled}
                >
                  <span />
                </button>
              </div>
            </div>
          </section>

          {/* Monitoring */}
          <section className="settings-card">
            <div className="settings-card-heading">
              <div className="settings-heading-icon blue">
                <Monitor size={20} />
              </div>
              <div>
                <h2>Monitoring Preferences</h2>
                <p>Manage your activity monitoring preferences.</p>
              </div>
            </div>

            <div className="settings-toggle-list">
              <div className="settings-toggle-row">
                <div>
                  <h3>Activity Monitoring</h3>
                  <p>
                    Enable or disable monitoring when the monitoring service
                    is implemented.
                  </p>
                </div>
                <button
                  className={`settings-switch ${settings.monitoringEnabled ? 'on' : ''}`}
                  onClick={() =>
                    updateSetting(
                      'monitoringEnabled',
                      !settings.monitoringEnabled,
                    )
                  }
                  role="switch"
                  aria-checked={settings.monitoringEnabled}
                  aria-label="Activity monitoring preference"
                >
                  <span />
                </button>
              </div>

              <div className="settings-toggle-row">
                <div>
                  <h3>Activity Notifications</h3>
                  <p>Show notifications about detected activity.</p>
                </div>
                <button
                  className={`settings-switch ${settings.showActivityNotifications ? 'on' : ''}`}
                  onClick={() =>
                    updateSetting(
                      'showActivityNotifications',
                      !settings.showActivityNotifications,
                    )
                  }
                  role="switch"
                  aria-checked={settings.showActivityNotifications}
                  aria-label="Activity notifications"
                >
                  <span />
                </button>
              </div>
            </div>

            <div className="settings-privacy-notice">
              <ShieldCheck size={19} />
              <div>
                <strong>Privacy-first monitoring</strong>
                <p>
                  Screenshots will be processed locally through OCR and
                  deleted immediately after text extraction. This setting
                  does not activate any monitoring service in this demo.
                </p>
              </div>
            </div>
          </section>

          {/* Session defaults */}
          <section className="settings-card">
            <div className="settings-card-heading">
              <div className="settings-heading-icon purple">
                <Clock size={20} />
              </div>
              <div>
                <h2>Session Defaults</h2>
                <p>Your preferred focus and break durations.</p>
              </div>
            </div>

            <div className="settings-info-row">
              <span>Focus duration</span>
              <strong>{settings.defaultSessionDuration} minutes</strong>
            </div>
            <div className="settings-info-row">
              <span>Break duration</span>
              <strong>{settings.breakDuration} minutes</strong>
            </div>
            <div className="settings-info-row">
              <span>Daily focus target</span>
              <strong>{settings.dailyFocusGoal} hours</strong>
            </div>
          </section>

          <div className="settings-actions">
            <button className="settings-reset-button" onClick={handleReset}>
              <RotateCcw size={16} />
              Reset
            </button>

            <button className="settings-save-button" onClick={handleSave}>
              <Save size={16} />
              Save Changes
            </button>
          </div>

          {saved && (
            <div className="settings-success-message">
              Settings updated in the current session. They are not yet
              persisted to the backend.
            </div>
          )}
        </div>

        <aside className="settings-sidebar-card">
          <div className="settings-sidebar-icon">
            <ShieldCheck size={25} />
          </div>
          <h3>Your Privacy Matters</h3>
          <p>
            IntentGuard is designed around data minimization and user control.
            Monitoring preferences will be applied when the monitoring
            service is implemented.
          </p>
          <div className="settings-privacy-status">
            <span />
            Monitoring service not connected
          </div>
        </aside>
      </div>

      <p className="settings-demo-note">
        Frontend demonstration only. Settings are held in React state and
        are not yet saved to the backend or browser storage.
      </p>
    </div>
  )
}

export default Settings