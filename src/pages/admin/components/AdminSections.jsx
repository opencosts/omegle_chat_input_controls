import { Link } from 'react-router-dom';
import { Circle, MapContainer, Popup, TileLayer } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import {
  formatDate,
  formatDuration,
  formatNumber,
} from '../adminUtils.js';
import {
  ActivityChart,
  AdminTable,
  IpMapLink,
  LocationDetails,
  MetricCard,
  Pagination,
} from './AdminUi.jsx';

function DashboardSection({ data, liveStats, liveStatus }) {
  return (
    <>
      <div className="admin-live-heading">
        <span className={`admin-live-indicator${liveStatus === 'Live' ? ' connected' : ''}`} />
        Live statistics · {liveStatus}
      </div>
      <div className="admin-metrics-grid">
        <MetricCard to="/admin/active-users" label="Currently active users" value={formatNumber(liveStats?.currentlyActiveUsers ?? data.currentlyOnlineUsers)} detail="Valid heartbeat in the last 60 seconds" icon="◎" />
        <MetricCard label="Total online strangers" value={formatNumber(liveStats?.totalOnlineStrangers ?? data.currentlyOnlineUsers)} detail="Authenticated live guest sessions" icon="↗" />
        <MetricCard label="Connections today" value={formatNumber(liveStats?.totalConnectionsToday)} detail="UTC · consent-based records" icon="↔" />
        <MetricCard label="Total connections" value={formatNumber(liveStats?.totalConnections ?? data.totalStrangerConnections)} detail="Retained stranger connections" icon="▤" />
        <MetricCard label="Active video chats" value={formatNumber(liveStats?.activeVideoChats)} detail="Currently in progress" icon="▣" />
        <MetricCard label="Unique visitors" value={formatNumber(liveStats?.totalUniqueVisitors ?? data.totalUsers)} detail="Consent-tracked visitor records" icon="◎" />
        <MetricCard label="New visitors today" value={formatNumber(liveStats?.newVisitorsToday)} detail="First seen today (UTC)" icon="＋" />
        <MetricCard label="Returning visitors" value={formatNumber(liveStats?.returningVisitors)} detail="More than one tracked session" icon="↻" />
        <MetricCard label="Total duration" value={formatDuration(data.totalCallDurationMs)} detail="Completed conversations" icon="◷" />
        <MetricCard label="Average call" value={formatDuration(data.averageCallDurationMs)} detail={`${formatNumber(data.uniqueIpAddresses)} unique IPs`} icon="⌖" />
      </div>
      <div className="admin-dashboard-grid">
        <ActivityChart items={data.dailyActiveUsers} />
        <section className="admin-panel admin-breakdown-panel">
          <span className="admin-kicker">CONVERSATION MIX</span><h2>Video vs. text</h2>
          {(data.typeDistribution || []).map((item) => (
            <div className="admin-breakdown" key={item.type}>
              <div><span>{item.type === 'video' ? 'Video chat' : 'Text chat'}</span><strong>{formatNumber(item.count)}</strong></div>
              <div className="admin-progress"><i style={{ width: `${Math.max(2, (item.count / Math.max(1, data.totalVideoCalls + data.totalTextConversations)) * 100)}%` }} /></div>
            </div>
          ))}
          <span className="admin-kicker admin-location-kicker">LOCATION DISTRIBUTION</span>
          {(data.locationDistribution || []).map((item) => <div className="admin-location-row" key={item.country}><span>{item.country}</span><strong>{formatNumber(item.users)}</strong></div>)}
          {!data.locationDistribution?.length && <p className="admin-muted">No approximate location records available.</p>}
        </section>
      </div>
    </>
  );
}

