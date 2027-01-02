export const navigation = [
  { path: '/admin', label: 'Overview', glyph: '◫' },
  { path: '/admin/active-users', label: 'Active users', glyph: '◉' },
  { path: '/admin/users', label: 'Users', glyph: '◎' },
  { path: '/admin/strangers', label: 'Strangers list', glyph: '↔' },
  { path: '/admin/conversations', label: 'Conversations', glyph: '▤' },
  { path: '/admin/activity', label: 'Activity timeline', glyph: '↗' },
  { path: '/admin/locations', label: 'Location map', glyph: '⌖' },
  { path: '/admin/analytics', label: 'Analytics', glyph: '▥' },
  { path: '/admin/settings', label: 'Settings', glyph: '⚙' },
];

export function formatNumber(value) {
  return new Intl.NumberFormat().format(value || 0);
}

export function formatDuration(milliseconds) {
  const seconds = Math.max(0, Math.floor((milliseconds || 0) / 1000));
  if (seconds < 60) return `${seconds}s`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ${seconds % 60}s`;
  return `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
}

export function formatDate(value) {
  return value ? new Date(value).toLocaleString() : '—';
}

export function getDateRange(preset, customFrom, customTo) {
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

export function toQuery(values) {
  const params = new URLSearchParams();
  Object.entries(values).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') params.set(key, value);
  });
  return params.toString();
}

export function requireArrayFields(value, fields) {
  const missingFields = fields.filter((field) => !Array.isArray(value?.[field]));
  if (missingFields.length) {
    throw new Error(`Admin API response is missing expected array field(s): ${missingFields.join(', ')}.`);
  }
}

export function validateLiveStats(stats) {
  const requiredFields = [
    'currentlyActiveUsers',
    'totalOnlineStrangers',
    'totalConnectionsToday',
    'totalConnections',
    'activeVideoChats',
    'totalUniqueVisitors',
    'newVisitorsToday',
    'returningVisitors',
  ];
  if (!requiredFields.every((field) => Number.isFinite(stats?.[field]))) {
    throw new Error('The live dashboard response is missing one or more statistics.');
  }
  return stats;
}
