import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import HomePage from '../pages/HomePage.jsx';
import TextChatPage from '../pages/TextChatPage.jsx';
import VideoChatPage from '../pages/VideoChatPage.jsx';
import AdminErrorBoundary from '../components/common/AdminErrorBoundary.jsx';

const AdminConsole = lazy(() => import('../pages/admin/AdminConsole.jsx'));

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/video" element={<VideoChatPage />} />
      <Route path="/text" element={<TextChatPage />} />
      <Route
        path="/admin/*"
        element={(
          <AdminErrorBoundary>
            <Suspense fallback={<main className="admin-gate"><p>Loading the admin console…</p></main>}>
              <AdminConsole />
            </Suspense>
          </AdminErrorBoundary>
        )}
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
