import { useState } from 'react';
import { NavLink, Outlet, Link, useNavigate } from 'react-router-dom';
import {
  FaTachometerAlt,
  FaImages,
  FaQuoteLeft,
  FaTrophy,
  FaLayerGroup,
  FaUserTie,
  FaHome,
  FaCog,
  FaBars,
  FaTimes,
  FaSignOutAlt,
  FaExternalLinkAlt,
} from 'react-icons/fa';
import { useAuth } from '../../hooks/useAuth';
import { isSupabaseConfigured } from '../../services/supabase';
import '../styles/admin.css';

const ADMIN_NAV = [
  { label: 'Overview', to: '/admin', icon: FaTachometerAlt, end: true },
  { label: 'Gallery', to: '/admin/gallery', icon: FaImages },
  { label: 'Student Stories', to: '/admin/stories', icon: FaQuoteLeft },
  { label: 'Achievements', to: '/admin/achievements', icon: FaTrophy },
  { label: 'Training Programs', to: '/admin/programs', icon: FaLayerGroup },
  { label: 'Coach Profile', to: '/admin/coach', icon: FaUserTie },
  { label: 'Homepage Content', to: '/admin/homepage', icon: FaHome },
  { label: 'Contact & Settings', to: '/admin/settings', icon: FaCog },
];

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { adminProfile, user, signOut } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate('/admin/login');
  };

  return (
    <div className="admin-shell">
      {sidebarOpen && (
        <div
          className="admin-sidebar__backdrop"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={`admin-sidebar ${sidebarOpen ? 'admin-sidebar--open' : ''}`}>
        <div className="admin-sidebar__brand">
          <Link to="/admin" className="admin-sidebar__brand-link">
            <img src="/logo1.png" alt="RTC Logo" className="admin-sidebar__logo" />
            <div>
              <div className="admin-sidebar__title">
                R<span>T</span>C Admin
              </div>
              <div className="admin-sidebar__subtitle">Academy CMS</div>
            </div>
          </Link>
          <button
            type="button"
            className="admin-sidebar__close"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            <FaTimes size={16} />
          </button>
        </div>

        <nav className="admin-sidebar__nav" aria-label="Admin Navigation">
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `admin-nav-link ${isActive ? 'admin-nav-link--active' : ''}`
                }
              >
                <Icon size={16} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="admin-sidebar__footer">
          <div className="admin-sidebar__user">
            <strong>{adminProfile?.full_name || 'Administrator'}</strong>
            <span>{user?.email || 'admin@rtc.local'}</span>
          </div>
          <button
            type="button"
            onClick={handleSignOut}
            className="admin-btn admin-btn--outline"
            style={{ width: '100%' }}
          >
            <FaSignOutAlt size={14} />
            Sign Out
          </button>
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <div className="admin-topbar__left">
            <button
              type="button"
              className="admin-topbar__menu-btn"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
            >
              <FaBars size={17} />
            </button>
            <h1 className="admin-topbar__heading">RTC Content Management</h1>
          </div>

          <div className="admin-topbar__actions">
            <Link to="/" target="_blank" className="admin-btn admin-btn--dark admin-btn--sm">
              <FaExternalLinkAlt size={12} />
              View Website
            </Link>
          </div>
        </header>

        <main className="admin-content">
          {!isSupabaseConfigured && (
            <div className="admin-alert">
              <strong>Supabase is not connected yet.</strong> Add{' '}
              <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> to{' '}
              <code>.env.local</code> and run <code>supabase/schema.sql</code> to enable live database and storage operations.
            </div>
          )}
          <Outlet />
        </main>
      </div>
    </div>
  );
}
