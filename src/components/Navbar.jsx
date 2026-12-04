import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FaBars, FaTimes, FaArrowRight } from 'react-icons/fa';
import './Navbar.css';

const NAV_LINKS = [
  { name: 'Home', path: '/' },
  { name: 'Coach', path: '/coach' },
  { name: 'Gallery', path: '/gallery' },
  { name: 'Contact', path: '/contact' },
];

const Navbar = () => {
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [menuPath, setMenuPath] = useState(null);

  const mobileOpen = menuPath === location.pathname;
  const isHome = location.pathname === '/';
  const isActive = (path) => location.pathname === path;

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 32);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [location.pathname]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  const solidNav = scrolled || !isHome || mobileOpen;

  return (
    <header className={`navbar ${solidNav ? 'navbar--solid' : 'navbar--transparent'}`}>
      <nav className="navbar__container" aria-label="Primary Navigation">
        <Link to="/" className="navbar__brand">
          <img
            src="/logo1.png"
            alt="RTC Taekwondo Academy Logo"
            className="navbar__logo"
          />
          <div className="navbar__brand-text">
            <span className="navbar__wordmark">
              R<span className="navbar__wordmark-accent">T</span>C
            </span>
            <span className="navbar__subtitle">Taekwondo Academy</span>
          </div>
        </Link>

        <div className="navbar__links">
          {NAV_LINKS.map((link) => {
            const active = isActive(link.path);
            return (
              <Link
                key={link.path}
                to={link.path}
                className={`navbar__link ${active ? 'navbar__link--active' : ''}`}
              >
                {link.name}
                <span className="navbar__link-indicator" />
              </Link>
            );
          })}
        </div>

        <div className="navbar__cta">
          <Link to="/contact" className="btn btn--primary navbar__cta-btn">
            Join Now
            <FaArrowRight className="navbar__cta-arrow" />
          </Link>
        </div>

        <button
          type="button"
          onClick={() =>
            setMenuPath((prev) => (prev === location.pathname ? null : location.pathname))
          }
          className="navbar__toggle"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <FaTimes size={22} /> : <FaBars size={22} />}
        </button>
      </nav>

      <div className={`navbar__drawer ${mobileOpen ? 'navbar__drawer--open' : ''}`}>
        <div className="navbar__drawer-inner">
          {NAV_LINKS.map((link) => {
            const active = isActive(link.path);
            return (
              <Link
                key={link.path}
                to={link.path}
                className={`navbar__drawer-link ${
                  active ? 'navbar__drawer-link--active' : ''
                }`}
              >
                <span>{link.name}</span>
                {active && <span className="navbar__drawer-dot" />}
              </Link>
            );
          })}

          <div className="navbar__drawer-cta">
            <Link to="/contact" className="btn btn--primary navbar__drawer-btn">
              Join Now
              <FaArrowRight />
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
