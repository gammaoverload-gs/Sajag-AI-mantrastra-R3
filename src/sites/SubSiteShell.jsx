import { useEffect, useState } from 'react'
import { MOTHER_SITE, buildSiteLink } from './siteConfig.js'

export default function SubSiteShell({
  site,
  language = 'en',
  onToggleLanguage,
  onSyncLanguage,
  children,
}) {
  const isHindi = language === 'hi'
  const [visitorHandle, setVisitorHandle] = useState('')

  useEffect(() => {
    const appName = site?.name?.en || 'SAJAG App'
    const previousTitle = document.title
    document.title = `${appName} — SAJAG AI Network`
    return () => {
      document.title = previousTitle
    }
  }, [site?.name?.en])

  useEffect(() => {
    if (typeof window === 'undefined') return
    try {
      const params = new URLSearchParams(window.location.search)
      const langParam = params.get('lang')
      if ((langParam === 'en' || langParam === 'hi') && langParam !== language) {
        onSyncLanguage?.(langParam)
      }
      const userParam = (params.get('user') || '').trim().slice(0, 32)
      if (userParam) setVisitorHandle(userParam)
    } catch {
      // ignore malformed URL params
    }
    // run once on mount to hydrate cross-site query parameters
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const theme = site?.theme || {
    bg: '#faf7f0',
    surface: '#ffffff',
    accent: '#2563eb',
    accentInk: '#ffffff',
    text: '#111111',
    border: '#111111',
  }

  const motherHref = buildSiteLink(MOTHER_SITE, { lang: language, user: visitorHandle })

  return (
    <div
      className="sss-root"
      style={{
        '--site-bg': theme.bg,
        '--site-surface': theme.surface,
        '--site-accent': theme.accent,
        '--site-text': theme.text,
        '--site-border': theme.border,
      }}
    >
      <style>{`
        .sss-root {
          min-height: 100vh;
          background: var(--site-bg);
          display: flex;
          flex-direction: column;
        }
        .sss-bar {
          position: sticky;
          top: 0;
          z-index: 30;
          background: #0f172a;
          color: #f8fafc;
          border-bottom: 3px solid var(--site-accent);
          padding: 9px 16px;
        }
        .sss-bar-inner {
          max-width: 1152px;
          margin: 0 auto;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          flex-wrap: wrap;
        }
        .sss-left {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          flex-wrap: wrap;
        }
        .sss-link,
        .sss-toggle {
          display: inline-flex;
          align-items: center;
          padding: 5px 10px;
          border-radius: 6px;
          border: 1px solid rgba(255, 255, 255, 0.25);
          background: rgba(255, 255, 255, 0.08);
          color: #f8fafc;
          font-size: 11px;
          font-weight: 700;
          text-decoration: none;
          cursor: pointer;
          font-family: inherit;
        }
        .sss-link:hover,
        .sss-toggle:hover {
          background: rgba(255, 255, 255, 0.18);
        }
        .sss-body {
          flex: 1;
          width: 100%;
          padding: 12px 0 32px;
        }
        @media print {
          .sss-bar {
            display: none !important;
          }
          .sss-body {
            padding: 0;
          }
          .sss-root {
            background: #ffffff;
          }
        }
      `}</style>

      <div className="sss-bar">
        <div className="sss-bar-inner">
          <div className="sss-left">
            <a href={motherHref} className="sss-link">
              {isHindi ? '← सजग AI मुख्य' : '← SAJAG AI Main'}
            </a>
            <span
              style={{
                width: '10px',
                height: '10px',
                borderRadius: '999px',
                background: theme.accent,
                display: 'inline-block',
              }}
              aria-hidden="true"
            />
            <strong style={{ fontSize: '13px', letterSpacing: '0.3px' }}>
              {isHindi ? site?.name?.hi : site?.name?.en}
            </strong>
          </div>

          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            {visitorHandle && (
              <span style={{ fontSize: '11px', color: '#cbd5e1' }}>{visitorHandle}</span>
            )}
            <button type="button" className="sss-toggle" onClick={onToggleLanguage}>
              {language === 'en' ? 'EN / हिंदी' : 'हिंदी / EN'}
            </button>
          </div>
        </div>
      </div>

      <main className="sss-body">{children}</main>
    </div>
  )
}
