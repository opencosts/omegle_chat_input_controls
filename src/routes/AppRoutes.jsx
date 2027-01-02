import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import AgeGate from '../components/common/AgeGate.jsx';
import HomePage from '../pages/HomePage.jsx';
import LegalPage from '../pages/LegalPage.jsx';
import TextChatPage from '../pages/TextChatPage.jsx';
import VideoChatPage from '../pages/VideoChatPage.jsx';
import AdminErrorBoundary from '../components/common/AdminErrorBoundary.jsx';
import AdminGateBrand from '../pages/admin/components/AdminGateBrand.jsx';

const AdminConsole = lazy(() => import('../pages/admin/AdminConsole.jsx'));

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/video" element={<AgeGate><VideoChatPage /></AgeGate>} />
      <Route path="/text" element={<AgeGate><TextChatPage /></AgeGate>} />
      <Route path="/community-guidelines" element={<LegalPage documentKey="community" />} />
      <Route path="/terms" element={<LegalPage documentKey="terms" />} />
      <Route path="/privacy" element={<LegalPage documentKey="privacy" />} />
      <Route
        path="/admin/*"
        element={(
          <AdminErrorBoundary>
            <Suspense fallback={(
              <main className="admin-gate" aria-busy="true" aria-live="polite">
                <div className="admin-gate-card">
                  <AdminGateBrand />
                  <span className="admin-kicker">SECURE ADMIN AREA</span>
                  <div className="admin-gate-loading"><span className="admin-loader" /><p>Preparing secure sign-in…</p></div>
                </div>
              </main>
            )}>
              <AdminConsole />
            </Suspense>
          </AdminErrorBoundary>
        )}
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
