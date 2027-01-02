import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  formatDate,
  formatDuration,
  formatNumber,
} from '../adminUtils.js';
import { IpMapLink } from './AdminUi.jsx';

function ConversationDetails({ detail, onClose }) {
  return (
    <div className="admin-detail-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="admin-detail-panel" role="dialog" aria-modal="true" aria-labelledby="conversation-detail-title">
        <button className="admin-detail-close" type="button" onClick={onClose} aria-label="Close conversation details">×</button>
        <span className="admin-kicker">CONVERSATION RECORD</span><h2 id="conversation-detail-title">Conversation details</h2>
        <p className="admin-mono">{detail._id}</p>
        <div className="admin-detail-grid">
          <div><span>Type</span><strong>{detail.type}</strong></div>
          <div><span>Status</span><strong>{detail.status}</strong></div>
          <div><span>Started</span><strong>{formatDate(detail.startedAt)}</strong></div>
          <div><span>Ended</span><strong>{formatDate(detail.endedAt)}</strong></div>
          <div><span>Duration</span><strong>{formatDuration(detail.durationMs)}</strong></div>
          <div><span>End reason</span><strong>{detail.endReason || '—'}</strong></div>
        </div>
        <h3>Consented participant details</h3>
        {detail.participants.map((participant) => (
          <div className="admin-participant-card" key={participant.userId}>
            <strong>{participant.name}</strong><span>{participant.userId}</span>
            <span>IP: <IpMapLink ipAddress={participant.ipAddress} /></span>
            <span>Location: {participant.location?.city || 'Unknown'}{participant.location?.country ? `, ${participant.location.country}` : ''} · approximate</span>
          </div>
        ))}
        {!detail.participants.length && <p className="admin-muted">Participant identifiers are retained for up to 30 days; the conversation metadata record remains for up to 90 days.</p>}
        <h3>Session events</h3>
        {detail.events.map((event) => <p className="admin-event-row" key={event.eventId}>{formatDate(event.timestamp)} · {event.eventType}</p>)}
        {!detail.events.length && <p className="admin-muted">No additional session events were recorded.</p>}
        <p className="admin-privacy-callout">Private message contents and audio/video are not part of this record.</p>
      </section>
    </div>
  );
}

