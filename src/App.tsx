import { useEffect, useState } from 'react'
import './App.css'
import { Log } from '../logging_middleware/logging'

type Notification = {
  ID: string
  Type: string
  Message: string
  Timestamp: string
}

// Mock notifications for development
const MOCK_NOTIFICATIONS: Notification[] = [
  {
    ID: '1',
    Type: 'Placement',
    Message: 'Your job placement request was approved',
    Timestamp: new Date(Date.now() - 1000 * 60 * 5).toISOString()
  },
  {
    ID: '2',
    Type: 'Result',
    Message: 'Exam results are now available',
    Timestamp: new Date(Date.now() - 1000 * 60 * 15).toISOString()
  },
  {
    ID: '3',
    Type: 'Event',
    Message: 'New workshop registration opened',
    Timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString()
  },
  {
    ID: '4',
    Type: 'Placement',
    Message: 'Interview scheduled for tomorrow',
    Timestamp: new Date(Date.now() - 1000 * 60 * 45).toISOString()
  },
  {
    ID: '5',
    Type: 'Event',
    Message: 'Networking event this Friday',
    Timestamp: new Date(Date.now() - 1000 * 60 * 60).toISOString()
  }
]

const getTypeColor = (type: string): string => {
  switch (type) {
    case 'Placement':
      return '#10b981'
    case 'Result':
      return '#3b82f6'
    case 'Event':
      return '#f59e0b'
    default:
      return '#6b7280'
  }
}

const formatTime = (timestamp: string): string => {
  const date = new Date(timestamp)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMs / 3600000)
  const diffDays = Math.floor(diffMs / 86400000)

  if (diffMins < 1) return 'Just now'
  if (diffMins < 60) return `${diffMins}m ago`
  if (diffHours < 24) return `${diffHours}h ago`
  if (diffDays < 7) return `${diffDays}d ago`
  return date.toLocaleDateString()
}

