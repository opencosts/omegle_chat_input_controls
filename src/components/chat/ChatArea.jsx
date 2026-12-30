import { useContext, useEffect } from 'react';
import { ToastContext } from '../../contexts/ToastContext.js';
import MessageComposer from './MessageComposer.jsx';
import TextChatPanel from './TextChatPanel.jsx';
import VideoGrid from './VideoGrid.jsx';

export default function ChatArea({ chat }) {
  const showToast = useContext(ToastContext);

  useEffect(() => {
    if (chat.error) showToast(chat.error);
  }, [chat.error, showToast]);

  function sendMessage() {
    chat.sendMessage();
  }

  return (
    <section className="chat-area">
      <VideoGrid
        mode={chat.mode}
        connected={chat.connected}
        searching={chat.searching}
        localStream={chat.localStream}
        remoteStream={chat.remoteStream}
        remoteCameraEnabled={chat.remoteCameraEnabled}
        mediaControls={chat.mediaControls}
      />
      <div className={`chat-column${chat.mode === 'text' ? ' text-mode' : ''}`}>
        <TextChatPanel
          mode={chat.mode}
          messages={chat.messages}
        />

        <MessageComposer
          connected={chat.connected}
          searching={chat.searching}
          hasConnectedBefore={chat.hasConnectedBefore}
          message={chat.message}
          canStart={chat.canStart}
          startLabel={chat.mode === 'video' ? 'Start Video Call' : 'Start text chat'}
          onMessageChange={chat.setMessage}
          onSend={sendMessage}
          onConnect={chat.startNextConnection}
          onDisconnect={() => {
            const wasSearching = chat.searching;
            chat.disconnect();
            showToast(wasSearching ? 'Search cancelled.' : 'Conversation ended.');
          }}
        />
        <div className="composer-hint">Be respectful. You can leave the conversation at any time.</div>
      </div>
    </section>
  );
}
