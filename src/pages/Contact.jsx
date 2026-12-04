import {
  FaPhone,
  FaEnvelope,
  FaMapMarkerAlt,
  FaWhatsapp,
  FaFacebook,
  FaInstagram,
  FaYoutube,
} from 'react-icons/fa';
import Reveal from '../components/Reveal';
import { useSiteSettings } from '../hooks/useSiteSettings';
import './Contact.css';

const Contact = () => {
  const { settings } = useSiteSettings();

  return (
    <div className="contact-page">
      <section className="page-banner">
        <div className="container">
          <span className="section-eyebrow">Get In Touch</span>
          <h1 className="page-banner__title">Contact RTC</h1>
          <p className="page-banner__subtitle">
            Ready to start your Taekwondo journey? Reach out by phone, WhatsApp, or email, or visit {settings.academy_name} in person.
          </p>
        </div>
      </section>

      <section className="contact-section">
        <div className="container">
          <div className="contact-grid">
            <Reveal className="contact-info">
              <div className="contact-actions">
                <a
                  href={settings.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="contact-btn contact-btn--whatsapp"
                >
                  <FaWhatsapp size={20} />
                  Chat on WhatsApp
                </a>

                <a
                  href={settings.phoneHref}
                  className="contact-btn contact-btn--phone"
                >
                  <FaPhone size={16} />
                  Call {settings.phone_display}
                </a>
              </div>

              <div className="contact-details">
                <ContactRow
                  icon={<FaMapMarkerAlt size={17} />}
                  title="Academy Address"
                  detail={settings.address}
                />
                <ContactRow
                  icon={<FaPhone size={17} />}
                  title="Phone"
                  detail={settings.phone_display}
                  href={settings.phoneHref}
                />
                <ContactRow
                  icon={<FaEnvelope size={17} />}
                  title="Email"
                  detail={settings.email}
                  href={settings.emailHref}
                />
              </div>

              <div className="contact-socials">
                <div>
                  <p className="contact-socials__eyebrow">Follow Us</p>
                  <p className="contact-socials__title">Connect With RTC</p>
                </div>
                <div className="contact-socials__list">
                  {settings.facebook_url && (
                    <a
                      href={settings.facebook_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Facebook"
                      className="contact-socials__link"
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
                      className="contact-socials__link"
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
                      className="contact-socials__link"
                    >
                      <FaYoutube size={18} />
                    </a>
                  )}
                </div>
              </div>
            </Reveal>

            <Reveal delay={120}>
              <div className="contact-map-card">
                <div className="contact-map-frame">
                  <iframe
                    title={`${settings.academy_name} Location Map`}
                    src={settings.map_embed_url}
                    className="contact-map-iframe"
                    allowFullScreen
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </div>
  );
};

const ContactRow = ({ icon, title, detail, href }) => (
  <div className="contact-row">
    <div className="contact-row__icon">{icon}</div>
    <div className="contact-row__body">
      <h2 className="contact-row__title">{title}</h2>
      {href ? (
        <a href={href} className="contact-row__value contact-row__link">
          {detail}
        </a>
      ) : (
        <p className="contact-row__value">{detail}</p>
      )}
    </div>
  </div>
);

export default Contact;
