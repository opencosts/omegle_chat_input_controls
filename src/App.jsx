import { BrowserRouter } from 'react-router-dom';
import AppRoutes from './routes/AppRoutes.jsx';
import SiteMetadata from './components/common/SiteMetadata.jsx';

export default function App() {
  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <SiteMetadata />
      <AppRoutes />
    </BrowserRouter>
  );
}
