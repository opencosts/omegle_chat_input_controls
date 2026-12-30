import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Circle, MapContainer, Popup, TileLayer } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import '../../assets/css/admin.css';
import adminApi from '../../services/adminApi.js';

const navigation = [
  { path: '/admin', label: 'Overview', glyph: '◫' },
  { path: '/admin/users', label: 'Users', glyph: '◎' },
  { path: '/admin/strangers', label: 'Stranger connections', glyph: '↔' },
  { path: '/admin/conversations', label: 'Conversations', glyph: '▤' },
  { path: '/admin/activity', label: 'Activity timeline', glyph: '↗' },
  { path: '/admin/locations', label: 'Location map', glyph: '⌖' },
  { path: '/admin/analytics', label: 'Analytics', glyph: '▥' },
  { path: '/admin/settings', label: 'Settings', glyph: '⚙' },
];

function formatNumber(value) {
  return new Intl.NumberFormat().format(value || 0);
}

function formatDuration(milliseconds) {
  const seconds = Math.max(0, Math.floor((milliseconds || 0) / 1000));
  if (seconds < 60) return `${seconds}s`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ${seconds % 60}s`;
  return `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
}

function formatDate(value) {
  return value ? new Date(value).toLocaleString() : '—';
}

function getDateRange(preset, customFrom, customTo) {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  let from = today;
  let to = now;
  if (preset === 'yesterday') {
    from = new Date(today.getTime() - 24 * 60 * 60 * 1000);
    to = today;
  } else if (preset === 'last7') {
    from = new Date(today.getTime() - 6 * 24 * 60 * 60 * 1000);
  } else if (preset === 'last30') {
    from = new Date(today.getTime() - 29 * 24 * 60 * 60 * 1000);
  } else if (preset === 'custom' && customFrom && customTo) {
    from = new Date(`${customFrom}T00:00:00`);
    to = new Date(`${customTo}T23:59:59.999`);
  } else if (preset === 'custom') {
    return {};
  }
  return { from: from.toISOString(), to: to.toISOString() };
}

function toQuery(values) {
  const params = new URLSearchParams();
  Object.entries(values).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') params.set(key, value);
  });
  return params.toString();
}

function requireArrayFields(value, fields) {
  const missingFields = fields.filter((field) => !Array.isArray(value?.[field]));
  if (missingFields.length) {
    throw new Error(`Admin API response is missing expected array field(s): ${missingFields.join(', ')}.`);
  }
}

function DateFilter({ preset, setPreset, customFrom, setCustomFrom, customTo, setCustomTo }) {
  return (
    <div className="admin-date-filter">
      <label>
        Date range
        <select value={preset} onChange={(event) => setPreset(event.target.value)}>
          <option value="today">Today</option>
          <option value="yesterday">Yesterday</option>
          <option value="last7">Last 7 days</option>
          <option value="last30">Last 30 days</option>
          <option value="custom">Custom range</option>
        </select>
      </label>
      {preset === 'custom' && (
        <>
          <label>From<input type="date" value={customFrom} onChange={(event) => setCustomFrom(event.target.value)} /></label>
          <label>To<input type="date" value={customTo} onChange={(event) => setCustomTo(event.target.value)} /></label>
        </>
      )}
    </div>
  );
}

function MetricCard({ label, value, detail, icon }) {
  return (
    <article className="admin-metric-card">
      <div className="admin-metric-top"><span>{label}</span><i aria-hidden="true">{icon}</i></div>
      <strong>{value}</strong>
      {detail && <small>{detail}</small>}
    </article>
  );
}

function ActivityChart({ items = [], label = 'Daily active users' }) {
  const max = Math.max(1, ...items.map((item) => item.users || item.count || 0));
  const bars = items.slice(-30);
  return (
    <section className="admin-panel">
      <div className="admin-panel-heading">
        <div><span className="admin-kicker">ACTIVITY</span><h2>{label}</h2></div>
      </div>
      {bars.length ? (
        <div className="admin-chart" role="img" aria-label={label}>
          {bars.map((item) => {
            const count = item.users || item.count || 0;
            return (
              <div className="admin-chart-column" key={`${item.date}-${item.type || ''}`} title={`${item.date}: ${count}`}>
                <div className="admin-chart-bar" style={{ height: `${Math.max(4, (count / max) * 100)}%` }} />
                <span>{item.date.slice(5)}</span>
              </div>
            );
          })}
        </div>
      ) : <p className="admin-empty">No activity recorded for this range.</p>}
    </section>
  );
}