function UsersSection({ data, page, setPage, search, setSearch, openUser }) {
  return (
    <section className="admin-panel">
      <div className="admin-panel-heading">
        <div><span className="admin-kicker">CONSENTED GUEST RECORDS</span><h2>Users</h2></div>
        <input className="admin-search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search ID, IP, name, city or country" aria-label="Search users" />
      </div>
      <AdminTable headers={['User', 'IP address', 'Location', 'First seen', 'Last seen', 'Sessions', 'Conversations', 'Different strangers', 'Status', 'Timeline']}>
        {data.items.map((user) => (
          <tr key={user.userId}>
            <td>
              <button className="admin-profile-link" type="button" onClick={() => openUser(user.userId)}>
                {user.displayName || 'Anonymous guest'}
              </button>
              <small className="admin-cell-sub">{user.userId}</small>
            </td>
            <td><IpMapLink ipAddress={user.ipAddress} /></td>
            <td>{user.ipLocation?.city || '—'}{user.ipLocation?.country ? `, ${user.ipLocation.country}` : ''}</td>
            <td>{formatDate(user.firstSeenAt)}</td>
            <td>{formatDate(user.lastSeenAt)}</td>
            <td>{formatNumber(user.totalSessions)}</td>
            <td>{formatNumber(user.totalConversations)}</td>
            <td><Link className="admin-text-link" to={`/admin/strangers?user=${encodeURIComponent(user.userId)}`}>{formatNumber(user.distinctStrangers)}</Link></td>
            <td><span className={`admin-status ${user.connectionStatus === 'active' ? 'online' : ''}`}>{user.connectionStatus || 'inactive'}</span></td>
            <td><Link className="admin-text-link" to={`/admin/activity?user=${encodeURIComponent(user.userId)}`}>View</Link></td>
          </tr>
        ))}
      </AdminTable>
      <Pagination data={data} page={page} setPage={setPage} />
    </section>
  );
}

function ActiveUsersSection({ data, page, setPage, openUser }) {
  return (
    <section className="admin-panel">
      <div className="admin-panel-heading">
        <div><span className="admin-kicker">LIVE HEARTBEAT ROSTER</span><h2>Currently active users</h2></div>
      </div>
      <AdminTable headers={['Stranger ID', 'Status', 'IP address', 'Approx. location', 'Room ID', 'Connected stranger ID', 'Connection duration', 'Last activity']}>
        {data.items.map((user) => (
          <tr key={user.userId}>
            <td><button className="admin-profile-link" type="button" onClick={() => openUser(user.userId)}>{user.userId}</button></td>
            <td><span className="admin-status online">Online</span></td>
            <td><IpMapLink ipAddress={user.ipAddress} /></td>
            <td>{user.ipLocation?.city || '—'}{user.ipLocation?.region ? `, ${user.ipLocation.region}` : ''}{user.ipLocation?.country ? `, ${user.ipLocation.country}` : ''}</td>
            <td className="admin-mono">{user.activeChat?.roomId || '—'}</td>
            <td>
              {user.activeChat?.connectedStrangerId
                ? <button className="admin-profile-link" type="button" onClick={() => openUser(user.activeChat.connectedStrangerId)}>{user.activeChat.connectedStrangerId}</button>
                : '—'}
            </td>
            <td>{formatDuration(user.activeChat?.connectionDurationMs ?? user.connectionDurationMs)}</td>
            <td>{formatDate(user.lastActivityAt)}</td>
          </tr>
        ))}
      </AdminTable>
      <p className="admin-map-note">Online status requires an authenticated heartbeat within the last 60 seconds. Public IP history is encrypted and retained for security for up to 90 days; approximate location depends on the local GeoIP database.</p>
      <Pagination data={data} page={page} setPage={setPage} />
    </section>
  );
}

