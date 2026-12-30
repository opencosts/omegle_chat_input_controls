import { useEffect } from 'react';
import AppShell from '../../components/layout/AppShell.jsx';
import ChatArea from '../../components/chat/ChatArea.jsx';
import VideoPermissionPanel from '../../components/chat/VideoPermissionPanel.jsx';
import PrivacyControls from '../../components/common/PrivacyControls.jsx';
import { useMediaPermissions } from '../../hooks/useMediaPermissions.js';
import { useRealtimeChat } from '../../hooks/useRealtimeChat.js';

export default function DashboardPage({ mode = 'text' }) {
  const chat = useRealtimeChat(mode);
  const media = useMediaPermissions(mode === 'video');

  useEffect(() => {
    chat.setPreparedLocalStream(media.stream);
  }, [chat.setPreparedLocalStream, media.stream]);

  useEffect(() => {
    if (mode === 'video') chat.sendCameraState(media.cameraOn);
  }, [chat.sendCameraState, media.cameraOn, mode]);

  const chatWithPermissions = {
    ...chat,
    canStart: mode !== 'video' || media.canStart,
    mediaControls: mode === 'video' ? (
      <VideoPermissionPanel
        cameraGranted={media.cameraGranted}
        microphoneGranted={media.microphoneGranted}
        cameraOn={media.cameraOn}
        microphoneOn={media.microphoneOn}
        isChecking={media.isChecking}
        ready={media.ready}
        error={media.error}
        onRetry={media.retry}
        onToggleCamera={media.toggleCamera}
        onToggleMicrophone={media.toggleMicrophone}
      />
    ) : null,
    startNextConnection: () => {
      if (mode === 'video') {
        if (!media.canStart) return;
        chat.setPreparedLocalStream(media.stream);
      }
      chat.startNextConnection();
    },
  };

  return (
    <AppShell
      className="chat-shell"
      chatMode={mode}
      onlineCount={chat.onlineCount}
    >
      <main className={`workspace chat-page-workspace${mode === 'video' ? ' video-chat-workspace' : ' text-chat-workspace'}`}>
        {mode === 'text' && (
          <div className="chat-mode-heading">
            <div>
              <span className="eyebrow">MEET SOMEONE NEW</span>
              <h1>Text chat</h1>
              <p>Start a conversation with someone new.</p>
            </div>
            <span className="text-chat-badge">Private conversation</span>
          </div>
        )}
        <ChatArea chat={chatWithPermissions} />
        <PrivacyControls ready={chat.guestSessionReady} />
      </main>
    </AppShell>
  );
}
