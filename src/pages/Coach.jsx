import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FaQuoteLeft, FaArrowRight } from 'react-icons/fa';
import Reveal from '../components/Reveal';
import { coachService } from '../services/coachService';
import { isSupabaseConfigured } from '../services/supabase';
import { getIconComponent } from '../utils/iconMap';
import './Coach.css';

const FALLBACK_COACH = {
  name: 'Master Jaidipp Desae',
  dan_rank: '3rd Dan Black Belt',
  intro:
    'The heart and soul of Raibag Taekwondo Center, dedicated to shaping disciplined, confident, and resilient martial artists across every age group.',
  biography:
    'Master Jaidipp Desae is the heart and soul of the Raibag Taekwondo Center. With over 15 years of dedicated teaching experience, he has trained thousands of students ranging from absolute beginners to national-level competitors.\n\nHis philosophy blends the ancient, disciplined art of traditional Taekwondo with modern sports science, ensuring every student develops physical power alongside unshakeable mental fortitude.',
  philosophy_quote:
    'My mission is to empower every student with the skills, discipline, and confidence to succeed both on and off the mat.',
  profile_image_url: '/Coach.jpeg',
  secondary_image_1_url: '/coach3.jpeg',
  secondary_image_2_url: '/coach2.jpeg',
  credentials: [
    {
      icon: 'FaGraduationCap',
      title: 'WTF Certified',
      description: 'World Taekwondo Federation globally certified Instructor.',
    },
    {
      icon: 'FaTrophy',
      title: 'National Level',
      description: 'Former National Level Competitor with multiple accolades.',
    },
    {
      icon: 'FaHandshake',
      title: 'Youth Development',
      description: 'Specializes in building unparalleled confidence in children and teens.',
    },
    {
      icon: 'FaMedal',
      title: '15+ Years',
      description: 'Decades of dedicated coaching and martial arts leadership experience.',
    },
  ],
};

const Coach = () => {
  const [coach, setCoach] = useState(FALLBACK_COACH);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    let active = true;
    coachService
      .getProfile()
      .then((data) => {
        if (!active || !data || data.is_published === false) return;
        setCoach({
          ...FALLBACK_COACH,
          ...data,
          credentials:
            Array.isArray(data.credentials) && data.credentials.length > 0
              ? data.credentials
              : FALLBACK_COACH.credentials,
        });
      })
      .catch((err) => console.warn('Coach fetch fallback:', err.message));
    return () => {
      active = false;
    };
  }, []);

  const paragraphs = (coach.biography || '')
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <div className="coach-page">
      {/* Split-Screen Hero */}
      <section className="coach-hero">
        <div className="container">
          <div className="coach-hero__grid">
            <div className="coach-hero__content">
              <div className="coach-hero__eyebrow animate-fade-in-up">
                <span className="coach-hero__eyebrow-line" />
                <span className="coach-hero__eyebrow-text">
                  Head Coach &amp; Instructor
                </span>
              </div>

              <h1 className="coach-hero__title animate-fade-in-up">{coach.name}</h1>

              <div className="coach-hero__badge animate-fade-in-up">
                <span className="coach-hero__badge-dot" />
                <span className="coach-hero__badge-text">{coach.dan_rank}</span>
              </div>

              <p className="coach-hero__intro animate-fade-in-up">{coach.intro}</p>

              <div className="coach-hero__actions animate-fade-in-up">
                <Link to="/contact" className="btn btn--primary">
                  Train With Master Desae
                  <FaArrowRight className="coach-hero__arrow" />
                </Link>
                <Link to="/gallery" className="btn btn--outline-light">
                  View Training Gallery
                </Link>
              </div>
            </div>

            <div className="coach-hero__media">
              <div className="coach-hero__portrait-wrap">
                <div className="coach-hero__portrait-frame" />
                <div className="coach-hero__portrait-card">
                  <img
                    src={coach.profile_image_url || '/Coach.jpeg'}
                    alt={`${coach.name} — ${coach.dan_rank}`}
                    className="coach-hero__portrait-img"
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = '/logo1.png';
                    }}
                  />
                  <div className="coach-hero__portrait-overlay" />
                  <div className="coach-hero__portrait-caption">
                    <p className="coach-hero__portrait-name">{coach.name}</p>
                    <p className="coach-hero__portrait-meta">
                      {coach.dan_rank} · WTF Certified
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Biography & Credentials */}
      <section className="coach-bio">
        <div className="container">
          <div className="coach-bio__grid">
            <Reveal>
              <span className="section-eyebrow">Biography</span>
              <h2 className="section-heading section-heading--dark coach-bio__heading">
                The Journey
              </h2>
              <div className="coach-bio__paragraphs">
                {paragraphs.map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
              </div>
            </Reveal>

            <div className="coach-credentials">
              {coach.credentials.map((cred, idx) => {
                const Icon = getIconComponent(cred.icon);
                return (
                  <Reveal key={`${cred.title}-${idx}`} delay={idx * 80}>
                    <div className="credential-card">
                      <div className="credential-card__icon">
                        <Icon size={20} />
                      </div>
                      <h3 className="credential-card__title">{cred.title}</h3>
                      <p className="credential-card__desc">{cred.description}</p>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Training Philosophy & Visual Storytelling */}
      <section className="coach-philosophy">
        <div className="container">
          <div className="coach-philosophy__grid">
            <Reveal>
              <div className="coach-philosophy__gallery">
                <div className="coach-philosophy__photo">
                  <img
                    src={coach.secondary_image_1_url || '/coach3.jpeg'}
                    alt={`${coach.name} coaching`}
                    className="coach-philosophy__img"
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = '/logo1.png';
                    }}
                  />
                </div>
                <div className="coach-philosophy__photo coach-philosophy__photo--offset">
                  <img
                    src={coach.secondary_image_2_url || '/coach2.jpeg'}
                    alt={`${coach.name} in uniform`}
                    className="coach-philosophy__img"
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = '/logo1.png';
                    }}
                  />
                </div>
              </div>
            </Reveal>

            <Reveal delay={120}>
              <span className="section-eyebrow">Training Philosophy</span>
              <h2 className="section-heading section-heading--dark coach-philosophy__heading">
                Discipline On &amp; Off The Mat
              </h2>

              <blockquote className="coach-quote">
                <div className="coach-quote__bar" />
                <FaQuoteLeft className="coach-quote__icon" />
                <p className="coach-quote__text">
                  &ldquo;{coach.philosophy_quote}&rdquo;
                </p>
                <footer className="coach-quote__footer">
                  <span className="coach-quote__line" />
                  {coach.name}
                </footer>
              </blockquote>
            </Reveal>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Coach;