function StrangerDirectory({
  data,
  page,
  setPage,
  search,
  setSearch,
  filters,
  openUser,
  advancedFiltersOpen,
  setAdvancedFiltersOpen,
}) {
  const {
    country,
    setCountry,
    city,
    setCity,
    status,
    setStatus,
    minimumConnections,
    setMinimumConnections,
    sort,
    setSort,
    from,
    setFrom,
    to,
    setTo,
  } = filters;
  const activeAdvancedFilterCount = [country, city, minimumConnections, from, to]
    .filter((value) => value !== '').length;

  return (
    <>
      <div className="admin-stranger-filters">
        <div className="admin-stranger-primary-filters">
          <input className="admin-search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search Stranger ID or IP address" aria-label="Search Stranger ID or IP address" />
          <label className="admin-stranger-filter-control">Status<select value={status} onChange={(event) => setStatus(event.target.value)}><option value="">All statuses</option><option value="active">Active</option><option value="inactive">Inactive</option></select></label>
          <label className="admin-stranger-filter-control">Sort<select value={sort} onChange={(event) => setSort(event.target.value)}><option value="latest">Latest activity</option><option value="connections">Most connections</option><option value="firstSeen">First seen</option></select></label>
          <button
            className="admin-filter-toggle"
            type="button"
            aria-expanded={advancedFiltersOpen}
            aria-controls="admin-advanced-stranger-filters"
            onClick={() => setAdvancedFiltersOpen((open) => !open)}
          >
            {advancedFiltersOpen ? 'Hide filters' : 'Advanced filters'}
            {activeAdvancedFilterCount > 0 && <span>{activeAdvancedFilterCount}</span>}
          </button>
        </div>
        {advancedFiltersOpen && (
          <div className="admin-advanced-filters" id="admin-advanced-stranger-filters">
            <label className="admin-stranger-filter-control">Country<input aria-label="Filter by country" value={country} onChange={(event) => setCountry(event.target.value)} placeholder="Any country" /></label>
            <label className="admin-stranger-filter-control">City<input aria-label="Filter by city" value={city} onChange={(event) => setCity(event.target.value)} placeholder="Any city" /></label>
            <label className="admin-stranger-filter-control">Minimum connections<input type="number" min="0" value={minimumConnections} onChange={(event) => setMinimumConnections(event.target.value)} placeholder="Any" /></label>
            <label className="admin-stranger-filter-control">From<input type="date" value={from} onChange={(event) => setFrom(event.target.value)} /></label>
            <label className="admin-stranger-filter-control">To<input type="date" value={to} onChange={(event) => setTo(event.target.value)} /></label>
            {activeAdvancedFilterCount > 0 && (
              <button
                className="admin-filter-reset"
                type="button"
                onClick={() => {
                  setCountry('');
                  setCity('');
                  setMinimumConnections('');
                  setFrom('');
                  setTo('');
                }}
              >
                Clear advanced filters
              </button>
            )}
          </div>
        )}
      </div>
      <AdminTable headers={['Stranger ID', 'Status', 'Connections', 'First seen', 'Last active', 'Online duration', 'IP address', 'Approx. location', 'Browser / device', 'History']}>
        {data.items.map((stranger) => (
          <tr key={stranger.userId}>
            <td>
              <button className="admin-profile-link" type="button" onClick={() => openUser(stranger.userId)}>Anonymous stranger</button>
              <small className="admin-cell-sub">{stranger.userId}</small>
            </td>
            <td><span className={`admin-status ${stranger.connectionStatus === 'active' ? 'online' : ''}`}>{stranger.connectionStatus}</span></td>
            <td><Link className="admin-text-link" to={`/admin/strangers?user=${encodeURIComponent(stranger.userId)}`}>{formatNumber(stranger.totalConnections)} conversations · {formatNumber(stranger.distinctStrangers)} strangers</Link></td>
            <td>{formatDate(stranger.firstSeenAt)}</td>
            <td>{formatDate(stranger.lastSeenAt)}</td>
            <td>{formatDuration(stranger.totalOnlineDurationMs)}</td>
            <td><IpMapLink ipAddress={stranger.ipAddress} /></td>
            <td>{stranger.ipLocation?.city || '—'}{stranger.ipLocation?.region ? `, ${stranger.ipLocation.region}` : ''}{stranger.ipLocation?.country ? `, ${stranger.ipLocation.country}` : ''}</td>
            <td>{stranger.browser || '—'}{stranger.browserVersion ? ` ${stranger.browserVersion}` : ''}<small className="admin-cell-sub">{stranger.operatingSystem || '—'} · {stranger.deviceType || '—'}</small></td>
            <td><Link className="admin-text-link" to={`/admin/strangers?user=${encodeURIComponent(stranger.userId)}`}>View history</Link></td>
          </tr>
        ))}
      </AdminTable>
      <p className="admin-map-note">IP addresses are encrypted at rest and visible only to administrators for security purposes. IP history expires within 90 days; location is approximate and depends on the local GeoIP database.</p>
      <Pagination data={data} page={page} setPage={setPage} />
    </>
  );
}

function ConnectionHistory({ data, page, setPage }) {
  return (
    <>
      <AdminTable headers={['User A · IP', 'User B · IP', 'Connected', 'Duration', 'Type', 'Status']}>
        {data.items.map((connection) => (
          <tr key={connection.connectionId}>
            {[connection?.userA, connection?.userB].map((participant, index) => (
              participant ? (
                <td key={participant.userId || `participant-${index}`}>
                  <Link className="admin-profile-link" to={`/admin/strangers?user=${encodeURIComponent(participant.userId || '')}`}>{participant.name || 'Anonymous guest'}</Link>
                  <small className="admin-cell-sub">{participant.userId || 'Unknown stranger'}</small>
                  <small className="admin-cell-sub"><IpMapLink ipAddress={participant.ipAddress} /></small>
                  <small className="admin-cell-sub">{participant.location?.city || 'Unknown area'}{participant.location?.region ? `, ${participant.location.region}` : ''}{participant.location?.country ? `, ${participant.location.country}` : ''}</small>
                </td>
              ) : <td key={`participant-${index}`}>Unknown participant</td>
            ))}
            <td>{formatDate(connection.connectedAt)}</td>
            <td>{connection.durationMs === null ? '—' : formatDuration(connection.durationMs)}</td>
            <td><span className={`admin-type ${connection.type}`}>{connection.type}</span></td>
            <td>{connection.status}</td>
          </tr>
        ))}
      </AdminTable>
      <p className="admin-map-note">Identifiable connection history is retained for up to 30 days. IP locations are approximate and appear only when a local GeoIP database is configured.</p>
      <Pagination data={data} page={page} setPage={setPage} />
    </>
  );
}

