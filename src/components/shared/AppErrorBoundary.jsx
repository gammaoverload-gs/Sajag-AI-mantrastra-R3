import { Component, useEffect, useState } from 'react'

export function OfflineStatusBanner() {
  const [offline, setOffline] = useState(() =>
    typeof navigator !== 'undefined' ? navigator.onLine === false : false,
  )

  useEffect(() => {
    const goOffline = () => setOffline(true)
    const goOnline = () => setOffline(false)
    window.addEventListener('offline', goOffline)
    window.addEventListener('online', goOnline)
    return () => {
      window.removeEventListener('offline', goOffline)
      window.removeEventListener('online', goOnline)
    }
  }, [])

  if (!offline) return null

  return (
    <div
      role="status"
      aria-live="polite"
      style={{
        position: 'fixed',
        left: '12px',
        right: '12px',
        bottom: '12px',
        zIndex: 80,
        maxWidth: '520px',
        margin: '0 auto',
        padding: '10px 14px',
        background: '#FACC15',
        color: '#111111',
        border: '2px solid #111111',
        boxShadow: '4px 4px 0 #111111',
        fontFamily: "'Space Mono', monospace",
        fontSize: '11px',
        fontWeight: 700,
        textAlign: 'center',
      }}
    >
      You are offline — cached guides, rules, and fallback quizzes still work.
    </div>
  )
}

export default class AppErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, message: '' }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || 'Unexpected rendering error' }
  }

  componentDidCatch() {
    // Kept silent in production console to avoid noisy telemetry leaks
  }

  handleRecover = () => {
    this.setState({ hasError: false, message: '' })
    if (typeof window !== 'undefined') {
      window.location.reload()
    }
  }

  render() {
    if (!this.state.hasError) {
      return (
        <>
          {this.props.children}
          <OfflineStatusBanner />
        </>
      )
    }

    return (
      <div
        role="alert"
        style={{
          minHeight: '100vh',
          background: '#FAF7F0',
          color: '#111111',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '20px',
          fontFamily: "'Space Mono', monospace",
        }}
      >
        <div
          style={{
            maxWidth: '480px',
            width: '100%',
            background: '#FFFFFF',
            border: '3px solid #111111',
            boxShadow: '6px 6px 0 #111111',
            padding: '24px',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
          }}
        >
          <span
            style={{
              alignSelf: 'flex-start',
              background: '#FEE2E2',
              color: '#7F1D1D',
              border: '2px solid #111111',
              padding: '3px 8px',
              fontSize: '11px',
              fontWeight: 700,
              textTransform: 'uppercase',
            }}
          >
            Recovery Mode
          </span>
          <h1
            style={{
              margin: 0,
              fontFamily: "'Barlow Condensed', sans-serif",
              fontSize: '34px',
              fontWeight: 800,
              textTransform: 'uppercase',
            }}
          >
            Something went wrong
          </h1>
          <p style={{ margin: 0, fontSize: '12px', color: '#374151', lineHeight: 1.55 }}>
            {this.state.message}
          </p>
          <button
            type="button"
            onClick={this.handleRecover}
            style={{
              minHeight: '46px',
              border: '2px solid #111111',
              boxShadow: '3px 3px 0 #111111',
              background: '#2563EB',
              color: '#FFFFFF',
              fontFamily: "'Space Mono', monospace",
              fontWeight: 700,
              fontSize: '12px',
              textTransform: 'uppercase',
              cursor: 'pointer',
            }}
          >
            Reload &amp; Recover
          </button>
        </div>
      </div>
    )
  }
}
