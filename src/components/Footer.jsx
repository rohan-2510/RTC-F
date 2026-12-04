import { Link } from 'react-router-dom';
import {
  FaFacebook,
  FaInstagram,
  FaYoutube,
  FaMapMarkerAlt,
  FaPhone,
  FaEnvelope,
} from 'react-icons/fa';
import { useSiteSettings } from '../hooks/useSiteSettings';
import './Footer.css';

const Footer = () => {
  const { settings } = useSiteSettings();

  return (
    <footer className="footer">
      <div className="footer__accent" />

      <div className="container footer__inner">
        <div className="footer__grid">
          <div className="footer__brand">
            <Link to="/" className="footer__brand-link">
              <img
                src="/logo1.png"
                alt="RTC Taekwondo Academy Logo"
                className="footer__logo"
              />
              <div>
                <h3 className="footer__brand-title">
                  {settings.academy_name}
                </h3>
                <p className="footer__brand-subtitle">{settings.short_name}</p>
              </div>
            </Link>

            <p className="footer__description">
              Building discipline, strength, and confidence through the art of Taekwondo. Join us to start your journey today.
            </p>

            <div className="footer__socials">
              {settings.facebook_url && (
                <a
                  href={settings.facebook_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                  className="footer__social-link"
                >
                  <FaFacebook size={18} />
                </a>
              )}
              {settings.instagram_url && (
                <a
                  href={settings.instagram_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  className="footer__social-link"
                >
                  <FaInstagram size={18} />
                </a>
              )}
              {settings.youtube_url && (
                <a
                  href={settings.youtube_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="YouTube"
                  className="footer__social-link"
                >
                  <FaYoutube size={18} />
                </a>
              )}
            </div>
          </div>

          <div>
            <h4 className="footer__heading">Quick Links</h4>
            <ul className="footer__links">
              {[
                { label: 'Home', to: '/' },
                { label: 'Coach', to: '/coach' },
                { label: 'Gallery', to: '/gallery' },
                { label: 'Contact', to: '/contact' },
              ].map((item) => (
                <li key={item.to}>
                  <Link to={item.to} className="footer__link">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="footer__heading">Academy Contact</h4>
            <ul className="footer__contact-list">
              <li className="footer__contact-item">
                <FaMapMarkerAlt className="footer__contact-icon" />
                <span>{settings.address}</span>
              </li>
              <li className="footer__contact-item">
                <FaPhone className="footer__contact-icon" />
                <a href={settings.phoneHref} className="footer__contact-link">
                  {settings.phone_display}
                </a>
              </li>
              <li className="footer__contact-item">
                <FaEnvelope className="footer__contact-icon" />
                <a href={settings.emailHref} className="footer__contact-link">
                  {settings.email}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer__bottom">
          <p>&copy; {new Date().getFullYear()} {settings.academy_name} (RTC). All rights reserved.</p>
          <div className="footer__bottom-right">
            <p className="footer__motto">Discipline · Strength · Excellence</p>
            <Link to="/admin/login" className="footer__admin-link">
              Admin Login
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
