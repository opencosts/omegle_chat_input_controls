import { useContext } from 'react';
import { Link } from 'react-router-dom';
import PrivacyControls from '../common/PrivacyControls.jsx';
import { ToastContext } from '../../contexts/ToastContext.js';

export default function Header({ mode, onlineCount, privacyReady }) {
  const showToast = useContext(ToastContext);

  return (
    <header className="topbar">
      <Link className="brand" to="/" aria-label="OmegleFriends.com home">
        <img className="brand-mark" src="/brand-mark.svg" alt="" width="35" height="35" />
        <span>OmegleFriends<span className="brand-dot">.</span></span>
      </Link>
      <div className="topbar-right">
        {onlineCount !== undefined && (
          <span className="online-pill"><i /> {onlineCount === null ? 'Connecting...' : `${onlineCount.toLocaleString()} online`}</span>
        )}
        {mode && (
          <Link
            className="header-chat-toggle"
            to={mode === 'video' ? '/text' : '/video'}
            aria-label={`Switch to ${mode === 'video' ? 'text' : 'video'} chat`}
            title={`Switch to ${mode === 'video' ? 'text' : 'video'} chat`}
          >
            <span aria-hidden="true">{mode === 'video' ? '☷' : '▣'}</span>
          </Link>
        )}
        <PrivacyControls ready={privacyReady} />
        <button
          className="icon-button"
          type="button"
          aria-label="Settings"
          onClick={() => showToast('Settings UI demo — preferences are local only.')}
        >
          ⚙
        </button>
        <div className="avatar">Y</div>
      </div>
    </header>
  );
}