function StrangersSection({
  data,
  page,
  setPage,
  activityUserId,
  search,
  setSearch,
  filters,
  openUser,
  advancedStrangerFiltersOpen,
  setAdvancedStrangerFiltersOpen,
}) {
  return (
    <section className="admin-panel">
      <div className="admin-panel-heading">
        <div>
          <span className="admin-kicker">{activityUserId ? 'BOTH PARTICIPANTS OPTED IN' : 'CONSENTED STRANGER PROFILES'}</span>
          <h2>{activityUserId ? `Connection history · ${activityUserId}` : 'Strangers list'}</h2>
        </div>
        {activityUserId && <Link className="admin-text-link" to="/admin/strangers">Show all connections</Link>}
      </div>
      {activityUserId
        ? <ConnectionHistory data={data} page={page} setPage={setPage} />
        : <StrangerDirectory
          data={data}
          page={page}
          setPage={setPage}
          search={search}
          setSearch={setSearch}
          filters={filters}
          openUser={openUser}
          advancedFiltersOpen={advancedStrangerFiltersOpen}
          setAdvancedFiltersOpen={setAdvancedStrangerFiltersOpen}
        />}
    </section>
  );
}

function ConversationsSection({ data, page, setPage, openConversation }) {
  return (
    <section className="admin-panel">
      <div className="admin-panel-heading"><div><span className="admin-kicker">METADATA ONLY</span><h2>Conversation history</h2></div></div>
      <AdminTable headers={['Conversation', 'Participants', 'Type', 'Started', 'Duration', 'Status', 'Details']}>
        {data.items.map((conversation) => (
          <tr key={conversation._id}>
            <td className="admin-mono">{conversation._id.slice(0, 12)}…</td>
            <td>
              {conversation.participants.map((participant) => participant.name).join(' · ') || 'No consented participant details'}
              <small className="admin-cell-sub">{conversation.participantCount} consented participant record{conversation.participantCount === 1 ? '' : 's'} at start</small>
            </td>
            <td><span className={`admin-type ${conversation.type}`}>{conversation.type}</span></td>
            <td>{formatDate(conversation.startedAt)}</td>
            <td>{formatDuration(conversation.durationMs)}</td>
            <td>{conversation.status}</td>
            <td><button className="admin-text-link" type="button" onClick={() => openConversation(conversation._id)}>Details</button></td>
          </tr>
        ))}
      </AdminTable>
      <Pagination data={data} page={page} setPage={setPage} />
    </section>
  );
}

function ActivitySection({ data, activityUserId, page, setPage }) {
  return (
    <section className="admin-panel">
      <div className="admin-panel-heading"><div><span className="admin-kicker">CHRONOLOGICAL RECORD</span><h2>{activityUserId ? `Activity · ${activityUserId}` : 'User activity timeline'}</h2></div></div>
      {activityUserId ? (
        <>
          <AdminTable headers={['Timestamp', 'Event', 'Session ID', 'Conversation', 'Metadata']}>
            {data.items.map((event) => (
              <tr key={event.eventId}>
                <td>{formatDate(event.timestamp)}</td>
                <td><span className="admin-type">{event.eventType}</span></td>
                <td className="admin-mono">{event.sessionId || '—'}</td>
                <td className="admin-mono">{event.conversationId || '—'}</td>
                <td>{event.metadata?.durationMs ? formatDuration(event.metadata.durationMs) : event.metadata?.reason || event.metadata?.type || '—'}</td>
              </tr>
            ))}
          </AdminTable>
          <Pagination data={data} page={page} setPage={setPage} />
        </>
      ) : <p className="admin-empty">Select a user from the Users page to view their activity timeline.</p>}
    </section>
  );
}