function App() {
  const [notifications, setNotifications] = useState<Notification[]>(MOCK_NOTIFICATIONS)
  const [topN, setTopN] = useState<number>(5)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string>('')
  const [isUsingMock, setIsUsingMock] = useState(true)

  const API_URL = import.meta.env.VITE_API_URL || 'http://4.224.186.213/evaluation-service'
  const AUTH = import.meta.env.VITE_AUTH_TOKEN || ''

  const fetchNotifications = async () => {
    setLoading(true)
    setError('')

    try {
      Log('frontend', 'info', 'app', 'fetching notifications start', AUTH)
      const res = await fetch(`${API_URL}/notifications`, {
        headers: AUTH ? { Authorization: `Bearer ${AUTH}` } : {},
        method: 'GET'
      })

      if (!res.ok) {
        const txt = await res.text()
        Log('frontend', 'error', 'app', `fetch failed: ${res.status} ${txt}`, AUTH)
        setError(`API Error: ${res.status}`)
        return
      }

      const data = await res.json()
      const items: Notification[] = data.notifications || []

      // Prioritize: Placement > Result > Event, then recency
      const weight: Record<string, number> = { Placement: 3, Result: 2, Event: 1 }
      items.sort((a, b) => {
        const wa = weight[a.Type] || 0
        const wb = weight[b.Type] || 0
        if (wb - wa !== 0) return wb - wa
        return new Date(b.Timestamp).getTime() - new Date(a.Timestamp).getTime()
      })

      setNotifications(items)
      setIsUsingMock(false)
      Log('frontend', 'info', 'app', `fetched ${items.length} notifications`, AUTH)
    } catch (err) {
      Log('frontend', 'error', 'app', `fetch exception: ${err}`.toString(), AUTH)
      setError('Connection failed')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    // Attempt to fetch real data on mount
    fetchNotifications()
  }, [])

  const safeTopN = Math.max(1, Math.min(topN, Math.max(1, notifications.length)))
  const topNotifications = notifications.slice(0, safeTopN)

  const counts = notifications.reduce(
    (accumulator, notification) => {
      if (notification.Type === 'Placement') accumulator.placement += 1
      if (notification.Type === 'Result') accumulator.result += 1
      if (notification.Type === 'Event') accumulator.event += 1
      return accumulator
    },
    { placement: 0, result: 0, event: 0 }
  )

  const liveState = error ? 'Offline' : isUsingMock ? 'Demo mode' : 'Live API'

  return (
    <div className="app-shell">
      <div className="app-ambient app-ambient-left" />
      <div className="app-ambient app-ambient-right" />

      <header className="hero">
        <div className="hero-copy">
          <p className="eyebrow">Priority notification console</p>
          <h1>Notification Hub</h1>
          <p className="hero-text">
            A polished inbox for Placement, Result, and Event updates, ranked by priority and recency.
          </p>
        </div>

        <div className="hero-metrics" aria-label="Notification summary">
          <article className="metric-card metric-card-accent">
            <span className="metric-label">Live state</span>
            <strong>{liveState}</strong>
            <span>{error ? 'Showing demo notifications' : 'Connected and refreshed'}</span>
          </article>
          <article className="metric-card">
            <span className="metric-label">Total items</span>
            <strong>{notifications.length}</strong>
            <span>Notifications available</span>
          </article>
          <article className="metric-card">
            <span className="metric-label">Priority view</span>
            <strong>{topNotifications.length}</strong>
            <span>Currently displayed</span>
          </article>
        </div>
      </header>

      <main className="app-main">
        {error && (
          <div className="status-banner status-error" role="status">
            <span className="status-dot" />
            <span>{error}</span>
            <span className="status-muted">Using demo data</span>
          </div>
        )}

        {!error && !isUsingMock && (
          <div className="status-banner status-success" role="status">
            <span className="status-dot" />
            <span>Connected to live API</span>
            <span className="status-muted">Fresh data loaded</span>
          </div>
        )}

        <section className="controls-section">
          <div className="control-group">
            <div>
              <label htmlFor="topn-input">Top notifications</label>
              <p>Select how many high-priority cards appear above the fold.</p>
            </div>
            <div className="control-input-wrap">
              <input
                id="topn-input"
                type="number"
                min="1"
                max={Math.max(1, notifications.length)}
                value={safeTopN}
                onChange={(e) => setTopN(Math.max(1, Number(e.target.value) || 1))}
                className="number-input"
              />
              <span className="input-unit">cards</span>
            </div>
          </div>

          <button onClick={fetchNotifications} disabled={loading} className="btn-refresh">
            {loading ? 'Refreshing...' : 'Refresh feed'}
          </button>
        </section>

        <section className="insight-grid" aria-label="Type distribution">
          <article className="insight-card">
            <span>Placement</span>
            <strong>{counts.placement}</strong>
          </article>
          <article className="insight-card">
            <span>Result</span>
            <strong>{counts.result}</strong>
          </article>
          <article className="insight-card">
            <span>Event</span>
            <strong>{counts.event}</strong>
          </article>
        </section>

        <section className="panel-section">
          <div className="section-heading">
            <div>
              <p className="section-kicker">Priority inbox</p>
              <h2>{topNotifications.length} highlighted notifications</h2>
            </div>
            <span className="section-note">Sorted by priority, then newest first</span>
          </div>

          {topNotifications.length === 0 ? (
            <div className="empty-state">
              <p>No notifications available yet.</p>
              <span>Try refreshing the feed or check the API connection.</span>
            </div>
          ) : (
            <div className="notifications-grid">
              {topNotifications.map((notification) => (
                <article key={notification.ID} className="notification-card">
                  <div className="notification-header">
                    <span
                      className="notification-type"
                      style={{ backgroundColor: getTypeColor(notification.Type) }}
                    >
                      {notification.Type}
                    </span>
                    <time className="notification-time">{formatTime(notification.Timestamp)}</time>
                  </div>
                  <p className="notification-message">{notification.Message}</p>
                  <div className="notification-footer">
                    <span>ID {notification.ID}</span>
                    <span>{notification.Timestamp.slice(0, 10)}</span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {notifications.length > topN && (
          <section className="panel-section">
            <div className="section-heading">
              <div>
                <p className="section-kicker">Full feed</p>
                <h3>All notifications</h3>
              </div>
              <span className="section-note">{notifications.length} total records</span>
            </div>

            <div className="notifications-list">
              {notifications.map((notification) => (
                <article key={notification.ID} className="list-item">
                  <span className="item-id">{notification.ID}</span>
                  <span className="item-type" style={{ color: getTypeColor(notification.Type) }}>
                    {notification.Type}
                  </span>
                  <span className="item-message">{notification.Message}</span>
                  <span className="item-time">{formatTime(notification.Timestamp)}</span>
                </article>
              ))}
            </div>
          </section>
        )}

        {import.meta.env.MODE === 'development' && (
          <section className="debug-section">
            <details>
              <summary>Debug info</summary>
              <dl>
                <dt>API URL</dt>
                <dd>{API_URL}</dd>
                <dt>Auth token</dt>
                <dd>{AUTH ? 'Present' : 'Missing'}</dd>
                <dt>Data source</dt>
                <dd>{isUsingMock ? 'Mock data' : 'Live API'}</dd>
                <dt>Total notifications</dt>
                <dd>{notifications.length}</dd>
              </dl>
            </details>
          </section>
        )}
      </main>

      <footer className="app-footer">
        <p>Built with React, TypeScript, and a custom vanilla CSS system.</p>
      </footer>
    </div>
  )
}

export default App