function UserDetails({ user, onClose }) {
  const [roomDetailsVisible, setRoomDetailsVisible] = useState(false);
  const activeChat = user.activeChat;

  return (
    <div className="admin-detail-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="admin-detail-panel" role="dialog" aria-modal="true" aria-labelledby="user-detail-title">
        <button className="admin-detail-close" type="button" onClick={onClose} aria-label="Close user details">×</button>
        <span className="admin-kicker">CONSENTED GUEST PROFILE</span>
        <h2 id="user-detail-title">{user.displayName || 'Anonymous guest'}</h2>
        <p className="admin-mono">{user.userId}</p>
        <div className="admin-detail-grid">
          <div><span>IP address (encrypted at rest)</span><strong><IpMapLink ipAddress={user.ipAddress} /></strong></div>
          <div><span>IP version / provider</span><strong>IPv{user.ipVersion || '—'} · {user.ipLocation?.isp || 'Unavailable'}</strong></div>
          <div><span>Different strangers</span><strong><Link className="admin-text-link" to={`/admin/strangers?user=${encodeURIComponent(user.userId)}`} onClick={onClose}>{formatNumber(user.distinctStrangers)}</Link></strong></div>
          <div><span>Approximate IP location</span><strong>{user.ipLocation?.city || 'Unknown'}{user.ipLocation?.region ? `, ${user.ipLocation.region}` : ''}{user.ipLocation?.country ? `, ${user.ipLocation.country}` : ''}</strong></div>
          <div><span>ISP / time zone</span><strong>{user.ipLocation?.isp || 'Unavailable'} · {user.ipLocation?.timeZone || 'Unavailable'}</strong></div>
          <div><span>Browser / OS</span><strong>{user.browser || '—'}{user.browserVersion ? ` ${user.browserVersion}` : ''} · {user.operatingSystem || '—'}</strong></div>
          <div><span>Device</span><strong>{user.deviceType || '—'}</strong></div>
          <div><span>First / last seen</span><strong>{formatDate(user.firstSeenAt)}<br />{formatDate(user.lastSeenAt)}</strong></div>
          <div><span>Total sessions</span><strong>{formatNumber(user.totalSessions)}</strong></div>
          <div><span>Video calls / text chats</span><strong>{formatNumber(user.totalVideoCalls)} / {formatNumber(user.totalTextChats)}</strong></div>
          <div><span>Conversation duration</span><strong>{formatDuration(user.totalConversationDurationMs)}</strong></div>
          <div><span>Total online duration</span><strong>{formatDuration(user.totalOnlineDurationMs)}</strong></div>
          <div><span>Online status</span><strong>{user.connectionStatus === 'active' ? 'Online' : 'Offline'}</strong></div>
        </div>
        <h3>Current chat</h3>
        {activeChat?.roomId ? (
          <>
            <div className="admin-detail-grid">
              <div><span>Chat type</span><strong>{activeChat.type === 'video' ? 'Video chat' : 'Text chat'}</strong></div>
              <div><span>Other stranger ID</span><strong>{activeChat.connectedStrangerId}</strong></div>
              <div><span>Active room ID</span><strong className="admin-mono">{activeChat.roomId}</strong></div>
              <div><span>Connection duration</span><strong>{formatDuration(activeChat.connectionDurationMs)}</strong></div>
            </div>
            <div className="admin-detail-actions">
              <button className="admin-primary-button" type="button" onClick={() => setRoomDetailsVisible((visible) => !visible)}>
                {roomDetailsVisible ? 'Hide Room Details' : 'View Room Details'}
              </button>
              <button className="admin-primary-button" type="button" disabled title="Live viewing is unavailable until a consent flow is approved and both participants explicitly consent.">
                Watch Live
              </button>
            </div>
            {roomDetailsVisible && (
              <div className="admin-participant-card">
                <strong>Room {activeChat.roomId}</strong>
                <span>Participants: {user.userId} · {activeChat.connectedStrangerId}</span>
                <span>Started: {formatDate(activeChat.startedAt)}</span>
                <span>Current mode: {activeChat.type}</span>
              </div>
            )}
            <p className="admin-muted">Live video monitoring is disabled. No participant streams are relayed or recorded.</p>
          </>
        ) : <p className="admin-muted">This stranger is not currently in a room. Previous connection history is shown below.</p>}
        <h3>Recent sessions</h3>
        {user.sessions.map((session) => (
          <div className="admin-participant-card" key={session.sessionId}>
            <strong>{formatDate(session.connectedAt)} · {session.disconnectReason || (session.disconnectedAt ? 'Disconnected' : 'Active')}</strong>
            <span>Session: {session.sessionId}</span>
            <span>IP: <IpMapLink ipAddress={session.ipAddress} /> · IPv{session.ipVersion || '—'} · {session.browser || 'Unknown browser'} {session.browserVersion || ''} · {session.operatingSystem || 'Unknown OS'} · {session.deviceType || 'Unknown device'}</span>
            <span>Online duration: {formatDuration(session.onlineDurationMs)}</span>
            {session.disconnectedAt && <span>Ended: {formatDate(session.disconnectedAt)}</span>}
          </div>
        ))}
        <h3>Connection history</h3>
        {user.connections.map((connection) => (
          <div className="admin-participant-card" key={connection.connectionId}>
            <strong><Link className="admin-text-link" to={`/admin/strangers?user=${encodeURIComponent(connection.strangerId)}`} onClick={onClose}>{connection.strangerName}</Link></strong>
            <span>Stranger ID: {connection.strangerId}</span>
            <span>{formatDate(connection.connectedAt)} · {connection.type} · {connection.status} · {connection.durationMs === null ? 'In progress' : formatDuration(connection.durationMs)}</span>
          </div>
        ))}
        {!user.connections.length && <p className="admin-muted">No consented connection history is available.</p>}
        <Link className="admin-profile-timeline" to={`/admin/activity?user=${encodeURIComponent(user.userId)}`} onClick={onClose}>View complete activity timeline →</Link>
        <p className="admin-privacy-callout">IP-derived location is approximate. No chat message contents, audio, or video are stored.</p>
      </section>
    </div>
  );
}

export default function AdminDetails({ conversation, user, onCloseConversation, onCloseUser }) {
  return (
    <>
      {conversation && <ConversationDetails detail={conversation} onClose={onCloseConversation} />}
      {user && <UserDetails user={user} onClose={onCloseUser} />}
    </>
  );
}
