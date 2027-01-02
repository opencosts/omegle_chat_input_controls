import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import '../../assets/css/admin.css';
import AdminDetails from './components/AdminDetails.jsx';
import AdminGateBrand from './components/AdminGateBrand.jsx';
import AdminSections from './components/AdminSections.jsx';
import { DateFilter } from './components/AdminUi.jsx';
import { navigation } from './adminUtils.js';
import useAdminConsole from './hooks/useAdminConsole.js';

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

  const admin = useAdminConsole();
  const {
    activityUserId,
    advancedStrangerFiltersOpen,
    auth,
    authError,
    currentData,
    customFrom,
    customTo,
    data,
    detail,
    error,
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
    setPage,
    setAdvancedStrangerFiltersOpen,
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
  } = admin;

  if (authError) {
    return <main className="admin-gate"><div className="admin-gate-card"><AdminGateBrand /><h1>Admin access unavailable</h1><p>{authError}</p></div></main>;
  }
  if (!auth) {
    return (
      <main className="admin-gate" aria-busy="true" aria-live="polite">
        <div className="admin-gate-card">
          <AdminGateBrand />
          <span className="admin-kicker">SECURE ADMIN AREA</span>
          <div className="admin-gate-loading"><span className="admin-loader" /><p>Checking administrator access…</p></div>
        </div>
      </main>
    );
  }
  if (!auth.configured || !auth.authenticated) {
    return (
      <main className="admin-gate">
        <div className="admin-gate-card">
          <AdminGateBrand />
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
  const filters = {
    country: strangerCountry,
    setCountry: setStrangerCountry,
    city: strangerCity,
    setCity: setStrangerCity,
    status: strangerStatus,
    setStatus: setStrangerStatus,
    minimumConnections,
    setMinimumConnections,
    sort: strangerSort,
    setSort: setStrangerSort,
    from: strangerFrom,
    setFrom: setStrangerFrom,
    to: strangerTo,
    setTo: setStrangerTo,
  };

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
          {!loading && currentData && (
            <AdminSections
              section={section}
              data={data}
              activityUserId={activityUserId}
              advancedStrangerFiltersOpen={advancedStrangerFiltersOpen}
              liveStats={liveStats}
              liveStatus={liveStatus}
              page={page}
              setPage={setPage}
              setAdvancedStrangerFiltersOpen={setAdvancedStrangerFiltersOpen}
              search={search}
              setSearch={setSearch}
              filters={filters}
              mapIp={mapIp}
              openUser={openUser}
              openConversation={openConversation}
            />
          )}
        </main>
      </div>

      <AdminDetails
        conversation={detail}
        user={userDetail}
        onCloseConversation={() => admin.setDetail(null)}
        onCloseUser={() => setUserDetail(null)}
      />
    </div>
  );
}