function Pagination({ data, page, setPage }) {
  if (!data || data.pages < 2) return null;
  return (
    <div className="admin-pagination">
      <span>Page {page} of {data.pages} · {formatNumber(data.total)} records</span>
      <div>
        <button type="button" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
        <button type="button" disabled={page >= data.pages} onClick={() => setPage(page + 1)}>Next</button>
      </div>
    </div>
  );
}

function IpMapLink({ ipAddress, userId }) {
  if (!ipAddress || !userId) return <span>Unavailable</span>;
  return (
    <Link
      className="admin-text-link"
      to={`/admin/locations?user=${encodeURIComponent(userId)}&source=ip-approximate`}
    >
      {ipAddress}
    </Link>
  );
}

function LocationDetails({ item }) {
  const [longitude, latitude] = item.coordinates?.coordinates || [item.longitude, item.latitude];
  return (
    <>
      <strong>{item.userName}</strong>
      <p>User ID: {item.userId}</p>
      <p>IP: <IpMapLink ipAddress={item.ipAddress} userId={item.userId} /></p>
      <p>{item.city || 'Unknown city'}{item.region ? `, ${item.region}` : ''}{item.country ? `, ${item.country}` : ''}</p>
      <p>Approximate IP-based location</p>
      <p>
        {latitude?.toFixed?.(4)}, {longitude?.toFixed?.(4)}
        {item.source === 'ip-approximate' && item.accuracyRadiusKm ? ` · approximate area ±${item.accuracyRadiusKm} km` : ''}
      </p>
      <p>Last seen: {formatDate(item.lastSeenAt)}</p>
      <p>Conversations: {formatNumber(item.totalConversations)} · {formatDuration(item.totalConversationDurationMs)}</p>
    </>
  );
}

function AdminTable({ headers, children, empty = 'No records found.' }) {
  const hasRows = Array.isArray(children) ? children.length > 0 : Boolean(children);
  return (
    <div className="admin-table-wrap">
      <table className="admin-table">
        <thead><tr>{headers.map((header) => <th key={header}>{header}</th>)}</tr></thead>
        <tbody>{hasRows ? children : <tr><td className="admin-empty-cell" colSpan={headers.length}>{empty}</td></tr>}</tbody>
      </table>
    </div>
  );
}

