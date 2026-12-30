import { useEffect, useState } from 'react';
import apiClient from '../../services/api/axiosInstance.js';

export default function PrivacyControls({ ready }) {
  const [config, setConfig] = useState(null);
  const [consent, setConsent] = useState(false);
  const [locationShared, setLocationShared] = useState(false);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [choiceKey, setChoiceKey] = useState('');

  useEffect(() => {
    if (!ready) return undefined;
    let disposed = false;

    async function loadPrivacyState() {
      try {
        const configResponse = await apiClient.get('/v1/privacy/config');
        if (disposed) return;
        const privacyConfig = configResponse.data.data;
        setConfig(privacyConfig);
        const guestId = window.sessionStorage.getItem('guestSessionId');
        const key = guestId ? `tracking-choice:${guestId}` : '';
        setChoiceKey(key);
        if (!privacyConfig.trackingAvailable) return;

        const consentResponse = await apiClient.get('/v1/privacy/consent');
        if (disposed) return;
        const current = consentResponse.data.data;
        setConsent(Boolean(current.granted));
        setLocationShared(Boolean(current.locationShared));
        if (!current.granted && window.sessionStorage.getItem(key) !== 'declined') {
          setOpen(true);
        }
      } catch (loadError) {
        if (!disposed) {
          setError(loadError.message || 'Privacy settings could not be loaded.');
          setOpen(true);
        }
      }
    }

    loadPrivacyState();
    return () => {
      disposed = true;
    };
  }, [ready]);

  async function saveConsent(activityTracking) {
    setBusy(true);
    setError('');
    try {
      if (config?.trackingAvailable) {
        await apiClient.post('/v1/privacy/consent', { activityTracking });
      }
      setConsent(activityTracking);
      setLocationShared(activityTracking ? locationShared : false);
      if (choiceKey) window.sessionStorage.setItem(choiceKey, activityTracking ? 'accepted' : 'declined');
      setOpen(false);
      setNotice(activityTracking ? 'Optional activity tracking is on.' : 'Optional activity tracking is off.');
    } catch (saveError) {
      setError(saveError.message || 'Your privacy choice could not be saved.');
    } finally {
      setBusy(false);
    }
  }

  function shareLocation() {
    setError('');
    setNotice('');
    if (!navigator.geolocation) {
      setError('This browser does not support location sharing.');
      return;
    }
    setBusy(true);
    navigator.geolocation.getCurrentPosition(async (position) => {
      try {
        await apiClient.post('/v1/privacy/location', {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
        });
        setLocationShared(true);
        setNotice('Your GPS location is shared with authorized administrators until removed or it expires.');
      } catch (saveError) {
        setError(saveError.message || 'Your location could not be saved.');
      } finally {
        setBusy(false);
      }
    }, (locationError) => {
      setBusy(false);
      setError(locationError.code === locationError.PERMISSION_DENIED
        ? 'Location permission was denied. You can change it in your browser settings.'
        : 'Your current location could not be determined. Please try again.');
    }, { enableHighAccuracy: false, maximumAge: 0, timeout: 15_000 });
  }

  async function removeLocation() {
    setBusy(true);
    setError('');
    try {
      await apiClient.delete('/v1/privacy/location');
      setLocationShared(false);
      setNotice('Your saved GPS location has been removed.');
    } catch (removeError) {
      setError(removeError.message || 'Your saved location could not be removed.');
    } finally {
      setBusy(false);
    }
  }

  if (!ready) return null;

  return (
    <>
      <button
        className="privacy-controls-trigger"
        type="button"
        onClick={() => {
          setError('');
          setOpen(true);
        }}
        aria-haspopup="dialog"
      >
        Privacy {consent ? '· Tracking on' : ''}
      </button>
      {notice && <p className="privacy-live-notice" role="status">{notice}</p>}
      {open && (
        <div className="privacy-modal-backdrop">
          <section
            className="privacy-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="privacy-modal-title"
          >
            <button className="privacy-modal-close" type="button" onClick={() => setOpen(false)} aria-label="Close privacy settings">
              ×
            </button>
            <span className="privacy-modal-kicker">YOUR PRIVACY</span>
            <h2 id="privacy-modal-title">Optional activity tracking</h2>
            {config?.trackingAvailable ? (
              <>
                <p>
                  If you opt in, we save connection times, chat type and duration, browser/device details,
                  and your IP address (encrypted at rest). IP-based locations are approximate. No message
                  contents, audio, or video are recorded.
                </p>
                <p>
                  Identifiable activity and participant details expire after 30 days; de-identified
                  conversation metadata expires after 90 days.
                  You can turn tracking off and delete your records at any time.
                </p>
                <div className="privacy-modal-actions">
                  <button type="button" disabled={busy} onClick={() => saveConsent(true)}>
                    {busy ? 'Saving…' : 'Allow optional tracking'}
                  </button>
                  <button type="button" className="privacy-secondary" disabled={busy} onClick={() => saveConsent(false)}>
                    Continue without tracking
                  </button>
                </div>
                {consent && (
                  <div className="privacy-location-controls">
                    <strong>Optional GPS location</strong>
                    <span>Your browser will ask permission only after you choose to share. GPS coordinates are shown separately from approximate IP locations.</span>
                    {locationShared
                      ? <button type="button" className="privacy-secondary" disabled={busy} onClick={removeLocation}>Remove saved GPS location</button>
                      : <button type="button" className="privacy-secondary" disabled={busy} onClick={shareLocation}>Share my location</button>}
                    <button type="button" className="privacy-revoke" disabled={busy} onClick={() => saveConsent(false)}>
                      Turn off tracking and delete my records
                    </button>
                  </div>
                )}
              </>
            ) : (
              <>
                <p>
                  This server has not enabled optional activity tracking. Chat remains available, and
                  messages, audio, and video are not stored.
                </p>
                <button className="privacy-secondary" type="button" onClick={() => setOpen(false)}>Close</button>
              </>
            )}
            {error && <p className="privacy-error" role="alert">{error}</p>}
          </section>
        </div>
      )}
    </>
  );
}
