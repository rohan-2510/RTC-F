import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FaArrowRight, FaChevronDown, FaShieldAlt, FaQuoteLeft, FaTrophy } from 'react-icons/fa';
import Reveal from '../components/Reveal';
import { PROGRAMS, TESTIMONIALS } from '../data/academy';
import { heroSlidesService, homepageFeaturesService } from '../services/homepageService';
import { programsService } from '../services/programsService';
import { storiesService } from '../services/storiesService';
import { achievementsService } from '../services/achievementsService';
import { isSupabaseConfigured } from '../services/supabase';
import { getIconComponent } from '../utils/iconMap';
import './Home.css';

const FALLBACK_SLIDES = [
  {
    id: 'slide-1',
    image_url: '/slide1.jpeg',
    object_position: 'center top',
    heading: 'DISCIPLINE. STRENGTH. EXCELLENCE.',
    description:
      'Build confidence, develop discipline, and unlock your potential through the art of Taekwondo.',
    button_text: 'Start Your Journey',
    button_link: '/contact',
  },
  {
    id: 'slide-2',
    image_url: '/slide2.jpeg',
    object_position: 'center top',
    heading: 'DISCIPLINE. STRENGTH. EXCELLENCE.',
    description:
      'Build confidence, develop discipline, and unlock your potential through the art of Taekwondo.',
    button_text: 'Start Your Journey',
    button_link: '/contact',
  },
  {
    id: 'slide-3',
    image_url: '/slide3.jpeg',
    object_position: 'center center',
    heading: 'DISCIPLINE. STRENGTH. EXCELLENCE.',
    description:
      'Build confidence, develop discipline, and unlock your potential through the art of Taekwondo.',
    button_text: 'Start Your Journey',
    button_link: '/contact',
  },
  {
    id: 'slide-4',
    image_url: '/slide4.jpeg',
    object_position: 'center center',
    heading: 'DISCIPLINE. STRENGTH. EXCELLENCE.',
    description:
      'Build confidence, develop discipline, and unlock your potential through the art of Taekwondo.',
    button_text: 'Start Your Journey',
    button_link: '/contact',
  },
];

const FALLBACK_HIGHLIGHTS = [
  {
    id: 'h1',
    icon_name: 'FaUserTie',
    title: 'Experienced Coaching',
    description: '15+ years under 3rd Dan Black Belt Master Jaidipp Desae',
  },
  {
    id: 'h2',
    icon_name: 'FaLayerGroup',
    title: 'Structured Training',
    description: 'Progressive belt curriculum from fundamentals to black belt',
  },
  {
    id: 'h3',
    icon_name: 'FaUsers',
    title: 'Student Development',
    description: '1,500+ kids trained in focus, respect, and resilience',
  },
  {
    id: 'h4',
    icon_name: 'FaAward',
    title: 'Taekwondo Excellence',
    description: 'WTF-certified instruction with national-level standards',
  },
];

const FALLBACK_WHY_CHOOSE = [
  {
    id: 'w1',
    icon_name: 'FaUserTie',
    title: 'Expert Coaching',
    description:
      'Train under a World Taekwondo Federation certified 3rd Dan Black Belt with over 15 years of dedicated teaching experience.',
  },
  {
    id: 'w2',
    icon_name: 'FaBrain',
    title: 'Discipline & Confidence',
    description:
      'Cultivate focus, patience, and self-assurance that empower students both on the mat and in everyday life.',
  },
  {
    id: 'w3',
    icon_name: 'FaFistRaised',
    title: 'Fitness & Self-Defence',
    description:
      'Build real-world self-defense capability alongside strength, flexibility, and cardiovascular endurance.',
  },
  {
    id: 'w4',
    icon_name: 'FaCompass',
    title: 'Personal Development',
    description:
      'Grow through structured belt progression, clear goal-setting, and a supportive martial arts community.',
  },
];

const FALLBACK_PROGRAMS = PROGRAMS.map((p) => ({
  id: p.id,
  title: p.title,
  age_group: p.subtitle,
  image_url: p.image,
  description: p.description,
}));

const FALLBACK_STORIES = TESTIMONIALS.map((t, i) => ({
  id: `story-${i}`,
  student_name: t.author,
  role_or_title: t.role,
  testimonial: t.text,
}));

