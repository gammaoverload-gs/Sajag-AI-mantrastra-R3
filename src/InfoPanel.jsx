import { useEffect, useState } from 'react';
import './InfoPanel.css';

export default function InfoPanel() {
  const [open, setOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('about');

  useEffect(() => {
    if (!open) return;

    function onKeyDown(e) {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    }

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  function openPanel() {
    setActiveTab('about');
    setOpen(true);
  }

  return (
    <>
      <button
        type="button"
        className="info-panel-trigger"
        onClick={openPanel}
        aria-haspopup="dialog"
        aria-expanded={open}
      >
        About
      </button>

      {open && (
        <div
          className="info-panel-backdrop"
          role="presentation"
          onClick={(e) => {
            if (e.target === e.currentTarget) setOpen(false);
          }}
        >
          <div
            className="info-panel-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="info-panel-heading"
          >
            <div className="info-panel-modal-header">
              <h2 id="info-panel-heading" className="info-panel-title">
                TrapOps Info
              </h2>
              <button
                type="button"
                className="info-panel-close"
                onClick={() => setOpen(false)}
              >
                Close
              </button>
            </div>

            <div className="info-panel-tabs" role="tablist" aria-label="Information tabs">
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'about'}
                className={`info-panel-tab ${activeTab === 'about' ? 'info-panel-tab-active' : ''}`}
                onClick={() => setActiveTab('about')}
              >
                About us
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'help'}
                className={`info-panel-tab ${activeTab === 'help' ? 'info-panel-tab-active' : ''}`}
                onClick={() => setActiveTab('help')}
              >
                Get help
              </button>
            </div>

            {activeTab === 'about' && (
              <div className="info-panel-body" role="tabpanel">
                <div className="info-panel-card">
                  <p>
                    <strong>Team name:</strong> Carhater
                  </p>
                </div>
                <div className="info-panel-card">
                  <p>
                    <strong>About:</strong> TrapOps is a fast-paced Indian cyber-survival arena built to train everyday users to spot real-world UPI, Digital Arrest, and APK scams under pressure—before they ever face a real scammer.
                  </p>
                </div>
                <div className="info-panel-card">
                  <p>
                    <strong>Members:</strong>
                  </p>
                  <ul style={{ margin: '6px 0 0', paddingLeft: '18px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <li>Krishna Kant Saroj — Core Arena UI, Game Mechanics &amp; Scam Case Files</li>
                    <li>Anshumaan Pandey — AI Scam Logic, Red-Flag Detection &amp; Interactive Flows</li>
                    <li>Kushagra Sharma — System Architecture, Cloudflare Workers, Security &amp; Multi-Site Scaling</li>
                  </ul>
                </div>
              </div>
            )}

            {activeTab === 'help' && (
              <div className="info-panel-body" role="tabpanel">
                <div className="info-panel-card">
                  <p>
                    <strong>National Cyber Crime Helpline:</strong> 1930,{' '}
                    <a
                      className="info-panel-link"
                      href="https://cybercrime.gov.in"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      https://cybercrime.gov.in
                    </a>
                  </p>
                  <p>Lost money? Call at once and tell your bank.</p>
                </div>

                <div className="info-panel-card">
                  <p>
                    <strong>Sanchar Saathi (Chakshu):</strong>{' '}
                    <a
                      className="info-panel-link"
                      href="https://sancharsaathi.gov.in"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      https://sancharsaathi.gov.in
                    </a>
                  </p>
                  <p>Report a suspicious call, SMS or WhatsApp message.</p>
                </div>

                <div className="info-panel-card">
                  <p>
                    <strong>Your bank and UPI app:</strong> block and dispute the payment using the number on your card or the official app.
                  </p>
                </div>

                <div className="info-panel-card">
                  <p>
                    <strong>RBI Ombudsman:</strong>{' '}
                    <a
                      className="info-panel-link"
                      href="https://cms.rbi.org.in"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      https://cms.rbi.org.in
                    </a>
                    , information line 14448
                  </p>
                  <p>
                    Complain here if your bank does not reply in 30 days or the reply is unsatisfactory. The phone line gives information only.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
