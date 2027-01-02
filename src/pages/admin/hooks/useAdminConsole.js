import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { io } from 'socket.io-client';
import adminApi from '../../../services/adminApi.js';
import { getSocketUrl } from '../../../services/socketUrl.js';
import {
  getDateRange,
  requireArrayFields,
  toQuery,
  validateLiveStats,
} from '../adminUtils.js';

export default function useAdminConsole() {
  const location = useLocation();
  const navigate = useNavigate();
  const section = location.pathname;
  const locationQuery = useMemo(() => new URLSearchParams(location.search), [location.search]);
  const activityUserId = locationQuery.get('user') || '';
  const mapUserId = activityUserId;
  const mapSource = location.state?.adminMapSource || locationQuery.get('source') || '';
  const mapIp = typeof location.state?.adminMapIp === 'string' ? location.state.adminMapIp : '';
  const legacyMapIp = section === '/admin/locations' ? locationQuery.get('ip') || '' : '';

  const [auth, setAuth] = useState(null);
  const [authError, setAuthError] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loginBusy, setLoginBusy] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [data, setData] = useState(null);
  const [liveStats, setLiveStats] = useState(null);
  const [liveStatus, setLiveStatus] = useState('Connecting');
  const [dataSection, setDataSection] = useState('');
  const [detail, setDetail] = useState(null);
  const [userDetail, setUserDetail] = useState(null);
  const [preset, setPreset] = useState('last7');
  const [customFrom, setCustomFrom] = useState('');
  const [customTo, setCustomTo] = useState('');
  const [page, setPage] = useState(1);
  const pageRef = useRef(page);
  pageRef.current = page;
  const [advancedStrangerFiltersOpen, setAdvancedStrangerFiltersOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [strangerCountry, setStrangerCountry] = useState('');
  const [strangerCity, setStrangerCity] = useState('');
  const [strangerStatus, setStrangerStatus] = useState('');
  const [minimumConnections, setMinimumConnections] = useState('');
  const [strangerSort, setStrangerSort] = useState('latest');
  const [strangerFrom, setStrangerFrom] = useState('');
  const [strangerTo, setStrangerTo] = useState('');
  const dateRange = useMemo(
    () => getDateRange(preset, customFrom, customTo),
    [preset, customFrom, customTo],
  );
  const currentData = dataSection === section ? data : null;

  useEffect(() => {
    if (!auth?.authenticated || !['/admin', '/admin/active-users'].includes(section)) return undefined;
    let disposed = false;
    let socketOrigin;
    try {
      socketOrigin = getSocketUrl(
        import.meta.env.VITE_DIRECT_API === 'true',
        import.meta.env.VITE_SOCKET_URL,
        window.location.origin,
      );
    } catch (socketUrlError) {
      setLiveStatus('Unavailable');
      setError(socketUrlError.message);
      return undefined;
    }

    const socket = io(`${socketOrigin}/admin`, {
      auth(callback) {
        adminApi.get('/v1/admin/dashboard/socket-token')
          .then((response) => callback({ token: response.data.data.token }))
          .catch((socketError) => {
            if (!disposed) {
              setLiveStatus('Unavailable');
              setError(socketError.response?.data?.message || 'Live dashboard authorization failed.');
            }
            callback({ token: '' });
          });
      },
      reconnection: true,
      reconnectionAttempts: 10,
    });
    socket.on('connect', () => {
      if (!disposed) setLiveStatus('Live');
    });
    socket.on('disconnect', () => {
      if (!disposed) setLiveStatus('Reconnecting');
    });
    socket.on('connect_error', (socketError) => {
      if (disposed) return;
      setLiveStatus('Unavailable');
      setError(socketError.message || 'Live dashboard connection failed.');
    });
    socket.on('dashboard:stats', (stats) => {
      if (disposed) return;
      try {
        setLiveStats(validateLiveStats(stats));
      } catch (statsError) {
        setError(statsError.message);
      }
    });
    socket.on('dashboard:active-users', (payload) => {
      if (disposed || section !== '/admin/active-users') return;
      if (!Array.isArray(payload?.items)) {
        setError('The live active user update is missing its user list.');
        return;
      }
      if (!payload.items.every((user) => user && typeof user.userId === 'string')) {
        setError('The live active user update contains an invalid user record.');
        return;
      }
      const limit = 100;
      const total = payload.items.length;
      const currentPage = pageRef.current;
      setData({
        items: payload.items.slice((currentPage - 1) * limit, currentPage * limit),
        page: currentPage,
        limit,
        total,
        pages: Math.ceil(total / limit),
      });
      setDataSection('/admin/active-users');
    });
    socket.on('dashboard:active-users:error', (activeUsersError) => {
      if (disposed || section !== '/admin/active-users') return;
      setError(activeUsersError?.message || 'The live active user list could not be loaded.');
    });
    socket.on('dashboard:stats:error', (statsError) => {
      if (disposed) return;
      setLiveStatus('Unavailable');
      if (typeof statsError?.message === 'string') {
        setError(statsError.message);
      }
    });
    return () => {
      disposed = true;
      socket.disconnect();
    };
  }, [auth?.authenticated, section]);

  useEffect(() => {
    setPage(1);
  }, [section, location.search]);

  useEffect(() => {
    if (!legacyMapIp) return;
    const query = new URLSearchParams(location.search);
    const source = query.get('source') || '';
    query.delete('ip');
    query.delete('source');
    const searchQuery = query.toString();
    const previousState = location.state && typeof location.state === 'object' && !Array.isArray(location.state)
      ? location.state
      : {};
    navigate(
      { pathname: location.pathname, search: searchQuery ? `?${searchQuery}` : '' },
      {
        replace: true,
        state: { ...previousState, adminMapIp: legacyMapIp, adminMapSource: source },
      },
    );
  }, [legacyMapIp, location.pathname, location.search, location.state, navigate]);

  useEffect(() => {
    setPage(1);
  }, [
    strangerCountry,
    strangerCity,
    strangerStatus,
    minimumConnections,
    strangerSort,
    strangerFrom,
    strangerTo,
  ]);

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
      const response = loginRequestError.response;
      const responseData = response?.data;
      const responseMessage = responseData?.message || responseData?.error?.message;
      setLoginError(
        typeof responseMessage === 'string' && responseMessage.trim()
          ? responseMessage
          : response
            ? `Admin sign-in failed (HTTP ${response.status}).`
            : 'Could not reach the admin server. Check the API connection and try again.',
      );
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
    if (!auth?.authenticated || legacyMapIp) return undefined;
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
          const [dashboardResponse, liveResponse] = await Promise.all([
            adminApi.get(`/v1/admin/dashboard?${toQuery(dateRange)}`),
            adminApi.get('/v1/admin/dashboard/live'),
          ]);
          response = dashboardResponse;
          if (!disposed) setLiveStats(validateLiveStats(liveResponse.data.data));
        } else if (section === '/admin/users') {
          response = await adminApi.get(`/v1/admin/users?${toQuery({
            ...dateRange,
            search: debouncedSearch,
            page,
            limit: 20,
          })}`);
        } else if (section === '/admin/active-users') {
          response = await adminApi.get(`/v1/admin/active-users?${toQuery({ page, limit: 100 })}`);
        } else if (section === '/admin/conversations') {
          response = await adminApi.get(`/v1/admin/conversations?${toQuery({ ...dateRange, page, limit: 20 })}`);
        } else if (section === '/admin/strangers') {
          const connectionDateRange = {
            ...(strangerFrom ? { from: new Date(`${strangerFrom}T00:00:00`).toISOString() } : {}),
            ...(strangerTo ? { to: new Date(`${strangerTo}T23:59:59.999`).toISOString() } : {}),
          };
          response = await adminApi.get(`/v1/admin/strangers?${toQuery({
            userId: locationQuery.get('user') || '',
            ...connectionDateRange,
            search: debouncedSearch,
            country: strangerCountry,
            city: strangerCity,
            status: strangerStatus,
            minConnections: minimumConnections,
            sort: strangerSort,
            page,
            limit: 30,
          })}`);
        } else if (section === '/admin/activity') {
          if (!activityUserId) return;
          response = await adminApi.get(`/v1/admin/users/${encodeURIComponent(activityUserId)}/activity?${toQuery({ page, limit: 50 })}`);
        } else if (section === '/admin/locations') {
          const locationFilters = {
            page,
            limit: 100,
            ...(mapUserId ? { userId: mapUserId } : {}),
            ...(mapSource ? { source: mapSource } : {}),
          };
          response = mapIp
            ? await adminApi.post('/v1/admin/locations/lookup', { ...locationFilters, ip: mapIp })
            : await adminApi.get(`/v1/admin/locations?${toQuery({
              page,
              limit: 100,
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
          '/admin/active-users': ['items'],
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
  }, [
    auth?.authenticated,
    section,
    dateRange,
    page,
    debouncedSearch,
    activityUserId,
    mapUserId,
    mapSource,
    mapIp,
    legacyMapIp,
    location.search,
    locationQuery,
    navigate,
    strangerCountry,
    strangerCity,
    strangerStatus,
    minimumConnections,
    strangerSort,
    strangerFrom,
    strangerTo,
  ]);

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
      requireArrayFields(user, ['sessions', 'connections']);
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

  return {
    activityUserId,
    advancedStrangerFiltersOpen,
    auth,
    authError,
    currentData,
    customFrom,
    customTo,
    data,
    dateRange,
    detail,
    error,
    legacyMapIp,
    liveStats,
    liveStatus,
    loading,
    login,
    loginBusy,
    loginError,
    logout,
    mapIp,
    openConversation,
    openUser,
    page,
    password,
    preset,
    search,
    section,
    setCustomFrom,
    setCustomTo,
    setDetail,
    setPage,
    setAdvancedStrangerFiltersOpen,
    setPassword,
    setPreset,
    setSearch,
    setUserDetail,
    setUsername,
    strangerCity,
    setStrangerCity,
    strangerCountry,
    setStrangerCountry,
    strangerFrom,
    setStrangerFrom,
    strangerSort,
    setStrangerSort,
    strangerStatus,
    setStrangerStatus,
    strangerTo,
    setStrangerTo,
    minimumConnections,
    setMinimumConnections,
    userDetail,
    username,
  };
}
