import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FaImages,
  FaQuoteLeft,
  FaTrophy,
  FaLayerGroup,
  FaUserTie,
  FaCog,
  FaHome,
  FaPlus,
} from 'react-icons/fa';
import { galleryService } from '../../services/galleryService';
import { storiesService } from '../../services/storiesService';
import { achievementsService } from '../../services/achievementsService';
import { programsService } from '../../services/programsService';

export default function AdminOverview() {
  const [counts, setCounts] = useState({
    gallery: 0,
    stories: 0,
    achievements: 0,
    programs: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.allSettled([
      galleryService.listAll(),
      storiesService.listAll(),
      achievementsService.listAll(),
      programsService.listAll(),
    ]).then(([g, s, a, p]) => {
      if (!active) return;
      setCounts({
        gallery: g.status === 'fulfilled' ? g.value.length : 0,
        stories: s.status === 'fulfilled' ? s.value.length : 0,
        achievements: a.status === 'fulfilled' ? a.value.length : 0,
        programs: p.status === 'fulfilled' ? p.value.length : 0,
      });
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const stats = [
    { label: 'Gallery Photos', value: counts.gallery, icon: FaImages, to: '/admin/gallery' },
    { label: 'Student Stories', value: counts.stories, icon: FaQuoteLeft, to: '/admin/stories' },
    { label: 'Achievements', value: counts.achievements, icon: FaTrophy, to: '/admin/achievements' },
    { label: 'Training Programs', value: counts.programs, icon: FaLayerGroup, to: '/admin/programs' },
  ];

  const quickActions = [
    { label: 'Upload Gallery Photos', to: '/admin/gallery', icon: FaImages },
    { label: 'Add Student Story', to: '/admin/stories', icon: FaQuoteLeft },
    { label: 'Add Achievement', to: '/admin/achievements', icon: FaTrophy },
    { label: 'Edit Coach Profile', to: '/admin/coach', icon: FaUserTie },
    { label: 'Manage Homepage', to: '/admin/homepage', icon: FaHome },
    { label: 'Contact & Settings', to: '/admin/settings', icon: FaCog },
  ];

  return (
    <div>
      <div className="admin-stats-grid">
        {stats.map((item) => {
          const Icon = item.icon;
          return (
            <Link key={item.label} to={item.to} className="admin-stat-card">
              <div>
                <div className="admin-stat-card__label">{item.label}</div>
                <div className="admin-stat-card__value">
                  {loading ? '—' : item.value}
                </div>
              </div>
              <div className="admin-stat-card__icon">
                <Icon size={20} />
              </div>
            </Link>
          );
        })}
      </div>

      <div className="admin-panel">
        <div className="admin-panel__header">
          <h2 className="admin-panel__title">Quick Actions</h2>
        </div>
        <div className="admin-panel__body">
          <div className="admin-form-grid">
            {quickActions.map((action) => {
              const Icon = action.icon;
              return (
                <Link
                  key={action.label}
                  to={action.to}
                  className="admin-btn admin-btn--outline"
                  style={{ justifyContent: 'space-between', padding: '16px 18px' }}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '10px' }}>
                    <Icon size={16} style={{ color: 'var(--color-primary)' }} />
                    {action.label}
                  </span>
                  <FaPlus size={12} />
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