export default function AdminConsole() {
  useEffect(() => {
    document.documentElement.classList.add('admin-document');
    const previousTitle = document.title;
    document.title = 'Admin Console | OmegleFriends.com';
    return () => {
      document.documentElement.classList.remove('admin-document');
      document.title = previousTitle;
    };
  }, []);

  const location = useLocation();
  const navigate = useNavigate();
  const section = location.pathname;
  const activityUserId = useMemo(
    () => new URLSearchParams(location.search).get('user') || '',
    [location.search],
  );
  const mapUserId = useMemo(
    () => new URLSearchParams(location.search).get('user') || '',
    [location.search],
  );
  const mapSource = useMemo(
    () => new URLSearchParams(location.search).get('source') || '',
    [location.search],
  );
  const [auth, setAuth] = useState(null);
  const [authError, setAuthError] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loginBusy, setLoginBusy] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [data, setData] = useState(null);
  const [dataSection, setDataSection] = useState('');
  const [detail, setDetail] = useState(null);
  const [userDetail, setUserDetail] = useState(null);
  const [preset, setPreset] = useState('last7');
  const [customFrom, setCustomFrom] = useState('');
  const [customTo, setCustomTo] = useState('');
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const dateRange = useMemo(
    () => getDateRange(preset, customFrom, customTo),
    [preset, customFrom, customTo],
  );
  const currentData = dataSection === section ? data : null;

  useEffect(() => {
    setPage(1);
  }, [section, location.search]);

  useEffect(() => {
    let disposed = false;
    adminApi.get('/v1/admin/auth/status')
      .then((response) => {
        if (!disposed) setAuth(response.data.data);
      })
      .catch((statusError) => {
        if (!disposed) setAuthError(statusError.response?.data?.message || 'Admin access status could not be checked.');
      });
    return () => { disposed = true; };
  }, []);

  async function login(event) {
    event.preventDefault();
    setLoginBusy(true);
    setLoginError('');
    try {
      const response = await adminApi.post('/v1/admin/auth/login', { username, password });
      setAuth({ configured: true, authenticated: true, admin: response.data.data });
      setPassword('');
    } catch (loginRequestError) {
      setLoginError(loginRequestError.response?.data?.message || 'Sign-in failed.');
    } finally {
      setLoginBusy(false);
    }
  }

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 250);
    return () => window.clearTimeout(timeout);
  }, [search]);

  useEffect(() => {
    if (!auth?.authenticated) return undefined;
    let disposed = false;
    setLoading(true);
    setError('');
    setData(null);
    setDataSection('');
    setDetail(null);
    setUserDetail(null);

    async function loadSection() {
      try {
        let response;
        if (section === '/admin') {
          response = await adminApi.get(`/v1/admin/dashboard?${toQuery(dateRange)}`);
        } else if (section === '/admin/users') {
          response = await adminApi.get(`/v1/admin/users?${toQuery({
            ...dateRange,
            search: debouncedSearch,
            page,
            limit: 20,
          })}`);
        } else if (section === '/admin/conversations') {
          response = await adminApi.get(`/v1/admin/conversations?${toQuery({ ...dateRange, page, limit: 20 })}`);
        } else if (section === '/admin/strangers') {
          response = await adminApi.get(`/v1/admin/strangers?${toQuery({
            userId: new URLSearchParams(location.search).get('user') || '',
            page,
            limit: 30,
          })}`);
        } else if (section === '/admin/activity') {
          if (!activityUserId) return;
          response = await adminApi.get(`/v1/admin/users/${encodeURIComponent(activityUserId)}/activity?${toQuery({ page, limit: 50 })}`);
        } else if (section === '/admin/locations') {
          response = await adminApi.get(`/v1/admin/locations?${toQuery({
            page,
            limit: 300,
            userId: mapUserId,
            source: mapSource,
          })}`);
        } else if (section === '/admin/analytics') {
          response = await adminApi.get(`/v1/admin/analytics?${toQuery(dateRange)}`);
        } else if (section === '/admin/settings') {
          response = await adminApi.get('/v1/admin/settings');
        } else {
          navigate('/admin', { replace: true });
          return;
        }
        if (!response || disposed) return;
        const sectionData = response.data.data;
        const arrayFieldsBySection = {
          '/admin': ['dailyActiveUsers', 'typeDistribution', 'locationDistribution'],
          '/admin/users': ['items'],
          '/admin/strangers': ['items'],
          '/admin/conversations': ['items'],
          '/admin/activity': ['items'],
          '/admin/locations': ['items'],
          '/admin/analytics': ['activity', 'conversations'],
        };
        requireArrayFields(sectionData, arrayFieldsBySection[section] || []);
        if (section === '/admin/conversations'
          && sectionData.items.some((conversation) => !Array.isArray(conversation.participants))) {
          throw new Error('Admin API response is missing conversation participant lists. Restart the backend and reload.');
        }
        setData(sectionData);
        setDataSection(section);
      } catch (loadError) {
        if (!disposed) setError(loadError.response?.data?.message || loadError.message || 'Admin data could not be loaded.');
      } finally {
        if (!disposed) setLoading(false);
      }
    }

    loadSection();
    return () => { disposed = true; };
  }, [auth?.authenticated, section, dateRange, page, debouncedSearch, activityUserId, mapUserId, mapSource, location.search, navigate]);

  async function openConversation(id) {
    setError('');
    try {
      const response = await adminApi.get(`/v1/admin/conversations/${encodeURIComponent(id)}`);
      const conversation = response.data.data;
      requireArrayFields(conversation, ['participants', 'events']);
      setDetail(conversation);
    } catch (detailError) {
      setError(detailError.response?.data?.message || detailError.message || 'Conversation details could not be loaded.');
    }
  }

  async function openUser(id) {
    setError('');
    try {
      const response = await adminApi.get(`/v1/admin/users/${encodeURIComponent(id)}`);
      const user = response.data.data;
      requireArrayFields(user, ['sessions']);
      setUserDetail(user);
    } catch (userError) {
      setError(userError.response?.data?.message || userError.message || 'User details could not be loaded.');
    }
  }

  async function logout() {
    try {
      await adminApi.post('/v1/admin/auth/logout');
      setAuth((current) => ({ ...current, authenticated: false, admin: null }));
    } catch (logoutError) {
      setError(logoutError.response?.data?.message || 'Sign out failed.');
    }
  }

  if (authError) return <main className="admin-gate"><div className="admin-gate-card"><h1>Admin access unavailable</h1><p>{authError}</p></div></main>;
  if (!auth) return <main className="admin-gate"><div className="admin-gate-card"><span className="admin-loader" /><p>Checking administrator access…</p></div></main>;
  if (!auth.configured || !auth.authenticated) {
    return (
      <main className="admin-gate">
        <div className="admin-gate-card">
          <div className="admin-brand-mark">S</div>
          <span className="admin-kicker">SECURE ADMIN AREA</span>
          <h1>{auth.configured ? 'Administrator sign-in' : 'Admin access is not configured'}</h1>
          <p>
            {auth.configured
              ? 'Sign in with the administrator username and password.'
              : 'Configure a database connection to enable administrator sign-in.'}
          </p>
          {auth.configured && (
            <form className="admin-login-form" onSubmit={login}>
              <label>Username<input autoComplete="username" required value={username} onChange={(event) => setUsername(event.target.value)} /></label>
              <label>Password<input autoComplete="current-password" required type="password" value={password} onChange={(event) => setPassword(event.target.value)} /></label>
              {loginError && <p className="admin-error" role="alert">{loginError}</p>}
              <button className="admin-primary-button" type="submit" disabled={loginBusy}>{loginBusy ? 'Signing in…' : 'Sign in'}</button>
            </form>
          )}
          <Link to="/">Return to chat</Link>
        </div>
      </main>
    );
  }

  const title = navigation.find((item) => item.path === section)?.label || 'Overview';

  return (
    <div className="admin-app">
      <aside className="admin-sidebar">
        <Link className="admin-brand" to="/admin"><span className="admin-brand-mark">S</span><span>Stranger<span className="admin-brand-dot">.</span><small>ADMIN CONSOLE</small></span></Link>
        <div className="admin-nav-label">WORKSPACE</div>
        <nav aria-label="Admin navigation">
          {navigation.map((item) => (
            <Link key={item.path} to={item.path} className={section === item.path ? 'active' : ''}>
              <span aria-hidden="true">{item.glyph}</span>{item.label}
            </Link>
          ))}
        </nav>
        <div className="admin-sidebar-bottom">
          <span className="admin-secure-dot" /> Protected admin session
          <Link to="/">← Back to chat</Link>
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <div><span>ADMINISTRATION</span><strong>{title}</strong></div>
          <div className="admin-account">
            <span className="admin-avatar">{(auth.admin?.username || 'A').slice(0, 1).toUpperCase()}</span>
            <div><strong>{auth.admin?.username || 'Administrator'}</strong><small>Authorized account</small></div>
            <button type="button" onClick={logout}>Sign out</button>
          </div>
        </header>

        <main className="admin-content">
          <div className="admin-page-heading">
            <div><span className="admin-kicker">PRIVACY-FIRST OPERATIONS</span><h1>{title}</h1><p>Monitor consented usage and conversation metadata. Private message and media contents are never stored.</p></div>
            {['/admin', '/admin/users', '/admin/conversations', '/admin/analytics'].includes(section) && (
              <DateFilter
                preset={preset}
                setPreset={(value) => { setPreset(value); setPage(1); }}
                customFrom={customFrom}
                setCustomFrom={setCustomFrom}
                customTo={customTo}
                setCustomTo={setCustomTo}
              />
            )}
          </div>

          {error && <div className="admin-error" role="alert">{error}</div>}
          {loading && <div className="admin-loading"><span className="admin-loader" />Loading records…</div>}
          {!loading && section === '/admin' && currentData && (
            <>
              <div className="admin-metrics-grid">
                <MetricCard label="Tracked users" value={formatNumber(data.totalUsers)} detail="Consent-based records" icon="◎" />
                <MetricCard label="Active in range" value={formatNumber(data.activeUsers)} detail={`${formatNumber(data.currentlyOnlineUsers)} online now`} icon="↗" />
                <MetricCard label="Video calls" value={formatNumber(data.totalVideoCalls)} detail={`${formatNumber(data.totalCompletedCalls)} completed`} icon="▣" />
                <MetricCard label="Text conversations" value={formatNumber(data.totalTextConversations)} detail="Metadata only" icon="▤" />
                <MetricCard label="Stranger connections" value={formatNumber(data.totalStrangerConnections)} detail="Both users opted in" icon="↔" />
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
          )}

          {!loading && section === '/admin/users' && currentData && (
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
                    <td>{user.ipAddress
                      ? <Link className="admin-text-link" to={`/admin/locations?user=${encodeURIComponent(user.userId)}&source=ip-approximate`}>{user.ipAddress}</Link>
                      : '—'}</td>
                    <td>{user.ipLocation?.city || '—'}{user.ipLocation?.country ? `, ${user.ipLocation.country}` : ''}</td>
                    <td>{formatDate(user.firstSeenAt)}</td>
                    <td>{formatDate(user.lastSeenAt)}</td>
                    <td>{formatNumber(user.totalSessions)}</td>
                    <td>{formatNumber(user.totalConversations)}</td>
                    <td><Link className="admin-text-link" to={`/admin/strangers?user=${encodeURIComponent(user.userId)}`}>{formatNumber(user.distinctStrangers)}</Link></td>
                    <td><span className={`admin-status ${user.activeConnections > 0 ? 'online' : ''}`}>{user.activeConnections > 0 ? 'Online' : 'Offline'}</span></td>
                    <td><Link className="admin-text-link" to={`/admin/activity?user=${encodeURIComponent(user.userId)}`}>View</Link></td>
                  </tr>
                ))}
              </AdminTable>
              <Pagination data={data} page={page} setPage={setPage} />
            </section>
          )}

          {!loading && section === '/admin/strangers' && currentData && (
            <section className="admin-panel">
              <div className="admin-panel-heading">
                <div>
                  <span className="admin-kicker">BOTH PARTICIPANTS OPTED IN</span>
                  <h2>{activityUserId ? `Connection history · ${activityUserId}` : 'Stranger connection history'}</h2>
                </div>
                {activityUserId && <Link className="admin-text-link" to="/admin/strangers">Show all connections</Link>}
              </div>
              <AdminTable headers={['User A · IP', 'User B · IP', 'Connected', 'Duration', 'Type', 'Status']}>
                {data.items.map((connection) => (
                  <tr key={connection.connectionId}>
                    {[connection.userA, connection.userB].map((participant) => (
                      <td key={participant.userId}>
                        <Link className="admin-profile-link" to={`/admin/strangers?user=${encodeURIComponent(participant.userId)}`}>{participant.name}</Link>
                        <small className="admin-cell-sub">{participant.userId}</small>
                        <small className="admin-cell-sub"><IpMapLink ipAddress={participant.ipAddress} userId={participant.userId} /></small>
                        <small className="admin-cell-sub">{participant.location?.city || 'Unknown area'}{participant.location?.country ? `, ${participant.location.country}` : ''}</small>
                      </td>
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
            </section>
          )}

          {!loading && section === '/admin/conversations' && currentData && (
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
          )}

          {!loading && section === '/admin/activity' && currentData && (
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
          )}

          {!loading && section === '/admin/locations' && currentData && (
            <section className="admin-panel admin-map-panel">
              <div className="admin-panel-heading">
                <div><span className="admin-kicker">IP-BASED APPROXIMATE</span><h2>Location distribution</h2></div>
                <div className="admin-map-legend"><span><i className="ip-legend" /> Approximate IP location</span></div>
              </div>
              <MapContainer className="admin-map" center={[20, 0]} zoom={2} scrollWheelZoom>
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                {data.items.map((item) => {
                  const [longitude, latitude] = item.coordinates?.coordinates || [item.longitude, item.latitude];
                  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return null;
                  const position = [latitude, longitude];
                  return (
                    <Circle key={`${item.userId}-${item.source}`} center={position} radius={Math.max(5_000, (item.accuracyRadiusKm || 25) * 1000)} pathOptions={{ color: '#318c70', fillColor: '#61c9a5', fillOpacity: .18 }}>
                      <Popup><LocationDetails item={item} /></Popup>
                    </Circle>
                  );
                })}
              </MapContainer>
              {!data.items.length && <p className="admin-empty">No IP-based location records are available.</p>}
              <p className="admin-map-note">IP locations are approximate areas, not exact user positions. Browser location is never requested. Showing {data.items.length} of {formatNumber(data.total)} locations.</p>
              <Pagination data={data} page={page} setPage={setPage} />
            </section>
          )}

          {!loading && section === '/admin/analytics' && currentData && (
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
          )}

          {!loading && section === '/admin/settings' && currentData && (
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
          )}
        </main>
      </div>

      {detail && (
        <div className="admin-detail-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setDetail(null); }}>
          <section className="admin-detail-panel" role="dialog" aria-modal="true" aria-labelledby="conversation-detail-title">
            <button className="admin-detail-close" type="button" onClick={() => setDetail(null)} aria-label="Close conversation details">×</button>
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
                <span>IP: <IpMapLink ipAddress={participant.ipAddress} userId={participant.userId} /></span>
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
      )}
      {userDetail && (
        <div className="admin-detail-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setUserDetail(null); }}>
          <section className="admin-detail-panel" role="dialog" aria-modal="true" aria-labelledby="user-detail-title">
            <button className="admin-detail-close" type="button" onClick={() => setUserDetail(null)} aria-label="Close user details">×</button>
            <span className="admin-kicker">CONSENTED GUEST PROFILE</span>
            <h2 id="user-detail-title">{userDetail.displayName || 'Anonymous guest'}</h2>
            <p className="admin-mono">{userDetail.userId}</p>
            <div className="admin-detail-grid">
              <div><span>IP address (encrypted at rest)</span><strong><IpMapLink ipAddress={userDetail.ipAddress} userId={userDetail.userId} /></strong></div>
              <div><span>Different strangers</span><strong><Link className="admin-text-link" to={`/admin/strangers?user=${encodeURIComponent(userDetail.userId)}`} onClick={() => setUserDetail(null)}>{formatNumber(userDetail.distinctStrangers)}</Link></strong></div>
              <div><span>Approximate IP location</span><strong>{userDetail.ipLocation?.city || 'Unknown'}{userDetail.ipLocation?.country ? `, ${userDetail.ipLocation.country}` : ''}</strong></div>
              <div><span>Browser / OS</span><strong>{userDetail.browser || '—'} · {userDetail.operatingSystem || '—'}</strong></div>
              <div><span>Device</span><strong>{userDetail.deviceType || '—'}</strong></div>
              <div><span>First / last seen</span><strong>{formatDate(userDetail.firstSeenAt)}<br />{formatDate(userDetail.lastSeenAt)}</strong></div>
              <div><span>Total sessions</span><strong>{formatNumber(userDetail.totalSessions)}</strong></div>
              <div><span>Video calls / text chats</span><strong>{formatNumber(userDetail.totalVideoCalls)} / {formatNumber(userDetail.totalTextChats)}</strong></div>
              <div><span>Conversation duration</span><strong>{formatDuration(userDetail.totalConversationDurationMs)}</strong></div>
              <div><span>Online status</span><strong>{userDetail.activeConnections > 0 ? 'Online' : 'Offline'}</strong></div>
            </div>
            <h3>Recent sessions</h3>
            {userDetail.sessions.map((session) => (
              <div className="admin-participant-card" key={session.sessionId}>
                <strong>{formatDate(session.connectedAt)} · {session.disconnectReason || (session.disconnectedAt ? 'Disconnected' : 'Active')}</strong>
                <span>Session: {session.sessionId}</span>
                <span>IP: <IpMapLink ipAddress={session.ipAddress} userId={userDetail.userId} /> · {session.browser || 'Unknown browser'} · {session.deviceType || 'Unknown device'}</span>
                {session.disconnectedAt && <span>Ended: {formatDate(session.disconnectedAt)}</span>}
              </div>
            ))}
            <Link className="admin-profile-timeline" to={`/admin/activity?user=${encodeURIComponent(userDetail.userId)}`} onClick={() => setUserDetail(null)}>View complete activity timeline →</Link>
            <p className="admin-privacy-callout">IP-derived location is approximate. No chat message contents, audio, or video are stored.</p>
          </section>
        </div>
      )}
    </div>
  );
}
