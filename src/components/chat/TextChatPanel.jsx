import { useEffect, useRef } from 'react';

export default function TextChatPanel({ mode, messages, strangerTyping = false }) {
  const panelRef = useRef(null);
  const showPanel = true;
  const isVideoChat = mode === 'video';

  useEffect(() => {
    if (messages.length > 0 || strangerTyping) {
      panelRef.current?.scrollTo({ top: panelRef.current.scrollHeight, behavior: 'smooth' });
    }
  }, [messages, strangerTyping]);

  return (
    <div
      className={`text-chat-panel${showPanel ? ' is-visible' : ' is-hidden'}${isVideoChat ? ' is-video-chat' : ''}`}
      ref={panelRef}
    >
      {isVideoChat && <div className="video-chat-heading">Chat</div>}
      {messages.length === 0 && !strangerTyping && (
        <div className="text-empty">
          <div className="empty-icon">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 5.5h16v11H11l-5 3v-3H4z" />
              <path d="M8 10h.01M12 10h.01M16 10h.01" />
            </svg>
          </div>
          <h3>No messages yet</h3>
          <p>Once you connect, send a message to start the conversation.</p>
        </div>
      )}
      {messages.map((message) => (
        <div className={`chat-message ${message.author === 'You' ? 'mine' : 'theirs'}`} key={message.id}>
          <div className="message-meta">{message.author === 'You' ? 'YOU' : 'Stranger'}</div>
          <div className="message-text">{message.text}</div>
        </div>
      ))}
      {strangerTyping && <div className="typing-indicator" role="status">Stranger is typing…</div>}
    </div>
  );
}
