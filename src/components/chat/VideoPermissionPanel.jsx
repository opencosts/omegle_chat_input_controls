function CameraIcon({ muted }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 7.5h10a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2Z" />
      <path d="m16 10 6-3v10l-6-3" />
      {muted && <path className="icon-slash" d="m4 3 16 18" />}
    </svg>
  );
}

function MicrophoneIcon({ muted }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="9" y="2" width="6" height="12" rx="3" />
      <path d="M5 11a7 7 0 0 0 14 0M12 18v4m-4 0h8" />
      {muted && <path className="icon-slash" d="m4 3 16 18" />}
    </svg>
  );
}

export default function VideoPermissionPanel({
  cameraGranted,
  microphoneGranted,
  cameraOn,
  microphoneOn,
  isChecking,
  ready,
  error,
  onRetry,
  onToggleCamera,
  onToggleMicrophone,
}) {
  const cameraStatus = isChecking
    ? 'Checking'
    : cameraGranted && cameraOn ? 'Enabled' : 'Disabled';
  const microphoneStatus = isChecking
    ? 'Checking'
    : microphoneGranted && microphoneOn ? 'Enabled' : 'Disabled';

  return (
    <>
      {!ready && (
        <div className="video-permission-feedback" role={error ? 'alert' : 'status'}>
          <p>{isChecking ? 'Requesting camera and microphone access together...' : error || 'Camera and microphone will be requested together when you start the video chat.'}</p>
          {!isChecking && error && (
            <button type="button" className="retry-permissions" onClick={onRetry}>
              Retry camera and microphone
            </button>
          )}
        </div>
      )}
      <div className="video-media-controls" aria-label="Camera and microphone controls">
        <button
          type="button"
          className={`media-icon-toggle${cameraOn ? ' is-on' : ' is-off'}`}
          onClick={onToggleCamera}
          disabled={!ready}
          aria-label={cameraOn ? 'Turn camera off' : 'Turn camera on'}
          aria-pressed={cameraOn}
          title={cameraOn ? 'Turn camera off' : 'Turn camera on'}
        >
          <CameraIcon muted={!cameraOn} />
          <span className="sr-only">Camera: {cameraStatus}</span>
        </button>
        <button
          type="button"
          className={`media-icon-toggle${microphoneOn ? ' is-on' : ' is-off'}`}
          onClick={onToggleMicrophone}
          disabled={!ready}
          aria-label={microphoneOn ? 'Mute microphone' : 'Unmute microphone'}
          aria-pressed={microphoneOn}
          title={microphoneOn ? 'Mute microphone' : 'Unmute microphone'}
        >
          <MicrophoneIcon muted={!microphoneOn} />
          <span className="sr-only">Microphone: {microphoneStatus}</span>
        </button>
      </div>
    </>
  );
}
