import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FaArrowRight } from 'react-icons/fa';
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

  const solidNav = scrolled || !isHome;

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
      </nav>
    </header>
  );
};

export default Navbar;
