import { Link } from 'react-router-dom';
import {
  formatDate,
  formatDuration,
  formatNumber,
} from '../adminUtils.js';

export function DateFilter({ preset, setPreset, customFrom, setCustomFrom, customTo, setCustomTo }) {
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

export function MetricCard({ label, value, detail, icon, to }) {
  const contents = (
    <>
      <div className="admin-metric-top"><span>{label}</span><i aria-hidden="true">{icon}</i></div>
      <strong>{value}</strong>
      {detail && <small>{detail}</small>}
    </>
  );
  const className = `admin-metric-card${to ? ' admin-metric-card-link' : ''}`;
  return to
    ? <Link className={className} to={to}>{contents}</Link>
    : <article className={className}>{contents}</article>;
}

export function ActivityChart({ items = [], label = 'Daily active users' }) {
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

export function Pagination({ data, page, setPage }) {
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

export function IpMapLink({ ipAddress }) {
  if (!ipAddress) return <span>Unavailable</span>;
  return (
    <Link
      className="admin-text-link"
      to="/admin/locations"
      state={{ adminMapIp: ipAddress, adminMapSource: 'ip-approximate' }}
    >
      {ipAddress}
    </Link>
  );
}

export function LocationDetails({ item }) {
  if (!item || typeof item !== 'object') return null;
  return (
    <>
      <strong>{item.userName}</strong>
      <p>User ID: {item.userId || 'Unavailable'}</p>
      <p>IP: <IpMapLink ipAddress={item.ipAddress} /></p>
      <p>{item.city || 'Unknown city'}{item.region ? `, ${item.region}` : ''}{item.country ? `, ${item.country}` : ''}</p>
      <p>ISP: {item.isp || 'Unavailable'} · IPv{item.ipVersion || '—'}</p>
      {Number.isFinite(item.ipConnectionCount) && <p>Connections from IP: {formatNumber(item.ipConnectionCount)}</p>}
      <p>Time zone: {item.timeZone || 'Unavailable'}</p>
      <p>Approximate IP-based location{item.accuracyRadiusKm ? ` · area ±${item.accuracyRadiusKm} km` : ''}</p>
      <p>Last seen: {formatDate(item.lastSeenAt)}</p>
      <p>Conversations: {formatNumber(item.totalConversations)} · {formatDuration(item.totalConversationDurationMs)}</p>
    </>
  );
}

export function AdminTable({ headers, children, empty = 'No records found.' }) {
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
