import { useEffect } from 'react'

export default function StandaloneSiteFrame({
  app,
  language = 'en',
  onToggleLanguage,
  onReturnHome,
  locked = false,
  children,
}) {
  const isHindi = language === 'hi'

  useEffect(() => {
    const previousTitle = document.title
    if (app?.title) {
      document.title = app.title
    }
    return () => {
      document.title = previousTitle
    }
  }, [app?.title])

  const theme = app?.theme || {
    bg: '#faf7f0',
    surface: '#ffffff',
    accent: '#2563eb',
    accentInk: '#ffffff',
    text: '#111111',
    border: '#111111',
    stripBg: '#111111',
  }

  return (
    <div
      className="ssf-root"
      style={{
        '--site-bg': theme.bg,
        '--site-surface': theme.surface,
        '--site-accent': theme.accent,
        '--site-accent-ink': theme.accentInk,
        '--site-text': theme.text,
        '--site-border': theme.border,
        '--site-strip': theme.stripBg,
      }}
    >
      <style>{`
        .ssf-root {
          min-height: 100vh;
          background: var(--site-bg);
          display: flex;
          flex-direction: column;
        }
        .ssf-strip {
          position: sticky;
          top: 0;
          z-index: 30;
          background: var(--site-strip);
          color: #f8fafc;
          border-bottom: 3px solid var(--site-accent);
          padding: 8px 16px;
        }
        .ssf-strip-inner {
          max-width: 1152px;
          margin: 0 auto;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          flex-wrap: wrap;
        }
        .ssf-left {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          flex-wrap: wrap;
        }
        .ssf-dot {
          width: 10px;
          height: 10px;
          border-radius: 999px;
          background: var(--site-accent);
          display: inline-block;
        }
        .ssf-brand {
          font-size: 13px;
          font-weight: 700;
          letter-spacing: 0.4px;
          color: #f8fafc;
        }
        .ssf-pillar {
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 0.6px;
          text-transform: uppercase;
          padding: 2px 8px;
          border-radius: 999px;
          background: rgba(255, 255, 255, 0.12);
          color: #f8fafc;
        }
        .ssf-btn {
          border: 1px solid rgba(255, 255, 255, 0.28);
          background: rgba(255, 255, 255, 0.08);
          color: #f8fafc;
          font-family: inherit;
          font-size: 11px;
          font-weight: 700;
          padding: 5px 10px;
          border-radius: 6px;
          cursor: pointer;
          text-decoration: none;
        }
        .ssf-btn:hover {
          background: rgba(255, 255, 255, 0.2);
        }
        .ssf-body {
          flex: 1;
          width: 100%;
          padding: 12px 0 32px;
        }
        @media print {
          .ssf-strip {
            display: none !important;
          }
          .ssf-body {
            padding: 0;
          }
          .ssf-root {
            background: #ffffff;
          }
        }
      `}</style>

      <div className="ssf-strip">
        <div className="ssf-strip-inner">
          <div className="ssf-left">
            {!locked && typeof onReturnHome === 'function' && (
              <button type="button" className="ssf-btn" onClick={onReturnHome}>
                {isHindi ? '← सजग कंसोल' : '← SAJAG Console'}
              </button>
            )}
            <span className="ssf-dot" aria-hidden="true" />
            <span className="ssf-brand">{isHindi ? app?.nameHi : app?.nameEn}</span>
            {app?.pillarEn && (
              <span className="ssf-pillar">{isHindi ? app.pillarHi : app.pillarEn}</span>
            )}
          </div>

          <button type="button" className="ssf-btn" onClick={onToggleLanguage}>
            {language === 'en' ? 'EN / हिंदी' : 'हिंदी / EN'}
          </button>
        </div>
      </div>

      <main className="ssf-body">{children}</main>
    </div>
  )
}
