import { useEffect, useState } from 'react'
import { MOTHER_SITE, buildSiteLink } from './siteConfig.js'
import { LANGUAGE_CODES, SUPPORTED_LANGUAGES, getStrings, normalizeLanguage } from '../lib/i18n.js'
import { getShellCopy, getSiteText } from '../lib/locales/index.js'
import { getEasyReadMode, setEasyReadMode } from '../lib/sajagSync.js'
import './subSiteTheme.css'

function ShieldGlyph() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="square" aria-hidden="true">
      <path d="M12 2L4 5v6c0 5.25 3.4 9.74 8 11 4.6-1.26 8-5.75 8-11V5l-8-3z" />
      <path d="M9 12l2 2 4-4" />
    </svg>
  )
}

export default function SubSiteShell({
  site,
  language = 'en',
  onToggleLanguage,
  onSyncLanguage,
  children,
}) {
  const safeLang = normalizeLanguage(language)
  const strings = getStrings(safeLang)
  const shellCopy = getShellCopy(safeLang)
  const siteText = getSiteText(site?.id, safeLang)
  const [visitorHandle, setVisitorHandle] = useState('')
  const [easyRead, setEasyRead] = useState(() => getEasyReadMode())

  useEffect(() => {
    setEasyReadMode(easyRead)
  }, [easyRead])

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
      if (langParam && LANGUAGE_CODES.includes(langParam.trim().toLowerCase()) && langParam.trim().toLowerCase() !== safeLang) {
        onSyncLanguage?.(langParam.trim().toLowerCase())
      }
      const a11yParam = params.get('a11y') ?? params.get('easy')
      if (a11yParam === '1') setEasyRead(true)
      else if (a11yParam === '0') setEasyRead(false)
      const userParam = (params.get('user') || '').trim().slice(0, 32)
      if (userParam) setVisitorHandle(userParam)
    } catch {
      // ignore malformed URL params
    }
    // run once on mount to hydrate cross-site query parameters
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const theme = site?.theme || {
    bg: '#FAF7F0',
    surface: '#FFFFFF',
    accent: '#2563EB',
    accentStrong: '#1D4ED8',
    accentSoft: '#FACC15',
    accentInk: '#FFFFFF',
    text: '#111111',
    border: '#111111',
  }

  const motherHref = buildSiteLink(MOTHER_SITE, { lang: safeLang, user: visitorHandle, a11y: easyRead })
  const caseCode = site?.caseCode || 'CASE // SAJAG'

  return (
    <div
      className="sajag-subsite"
      data-site={site?.id || 'subsite'}
      style={{
        '--bg-paper': theme.bg,
        '--ink': '#111111',
        '--accent': theme.accent,
        '--accent-strong': theme.accentStrong || theme.accent,
        '--accent-soft': theme.accentSoft || '#FACC15',
        '--danger': '#DC2626',
      }}
    >
      <div className="sajag-ss-accent-bar" aria-hidden="true" />

      {/* Neo-brutalist Case-File Top Header */}
      <header className="sajag-ss-bar">
        <div className="sajag-ss-bar-inner">
          <div className="sajag-ss-left">
            <a href={motherHref} className="sajag-ss-btn">
              {strings.backToHub}
            </a>
            <span className="sajag-ss-brand-icon">
              <ShieldGlyph />
            </span>
            <span className="sajag-ss-brand-name">
              {siteText?.name || site?.name?.en}
            </span>
            <span className="sajag-ss-case-tag">{caseCode}</span>
          </div>

          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            {visitorHandle && (
              <span className="sajag-ss-case-tag" style={{ background: '#ffffff' }}>
                {visitorHandle}
              </span>
            )}
            <button
              type="button"
              className="sajag-ss-btn"
              aria-pressed={easyRead}
              title={strings.easyReadLabel}
              onClick={() => setEasyRead((prev) => !prev)}
              style={{
                background: easyRead ? '#111111' : '#FFFFFF',
                color: easyRead ? '#FACC15' : '#111111',
                padding: '6px 9px',
              }}
            >
              A+
            </button>
            <select
              aria-label={strings.languageLabel}
              className="sajag-ss-btn"
              value={safeLang}
              onChange={(e) => {
                const next = normalizeLanguage(e.target.value)
                if (onSyncLanguage) onSyncLanguage(next)
                else onToggleLanguage?.(next)
              }}
              style={{ padding: '6px 8px', textTransform: 'none', maxWidth: '132px' }}
            >
              {SUPPORTED_LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>{l.nativeName}</option>
              ))}
            </select>
          </div>
        </div>
      </header>

      {/* TrapOps-style 3-Column Case-File Stat Strip */}
      <div className="sajag-ss-strip-wrap">
        <div className="sajag-ss-strip" role="region" aria-label={shellCopy.overviewAria}>
          <div className="sajag-ss-strip-cell">
            <span className="sajag-ss-strip-label">{shellCopy.threatPillar}</span>
            <span className="sajag-ss-strip-val">{siteText?.pillar || site?.pillar?.en}</span>
          </div>
          <div className="sajag-ss-strip-cell">
            <span className="sajag-ss-strip-label">{shellCopy.privacyMode}</span>
            <span className="sajag-ss-strip-val">{shellCopy.privacyVal}</span>
          </div>
          <div className="sajag-ss-strip-cell">
            <span className="sajag-ss-strip-label">{shellCopy.rescueDesk}</span>
            <span className="sajag-ss-strip-val">1930 • cybercrime.gov.in</span>
          </div>
        </div>
      </div>

      <main className="sajag-ss-body">{children}</main>
    </div>
  )
}
