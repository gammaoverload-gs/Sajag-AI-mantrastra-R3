import { useState } from 'react';
import { analyzeSuspiciousMessage, sendScamChatMessage } from './services/aiChat.js';
import { saveCommunityTrap } from './services/db.js';
import './BackendWidgets.css';

export function LeaderboardPanel({ rows, isSample }) {
  return (
    <section className="bw-card" aria-label="Leaderboard">
      <div className="bw-header">
        <h3 className="bw-title">LEADERBOARD</h3>
        <span className={`bw-badge ${isSample ? 'bw-badge-yellow' : 'bw-badge-safe'}`}>
          {isSample ? 'Sample data' : 'Live Supabase'}
        </span>
      </div>

      <div className="bw-table-wrap">
        <table className="bw-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Player</th>
              <th>Cyber IQ</th>
              <th>Saved</th>
              <th>Rank</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, idx) => (
              <tr key={row.id || `${row.player_name}-${idx}`}>
                <td>{idx + 1}</td>
                <td>{row.player_name}</td>
                <td>{row.cyber_iq}</td>
                <td>₹{Number(row.wallet_saved || 0).toLocaleString('en-IN')}</td>
                <td>{row.rank_title}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export function MessageScannerBox() {
  const [senderName, setSenderName] = useState('');
  const [rawMessage, setRawMessage] = useState('');
  const [analysis, setAnalysis] = useState(null);
  const [shareState, setShareState] = useState('');
  const [sharing, setSharing] = useState(false);

  async function handleAnalyze(e) {
    e.preventDefault();
    if (!rawMessage.trim()) return;
    setShareState('');
    try {
      const result = await analyzeSuspiciousMessage(rawMessage, senderName || 'Suspicious Sender');
      setAnalysis(result);
    } catch {
      setShareState('Could not analyze right now. Please try again.');
    }
  }

  async function handleShare() {
    if (!analysis?.playableTrap || sharing) return;
    setSharing(true);
    setShareState('');
    try {
      const res = await saveCommunityTrap(analysis.playableTrap);
      if (res.ok) {
        setShareState('Shared safely to community traps.');
      } else if (res.fallback) {
        setShareState('Supabase not configured yet — message analyzed locally only.');
      } else {
        setShareState('Could not share right now. Please try again later.');
      }
    } catch {
      setShareState('Message analyzed locally only.');
    } finally {
      setSharing(false);
    }
  }

  return (
    <section className="bw-card" aria-label="Test a message">
      <div className="bw-header">
        <h2 className="bw-title">TEST A MESSAGE</h2>
        <span className="bw-badge bw-badge-dark">LOCAL SANDBOX</span>
      </div>

      <form className="bw-form" onSubmit={handleAnalyze}>
        <div>
          <label htmlFor="scanner-sender" className="bw-label">Sender (optional)</label>
          <input
            id="scanner-sender"
            type="text"
            className="bw-input"
            placeholder="e.g. Unknown Number or SMS Header"
            value={senderName}
            onChange={(e) => setSenderName(e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="scanner-message" className="bw-label">Paste suspicious message</label>
          <textarea
            id="scanner-message"
            className="bw-textarea"
            placeholder="Example: Urgent! Pay Rs 999 registration fee to claim cashback..."
            value={rawMessage}
            onChange={(e) => setRawMessage(e.target.value)}
          />
        </div>
        <div className="bw-actions">
          <button type="submit" className="bw-btn bw-btn-primary" disabled={!rawMessage.trim()}>
            Analyze Message
          </button>
        </div>
      </form>

      {analysis && (
        <div className="bw-result" role="status" aria-live="polite">
          <div className="bw-result-top">
            <p className="bw-status-text">{analysis.statusMessage}</p>
            <span
              className={`bw-badge ${
                analysis.detailedFlags.length > 0 ? 'bw-badge-danger' : 'bw-badge-safe'
              }`}
            >
              Risk {analysis.riskScore}/100
            </span>
          </div>

          <p className="bw-sanitized">
            <strong>Defanged preview:</strong> {analysis.playableTrap.messageText}
          </p>

          {analysis.detailedFlags.length > 0 && (
            <ul className="bw-flags-list">
              {analysis.detailedFlags.map((flag) => (
                <li key={flag.label} className="bw-flag-item">
                  <strong>{flag.label}</strong>
                  {flag.tip}
                </li>
              ))}
            </ul>
          )}

          <div className="bw-actions">
            <button
              type="button"
              className="bw-btn bw-btn-yellow"
              onClick={handleShare}
              disabled={sharing}
            >
              {sharing ? 'Sharing...' : 'Share'}
            </button>
          </div>
          {shareState && <p className="bw-share-msg">{shareState}</p>}
        </div>
      )}
    </section>
  );
}

export function ScamChatBox({ scenario }) {
  const [history, setHistory] = useState([
    {
      role: 'scammer',
      text: scenario?.messageText
        ? `Regarding: "${scenario.messageText}". Confirm now so I can finish processing.`
        : 'Your account needs urgent verification. Please reply right now.',
      tacticUsed: scenario?.triggerType || 'urgency',
      userVulnerability: null,
      coachHint: 'Practice pushing back without giving any real details.',
      source: 'sandbox-scripted',
    },
  ]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);

  async function handleSend(e) {
    e.preventDefault();
    const text = input.trim();
    if (!text || sending) return;

    setInput('');
    setSending(true);
    const nextHistory = [...history, { role: 'user', text }];
    setHistory(nextHistory);

    try {
      const reply = await sendScamChatMessage({
        scenario,
        history,
        userMessage: text,
      });

      setHistory([
        ...nextHistory,
        {
          role: 'scammer',
          text: reply.reply,
          tacticUsed: reply.tacticUsed,
          userVulnerability: reply.userVulnerability,
          coachHint: reply.coachHint,
          source: reply.source,
        },
      ]);
    } catch {
      setHistory([
        ...nextHistory,
        {
          role: 'scammer',
          text: 'Our verification desk is busy. Confirm quickly on verify-desk.example or share your demo code.',
          tacticUsed: scenario?.triggerType || 'urgency',
          userVulnerability: 'hesitant',
          coachHint: 'Fallback mode active: notice how urgency pressures you to stop thinking.',
          source: 'sandbox-scripted',
        },
      ]);
    } finally {
      setSending(false);
    }
  }

  return (
    <section className="bw-card" aria-label="Talk to the scammer">
      <div className="bw-header">
        <h3 className="bw-title">TALK TO THE SCAMMER</h3>
        <span className="bw-badge bw-badge-dark">PRACTICE CHAT</span>
      </div>

      <p className="bw-note">Never type a real OTP or PIN</p>

      <div className="bw-chat-log" aria-live="polite">
        {history.map((msg, idx) => (
          <div
            key={`${msg.role}-${idx}`}
            className={`bw-msg ${msg.role === 'user' ? 'bw-msg-user' : 'bw-msg-scammer'}`}
          >
            <div className="bw-msg-meta">
              <span>{msg.role === 'user' ? 'You' : 'Simulator'}</span>
              {msg.userVulnerability && (
                <span
                  className={`bw-badge ${
                    msg.userVulnerability === 'safe'
                      ? 'bw-badge-safe'
                      : msg.userVulnerability === 'compromised'
                        ? 'bw-badge-danger'
                        : 'bw-badge-yellow'
                  }`}
                >
                  {msg.userVulnerability}
                </span>
              )}
              {msg.source && <span>({msg.source})</span>}
            </div>
            <div>{msg.text}</div>
            {msg.coachHint && <p className="bw-coach-hint">Tip: {msg.coachHint}</p>}
          </div>
        ))}
        {sending && (
          <div className="bw-msg bw-msg-scammer" aria-live="polite">
            <div className="bw-msg-meta">
              <span>Simulator</span>
              <span className="bw-badge bw-badge-yellow">TYPING...</span>
            </div>
            <div>Preparing next pressure tactic...</div>
          </div>
        )}
      </div>

      <form className="bw-chat-form" onSubmit={handleSend}>
        <input
          type="text"
          className="bw-input"
          placeholder="Reply to the scammer..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <button type="submit" className="bw-btn bw-btn-primary" disabled={sending || !input.trim()}>
          {sending ? 'Sending...' : 'Send'}
        </button>
      </form>
    </section>
  );
}
