export default function MessageComposer({
  connected,
  searching,
  hasConnectedBefore,
  canStart = true,
  startLabel = 'New',
  message,
  onMessageChange,
  onSend,
  onConnect,
  onDisconnect,
}) {
  return (
    <div className="message-composer">
      <input
        type="text"
        placeholder="Say something nice..."
        disabled={!connected}
        value={message}
        onChange={(event) => onMessageChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Enter') onSend();
        }}
      />
      <button className="control-btn stop-btn composer-control" type="button" onClick={onDisconnect} disabled={!connected && !searching}><span>■</span> Stop</button>
      <button className="control-btn next-btn composer-control" type="button" onClick={onConnect} disabled={searching || !canStart}><span>↗</span> {connected ? 'Next person' : searching ? 'Searching...' : hasConnectedBefore ? 'Find someone' : startLabel}</button>
      <button className="send-btn" type="button" onClick={onSend} disabled={!connected} aria-label="Send message">↑</button>
    </div>
  );
}