function LocationsSection({ data, mapIp, page, setPage }) {
  return (
    <section className="admin-panel admin-map-panel">
      <div className="admin-panel-heading">
        <div><span className="admin-kicker">IP-BASED APPROXIMATE</span><h2>{mapIp ? `IP location · ${mapIp}` : 'Location distribution'}</h2></div>
        <div className="admin-map-legend"><span><i className="ip-legend" /> Approximate IP location</span></div>
      </div>
      <MapContainer className="admin-map" center={[20, 0]} zoom={2} scrollWheelZoom>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {data.items.map((item) => {
          if (!item || typeof item !== 'object') return null;
          const [longitude, latitude] = item.coordinates?.coordinates || [item.longitude, item.latitude];
          if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return null;
          const position = [latitude, longitude];
          return (
            <Circle key={`${item.userId || 'unknown'}-${item.source || 'location'}-${position.join(',')}`} center={position} radius={Math.max(5_000, (item.accuracyRadiusKm || 25) * 1000)} pathOptions={{ color: '#318c70', fillColor: '#61c9a5', fillOpacity: .18 }}>
              <Popup><LocationDetails item={item} /></Popup>
            </Circle>
          );
        })}
      </MapContainer>
      {!data.items.length && <p className="admin-empty">No IP-based location records are available.</p>}
      <p className="admin-map-note">IP locations are approximate areas, not exact user positions. Browser location is never requested. Showing {data.items.length} of {formatNumber(data.total)} locations.</p>
      <Pagination data={data} page={page} setPage={setPage} />
    </section>
  );
}

function AnalyticsSection({ data }) {
  return (
    <div className="admin-dashboard-grid">
      <ActivityChart items={data.activity} label="Daily active users" />
      <ActivityChart items={data.conversations} label="Daily conversations" />
      <section className="admin-panel admin-analytics-list">
        <span className="admin-kicker">DURATION BY DAY</span><h2>Call duration analytics</h2>
        <AdminTable headers={['Date', 'Type', 'Conversations', 'Total duration', 'Average duration']}>
          {data.conversations.map((item) => (
            <tr key={`${item.date}-${item.type}`}><td>{item.date}</td><td>{item.type}</td><td>{formatNumber(item.count)}</td><td>{formatDuration(item.durationMs)}</td><td>{formatDuration(item.averageDurationMs)}</td></tr>
          ))}
        </AdminTable>
      </section>
    </div>
  );
}

function SettingsSection({ data }) {
  return (
    <section className="admin-panel admin-settings-panel">
      <span className="admin-kicker">DATA & ACCESS POLICY</span><h2>Privacy and retention settings</h2>
      <div className="admin-settings-grid">
        <div><span>Activity tracking</span><strong>{data.trackingEnabled ? 'Available · user opt-in required' : 'Not configured'}</strong></div>
        <div><span>Admin authentication</span><strong>{data.adminAuthEnabled ? 'Username/password protected' : 'Disabled'}</strong></div>
        <div><span>Identifiable activity retention</span><strong>{data.identifiableRetentionDays} days</strong></div>
        <div><span>Conversation metadata retention</span><strong>{data.conversationRetentionDays} days</strong></div>
        <div><span>Local IP geolocation</span><strong>{data.geoIpEnabled ? 'Configured · approximate' : 'Not configured'}</strong></div>
        <div><span>Message contents stored</span><strong>{data.messageContentStored ? 'Yes' : 'No'}</strong></div>
        <div><span>Audio/video stored</span><strong>{data.audioVideoStored ? 'Yes' : 'No'}</strong></div>
      </div>
      <div className="admin-privacy-callout">Identifiable records expire automatically. IP-based locations are approximate. Tracking is optional and can be revoked without losing chat access.</div>
    </section>
  );
}

export default function AdminSections(props) {
  const { section, data, activityUserId, page, setPage } = props;
  switch (section) {
    case '/admin':
      return <DashboardSection data={data} liveStats={props.liveStats} liveStatus={props.liveStatus} />;
    case '/admin/users':
      return <UsersSection {...props} />;
    case '/admin/active-users':
      return <ActiveUsersSection data={data} page={page} setPage={setPage} openUser={props.openUser} />;
    case '/admin/strangers':
      return <StrangersSection {...props} />;
    case '/admin/conversations':
      return <ConversationsSection data={data} page={page} setPage={setPage} openConversation={props.openConversation} />;
    case '/admin/activity':
      return <ActivitySection data={data} activityUserId={activityUserId} page={page} setPage={setPage} />;
    case '/admin/locations':
      return <LocationsSection data={data} mapIp={props.mapIp} page={page} setPage={setPage} />;
    case '/admin/analytics':
      return <AnalyticsSection data={data} />;
    case '/admin/settings':
      return <SettingsSection data={data} />;
    default:
      return null;
  }
}
