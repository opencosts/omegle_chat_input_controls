import { useCallback, useEffect, useRef, useState } from 'react';
import Header from './Header.jsx';
import Toast from '../common/Toast.jsx';
import { ToastContext } from '../../contexts/ToastContext.js';
import '../../assets/css/style.css';

export default function AppShell({ children, chatMode, onlineCount, privacyReady = false, className = '' }) {
  const [toast, setToast] = useState('');
  const toastTimeout = useRef(null);

  const showToast = useCallback((message) => {
    setToast(message);
    window.clearTimeout(toastTimeout.current);
    toastTimeout.current = window.setTimeout(() => setToast(''), 2600);
  }, []);

  useEffect(() => () => window.clearTimeout(toastTimeout.current), []);

  return (
    <ToastContext.Provider value={showToast}>
      <div className={`app-shell ${className}`.trim()}>
        <Header
          mode={chatMode}
          onlineCount={onlineCount}
          privacyReady={privacyReady}
        />
        {children}
        <Toast message={toast} />
      </div>
    </ToastContext.Provider>
  );
}
