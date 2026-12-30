import { useEffect, useRef } from 'react';

function CameraIcon({ muted = false }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 7.5h10a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2Z" />
      <path d="m16 10 6-3v10l-6-3" />
      {muted && <path className="icon-slash" d="m4 3 16 18" />}
    </svg>
  );
}

function RemotePlaceholder({ connected, searching, cameraEnabled }) {
  const cameraIsOff = connected && cameraEnabled === false;
  let title = 'Ready to meet someone?';
  let description = 'Start a video call to connect with someone new.';

  if (searching) {
    title = 'Finding someone';
    description = "We'll connect you as soon as someone is available.";
  } else if (cameraIsOff) {
    title = 'Your match has paused their video';
    description = "You can keep chatting while they're off camera.";
  } else if (connected) {
    title = 'Connecting video';
    description = 'Your conversation is connected. Their video is loading.';
  }

  return (
    <div className="remote-placeholder" aria-live="polite">
      <span className="remote-placeholder-icon">
        <CameraIcon muted={cameraIsOff} />
      </span>
      <strong>{title}</strong>
      <p>{description}</p>
    </div>
  );
}

export default function VideoGrid({
  mode,
  connected,
  searching,
  localStream,
  remoteStream,
  remoteCameraEnabled,
  mediaControls,
}) {
  const strangerVideoRef = useRef(null);
  const localVideoRef = useRef(null);
  const cameraEnabled = localStream?.getVideoTracks().some(
    (track) => track.readyState === 'live' && track.enabled,
  );
  const strangerStatus = connected && remoteCameraEnabled === false
    ? 'CAMERA OFF'
    : connected ? 'CONNECTED' : searching ? 'SEARCHING' : 'VIDEO CHAT';

  useEffect(() => {
    if (strangerVideoRef.current) strangerVideoRef.current.srcObject = remoteStream || null;
    if (localVideoRef.current) localVideoRef.current.srcObject = localStream || null;
  }, [localStream, remoteCameraEnabled, remoteStream]);

  return (
    <div className={`video-grid${mode === 'video' ? ' is-visible' : ' is-hidden'}`}>
      <div className={`video-card stranger-card${remoteStream && remoteCameraEnabled !== false ? ' has-stream' : ''}`}>
        <div className="video-topline">
          <span className={`connection-pill${connected ? ' is-connected' : searching ? ' is-searching' : ''}`}>
            <i /> {strangerStatus}
          </span>
        </div>
        {remoteStream && remoteCameraEnabled !== false && (
          <video className="video-stream" ref={strangerVideoRef} autoPlay playsInline />
        )}
        {(!remoteStream || remoteCameraEnabled === false) && (
          <RemotePlaceholder
            connected={connected}
            searching={searching}
            cameraEnabled={remoteCameraEnabled}
          />
        )}
        {connected && remoteCameraEnabled !== false && (
          <div className="video-caption">
            <div>
              <strong>Stranger</strong>
              <p>Connected to your conversation</p>
            </div>
          </div>
        )}
      </div>
      <div className="video-card you-card">
        <div className="video-topline">
          <span className="you-label">YOU</span>
          <span className="camera-status">{cameraEnabled ? '◉ Camera on' : '◉ Camera off'}</span>
        </div>
        {localStream && <video className="video-stream local-video" ref={localVideoRef} autoPlay playsInline muted />}
        {!localStream && (
          <div className="you-placeholder">
            <div className="you-avatar">Y</div>
            <span>Your camera preview</span>
            <small>Allow camera access to see your preview</small>
          </div>
        )}
        <div className="video-caption">
          <div><strong>You</strong><p>Local preview</p></div>
        </div>
        {mediaControls}
      </div>
    </div>
  );
}
