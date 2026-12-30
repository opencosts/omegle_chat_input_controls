import { useEffect, useRef } from 'react';
import AppShell from '../../components/layout/AppShell.jsx';
import ChatArea from '../../components/chat/ChatArea.jsx';
import VideoPermissionPanel from '../../components/chat/VideoPermissionPanel.jsx';
import { useMediaPermissions } from '../../hooks/useMediaPermissions.js';
import { useRealtimeChat } from '../../hooks/useRealtimeChat.js';
import { trackEvent } from '../../services/analytics.js';

export default function DashboardPage({ mode = 'text' }) {
  const chat = useRealtimeChat(mode);
  const media = useMediaPermissions();
  const wasConnected = useRef(false);

  useEffect(() => {
    chat.setPreparedLocalStream(media.stream);
  }, [chat.setPreparedLocalStream, media.stream]);

  useEffect(() => {
    if (mode === 'video') chat.sendCameraState(media.cameraOn);
  }, [chat.sendCameraState, media.cameraOn, mode]);

  useEffect(() => {
    if (chat.connected && !wasConnected.current) {
      trackEvent('stranger_connected', { chat_mode: mode });
    } else if (!chat.connected && wasConnected.current) {
      trackEvent('chat_ended', { chat_mode: mode });
    }
    wasConnected.current = chat.connected;
  }, [chat.connected, mode]);

  const chatWithPermissions = {
    ...chat,
    sendMessage: () => {
      if (chat.connected && chat.message.trim()) {
        trackEvent('chat_message_sent', { chat_mode: mode });
      }
      chat.sendMessage();
    },
    canStart: mode !== 'video' || !media.isChecking,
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
    startNextConnection: async () => {
      if (mode === 'video') {
        const stream = media.canStart ? media.stream : await media.retry();
        if (!stream) return;
        chat.setPreparedLocalStream(stream);
      }
      trackEvent('chat_start', { chat_mode: mode });
      chat.startNextConnection();
    },
  };

  return (
    <AppShell
      className="chat-shell"
      chatMode={mode}
      onlineCount={chat.onlineCount}
      privacyReady={chat.guestSessionReady}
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
      </main>
    </AppShell>
  );
}
