import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import apiClient from '../../services/api/axiosInstance.js';

export default function PrivacyControls({ ready }) {
  const [config, setConfig] = useState(null);
  const [consent, setConsent] = useState(false);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const triggerRef = useRef(null);
  const dialogRef = useRef(null);

  useEffect(() => {
    if (!ready) return undefined;
    let disposed = false;

    async function loadPrivacyState() {
      try {
        const configResponse = await apiClient.get('/v1/privacy/config');
        if (disposed) return;
        const privacyConfig = configResponse.data.data;
        setConfig(privacyConfig);
        if (!privacyConfig.trackingAvailable) return;

        const consentResponse = await apiClient.get('/v1/privacy/consent');
        if (disposed) return;
        setConsent(Boolean(consentResponse.data.data.granted));
      } catch (loadError) {
        if (!disposed) setError(loadError.message || 'Privacy controls could not be loaded.');
      }
    }

    loadPrivacyState();
    return () => { disposed = true; };
  }, [ready]);

  useEffect(() => {
    if (!open) return undefined;
    const previouslyFocused = document.activeElement;
    dialogRef.current?.querySelector('button:not(:disabled)')?.focus();

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setOpen(false);
        return;
      }
      if (event.key !== 'Tab') return;

      const focusableButtons = [...dialogRef.current.querySelectorAll('button:not(:disabled)')];
      if (focusableButtons.length === 0) return;
      const firstButton = focusableButtons[0];
      const lastButton = focusableButtons[focusableButtons.length - 1];
      if (event.shiftKey && document.activeElement === firstButton) {
        event.preventDefault();
        lastButton.focus();
      } else if (!event.shiftKey && document.activeElement === lastButton) {
        event.preventDefault();
        firstButton.focus();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      if (triggerRef.current?.isConnected) triggerRef.current.focus();
      else if (previouslyFocused?.isConnected) previouslyFocused.focus();
    };
  }, [open]);

  async function saveConsent(activityTracking) {
    setBusy(true);
    setError('');
    setNotice('');
    try {
      await apiClient.post('/v1/privacy/consent', { activityTracking });
      setConsent(activityTracking);
      setNotice(activityTracking
        ? 'Optional connection tracking is enabled.'
        : `Optional tracking is off and its analytics records were deleted.${config?.securityIpLoggingAvailable ? ' Separate security IP history remains for up to 90 days.' : ''}`);
    } catch (saveError) {
      setError(saveError.message || 'Your tracking choice could not be saved.');
    } finally {
      setBusy(false);
    }
  }

  if (!ready) return null;

  return (
    <>
      <button
        ref={triggerRef}
        className="privacy-trigger"
        type="button"
        aria-label="Open privacy controls"
        onClick={() => setOpen(true)}
      >
        <svg aria-hidden="true" viewBox="0 0 20 20" fill="none">
          <path d="M10 2.5 16 5v4.2c0 3.9-2.5 6.7-6 8.3-3.5-1.6-6-4.4-6-8.3V5l6-2.5Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="m7.5 9.8 1.7 1.7 3.5-3.7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <span className="privacy-trigger-label">Privacy</span>
      </button>
      {open && createPortal(
        <div
          className="privacy-dialog-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setOpen(false);
          }}
        >
          <section
            ref={dialogRef}
            className="privacy-controls"
            role="dialog"
            aria-modal="true"
            aria-labelledby="privacy-dialog-title"
            aria-describedby="privacy-dialog-description"
          >
            <div className="privacy-controls-heading">
              <div>
                <span className="privacy-controls-kicker">PRIVACY</span>
                <strong id="privacy-dialog-title">Connection tracking</strong>
              </div>
              <span className={`privacy-controls-status${consent ? ' is-enabled' : ''}`}>
                {config?.trackingAvailable ? (consent ? 'On' : 'Off') : config ? 'Unavailable' : 'Loading'}
              </span>
              <button
                className="privacy-controls-close"
                type="button"
                aria-label="Close privacy controls"
                onClick={() => setOpen(false)}
              >
                ×
              </button>
            </div>
            <p className="privacy-controls-copy" id="privacy-dialog-description">
              {config?.securityIpLoggingAvailable
                ? `For security and abuse prevention, the server separately stores an encrypted direct network IP linked to this guest session for up to ${config.securityIpRetentionDays || 90} days, regardless of this optional analytics setting. `
                : ''}
              Chat works without optional tracking. If enabled, connection times, chat type and duration, participant
                IDs, approximate location metadata, and browser/device categories are saved for up to {config?.identifiableRetentionDays || 30} days; conversation metadata is retained for up to {config?.conversationRetentionDays || 90} days. IP-derived
              location is approximate. We never request your device location. Messages, audio, and video are never stored.
            </p>
            {!config && !error && <p className="privacy-controls-copy">Loading privacy settings…</p>}
            {config?.trackingAvailable ? (
              consent ? (
                <div className="privacy-controls-actions">
                  <button type="button" className="privacy-secondary" disabled={busy} onClick={() => saveConsent(false)}>
                    {busy ? 'Saving…' : 'Turn off optional tracking and delete its records'}
                  </button>
                </div>
              ) : (
                <div className="privacy-controls-actions">
                  <button type="button" disabled={busy} onClick={() => saveConsent(true)}>
                    {busy ? 'Saving…' : 'Enable optional tracking'}
                  </button>
                </div>
              )
            ) : config ? (
              <p className="privacy-controls-copy">Optional analytics tracking is unavailable. Separate security IP logging, if configured, is described above and in the Privacy Policy.</p>
            ) : null}
            {notice && <p className="privacy-notice" role="status">{notice}</p>}
            {error && <p className="privacy-error" role="alert">{error}</p>}
          </section>
        </div>,
        document.body,
      )}
    </>
  );
}
