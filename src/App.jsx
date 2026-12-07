import { BrowserRouter as Router, Routes, Route, Outlet, useLocation } from 'react-router-dom';
import { AuthProvider } from './hooks/useAuth';
import { SiteSettingsProvider } from './hooks/useSiteSettings';
import { ToastProvider } from './admin/components/ToastContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import Coach from './pages/Coach';
import Gallery from './pages/Gallery';
import Contact from './pages/Contact';
import ProtectedAdminRoute from './admin/components/ProtectedAdminRoute';
import AdminLayout from './admin/layouts/AdminLayout';
import AdminLogin from './admin/pages/AdminLogin';
import AdminOverview from './admin/pages/AdminOverview';
import AdminGallery from './admin/pages/AdminGallery';
import AdminStories from './admin/pages/AdminStories';
import AdminAchievements from './admin/pages/AdminAchievements';
import AdminPrograms from './admin/pages/AdminPrograms';
import AdminCoach from './admin/pages/AdminCoach';
import AdminHomepage from './admin/pages/AdminHomepage';
import AdminSettings from './admin/pages/AdminSettings';

function PublicLayout() {
  const location = useLocation();
  const showFooter = location.pathname === '/';

  return (
    <div className="app-shell">
      <Navbar />
      <main className="app-main">
        <Outlet />
      </main>
      {showFooter && <Footer />}
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <SiteSettingsProvider>
        <ToastProvider>
          <Router>
            <Routes>
              {/* Public Website Routes */}
              <Route element={<PublicLayout />}>
                <Route path="/" element={<Home />} />
                <Route path="/coach" element={<Coach />} />
                <Route path="/gallery" element={<Gallery />} />
                <Route path="/contact" element={<Contact />} />
              </Route>

              {/* Admin Authentication */}
              <Route path="/admin/login" element={<AdminLogin />} />

              {/* Protected Admin Dashboard Routes */}
              <Route element={<ProtectedAdminRoute />}>
                <Route path="/admin" element={<AdminLayout />}>
                  <Route index element={<AdminOverview />} />
                  <Route path="gallery" element={<AdminGallery />} />
                  <Route path="stories" element={<AdminStories />} />
                  <Route path="achievements" element={<AdminAchievements />} />
                  <Route path="programs" element={<AdminPrograms />} />
                  <Route path="coach" element={<AdminCoach />} />
                  <Route path="homepage" element={<AdminHomepage />} />
                  <Route path="settings" element={<AdminSettings />} />
                </Route>
              </Route>
            </Routes>
          </Router>
        </ToastProvider>
      </SiteSettingsProvider>
    </AuthProvider>
  );
}

export default App;