const Home = () => {
  const [slides, setSlides] = useState(FALLBACK_SLIDES);
  const [highlights, setHighlights] = useState(FALLBACK_HIGHLIGHTS);
  const [whyChoose, setWhyChoose] = useState(FALLBACK_WHY_CHOOSE);
  const [programs, setPrograms] = useState(FALLBACK_PROGRAMS);
  const [stories, setStories] = useState(FALLBACK_STORIES);
  const [achievements, setAchievements] = useState([]);
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    if (!isSupabaseConfigured) return;

    let active = true;
    Promise.allSettled([
      heroSlidesService.listPublished(),
      homepageFeaturesService.listByType('highlight', true),
      homepageFeaturesService.listByType('why_choose', true),
      programsService.listPublished(),
      storiesService.listPublished(),
      achievementsService.listPublished(),
    ]).then(([sRes, hRes, wRes, pRes, stRes, aRes]) => {
      if (!active) return;

      if (sRes.status === 'fulfilled' && sRes.value?.length) {
        setSlides(sRes.value);
      }
      if (hRes.status === 'fulfilled' && hRes.value?.length) {
        setHighlights(hRes.value);
      }
      if (wRes.status === 'fulfilled' && wRes.value?.length) {
        setWhyChoose(wRes.value);
      }
      if (pRes.status === 'fulfilled' && pRes.value?.length) {
        setPrograms(pRes.value);
      }
      if (stRes.status === 'fulfilled' && stRes.value?.length) {
        setStories(stRes.value);
      }
      if (aRes.status === 'fulfilled' && aRes.value?.length) {
        setAchievements(aRes.value);
      }
    });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [slides.length]);

  const activeSlide = slides[currentSlide % slides.length] || FALLBACK_SLIDES[0];

  return (
    <div className="home-page">
      {/* 1. CINEMATIC HERO SECTION */}
      <section className="hero">
        <div className="hero__slides">
          {slides.map((slide, idx) => (
            <div
              key={slide.id || slide.image_url}
              className={`hero__slide ${idx === currentSlide ? 'hero__slide--active' : ''}`}
            >
              <img
                src={slide.image_url}
                alt=""
                aria-hidden="true"
                className="hero__slide-backdrop"
              />
              <div className="hero__slide-stage">
                <img
                  src={slide.image_url}
                  alt={slide.heading || `RTC Taekwondo slide ${idx + 1}`}
                  style={{ objectPosition: slide.object_position || 'center center' }}
                  className="hero__slide-img"
                />
              </div>
            </div>
          ))}
          <div className="hero__overlay-side" />
          <div className="hero__overlay-vertical" />
        </div>

        <div className="container hero__content-wrap">
          <div className="hero__content">
            <div className="hero__eyebrow animate-fade-in-up">
              <span className="hero__eyebrow-line" />
              <span className="hero__eyebrow-text">Raibag Taekwondo Center</span>
            </div>

            <h1 className="hero__title animate-fade-in-up">
              {activeSlide.heading === 'DISCIPLINE. STRENGTH. EXCELLENCE.' || !activeSlide.heading ? (
                <>
                  DISCIPLINE.
                  <br />
                  STRENGTH.
                  <br />
                  <span className="hero__title-accent">EXCELLENCE.</span>
                </>
              ) : (
                activeSlide.heading
              )}
            </h1>

            <p className="hero__subtitle animate-fade-in-up">
              {activeSlide.description ||
                'Build confidence, develop discipline, and unlock your potential through the art of Taekwondo.'}
            </p>

            <div className="hero__actions animate-fade-in-up">
              <Link to={activeSlide.button_link || '/contact'} className="btn btn--primary">
                {activeSlide.button_text || 'Start Your Journey'}
                <FaArrowRight className="hero__btn-arrow" />
              </Link>
              <a href="#programs" className="btn btn--outline-light">
                Explore Programs
              </a>
            </div>
          </div>
        </div>

        <div className="hero__indicators">
          {slides.map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setCurrentSlide(idx)}
              aria-label={`Show hero slide ${idx + 1}`}
              className={`hero__indicator ${
                idx === currentSlide ? 'hero__indicator--active' : ''
              }`}
            />
          ))}
        </div>

        <a
          href="#highlights"
          aria-label="Scroll to academy highlights"
          className="hero__scroll"
        >
          <span className="hero__scroll-label">Scroll</span>
          <FaChevronDown className="hero__scroll-icon animate-scroll-pulse" />
        </a>
      </section>

      {/* 2. ACADEMY HIGHLIGHTS */}
      <section id="highlights" className="highlights">
        <div className="container">
          <div className="highlights__grid">
            {highlights.map((item, index) => {
              const Icon = getIconComponent(item.icon_name);
              return (
                <Reveal key={item.id || item.title} delay={index * 80}>
                  <div className="highlight-item">
                    <div className="highlight-item__icon">
                      <Icon size={18} />
                    </div>
                    <div>
                      <h2 className="highlight-item__title">{item.title}</h2>
                      <p className="highlight-item__detail">{item.description}</p>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. WHY CHOOSE RTC */}
      <section className="why-rtc">
        <div className="container">
          <Reveal>
            <div className="why-rtc__header">
              <span className="section-eyebrow">The RTC Standard</span>
              <h2 className="section-heading section-heading--dark">
                Why Choose RTC?
              </h2>
              <p className="section-lead why-rtc__lead">
                Every session at Raibag Taekwondo Center is designed to forge physical capability and enduring character.
              </p>
            </div>
          </Reveal>

          <div className="why-rtc__grid">
            {whyChoose.map((feature, index) => {
              const Icon = getIconComponent(feature.icon_name);
              return (
                <Reveal key={feature.id || feature.title} delay={index * 90}>
                  <div className="feature-card">
                    <div className="feature-card__icon">
                      <Icon size={20} />
                    </div>
                    <h3 className="feature-card__title">{feature.title}</h3>
                    <p className="feature-card__desc">{feature.description}</p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. TRAINING PROGRAMS */}
      <section id="programs" className="programs">
        <div className="container">
          <Reveal>
            <div className="programs__header">
              <div>
                <span className="section-eyebrow">Training Programs</span>
                <h2 className="section-heading section-heading--dark">
                  Built For Every Stage
                </h2>
              </div>
              <Link to="/contact" className="btn btn--outline-dark">
                Book a Trial Class
              </Link>
            </div>
          </Reveal>

          <div className="programs__grid">
            {programs.map((program, index) => (
              <Reveal key={program.id} delay={index * 100}>
                <article className="program-card">
                  <div className="program-card__media">
                    <img
                      src={program.image_url || '/Children.jpeg'}
                      alt={program.title}
                      loading="lazy"
                      className="program-card__image"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                    <div className="program-card__overlay" />
                    {program.age_group && (
                      <span className="program-card__badge">{program.age_group}</span>
                    )}
                  </div>

                  <div className="program-card__content">
                    <h3 className="program-card__title">{program.title}</h3>
                    <p className="program-card__desc">{program.description}</p>
                    <Link to="/contact" className="program-card__button">
                      Enroll Now
                      <FaArrowRight className="program-card__arrow" />
                    </Link>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* OPTIONAL ACHIEVEMENTS SHOWCASE (shown when published achievements exist) */}
      {achievements.length > 0 && (
        <section className="achievements-section">
          <div className="container">
            <Reveal>
              <div className="why-rtc__header">
                <span className="section-eyebrow">Championship Honors</span>
                <h2 className="section-heading section-heading--dark">
                  Academy Achievements
                </h2>
              </div>
            </Reveal>

            <div className="achievements__grid">
              {achievements.map((item, idx) => (
                <Reveal key={item.id} delay={idx * 80}>
                  <article className="achievement-card">
                    {(item.event_image_url || item.certificate_image_url) && (
                      <div className="achievement-card__media">
                        <img
                          src={item.event_image_url || item.certificate_image_url}
                          alt={item.competition_name}
                          loading="lazy"
                          className="achievement-card__img"
                        />
                      </div>
                    )}
                    <div className="achievement-card__body">
                      {item.medal_award && (
                        <span className="achievement-card__medal">
                          <FaTrophy size={12} /> {item.medal_award}
                        </span>
                      )}
                      <h3 className="achievement-card__title">{item.competition_name}</h3>
                      <p className="achievement-card__student">{item.student_name}</p>
                      {item.description && (
                        <p className="achievement-card__desc">{item.description}</p>
                      )}
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 5. STUDENT TESTIMONIALS */}
      <section className="testimonials">
        <div className="container">
          <Reveal>
            <div className="testimonials__header">
              <span className="section-eyebrow">Community Voices</span>
              <h2 className="section-heading section-heading--light">
                Student Stories
              </h2>
            </div>
          </Reveal>

          <div className="testimonials__grid">
            {stories.map((item, index) => (
              <Reveal key={item.id || item.student_name} delay={index * 100}>
                <div className="testimonial-card">
                  <div>
                    <FaQuoteLeft className="testimonial-card__quote-icon" />
                    <p className="testimonial-card__text">"{item.testimonial}"</p>
                  </div>

                  <div className="testimonial-card__author">
                    {item.image_url ? (
                      <img
                        src={item.image_url}
                        alt={item.student_name}
                        className="testimonial-card__avatar"
                        style={{ objectFit: 'cover' }}
                      />
                    ) : (
                      <div className="testimonial-card__avatar">
                        {item.student_name.charAt(0)}
                      </div>
                    )}
                    <div>
                      <div className="testimonial-card__name">{item.student_name}</div>
                      <div className="testimonial-card__role">{item.role_or_title}</div>
                    </div>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 6. FINAL CTA */}
      <section className="final-cta">
        <div className="final-cta__glow" />
        <div className="container final-cta__inner">
          <Reveal>
            <span className="final-cta__eyebrow">
              <FaShieldAlt /> Join RTC Today
            </span>
            <h2 className="final-cta__title">
              YOUR JOURNEY TO GREATNESS STARTS HERE.
            </h2>
            <p className="final-cta__text">
              Take the first step toward greater discipline, strength, and confidence. Reach out to Raibag Taekwondo Center to join a class or schedule a visit.
            </p>
            <Link to="/contact" className="btn btn--primary final-cta__btn">
              Contact Us Today
              <FaArrowRight className="hero__btn-arrow" />
            </Link>
          </Reveal>
        </div>
      </section>
    </div>
  );
};

export default Home;
