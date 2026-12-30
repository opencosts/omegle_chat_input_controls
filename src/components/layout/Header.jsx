import { useContext } from 'react';
import { Link } from 'react-router-dom';
import { ToastContext } from '../../contexts/ToastContext.js';

export default function Header({ mode, onlineCount }) {
  const showToast = useContext(ToastContext);

  return (
    <header className="topbar">
      <Link className="brand" to="/" aria-label="Stranger home">
        <span className="brand-mark">s</span>
        <span>stranger<span className="brand-dot">.</span></span>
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
