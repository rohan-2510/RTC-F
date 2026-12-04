import { useState, useEffect, useCallback, useRef } from 'react';
import {
  FaImages,
  FaTimes,
  FaChevronLeft,
  FaChevronRight,
  FaExpandAlt,
} from 'react-icons/fa';
import { galleryService } from '../services/galleryService';
import { isSupabaseConfigured } from '../services/supabase';
import './Gallery.css';

// Fallback local gallery images when Supabase is not yet populated/configured
const imageModules = import.meta.glob(
  '/src/gallery/*.{jpeg,jpg,png,gif,webp,svg,JPG,JPEG,PNG}',
  { eager: true, import: 'default' }
);

const FALLBACK_IMAGES = Object.keys(imageModules)
  .sort()
  .map((filePath, index) => ({
    id: `gallery-img-${index}`,
    imageUrl: imageModules[filePath],
    title: `RTC Taekwondo Moment ${index + 1}`,
  }));

const Gallery = () => {
  const [images, setImages] = useState(FALLBACK_IMAGES);
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [selectedIndex, setSelectedIndex] = useState(null);
  const touchStartX = useRef(null);

  useEffect(() => {
    if (!isSupabaseConfigured) return;

    let active = true;
    galleryService
      .listPublished()
      .then((data) => {
        if (!active) return;
        if (data && data.length > 0) {
          setImages(
            data.map((item) => ({
              id: item.id,
              imageUrl: item.image_url,
              title: item.title,
              description: item.description,
            }))
          );
        }
      })
      .catch((err) => {
        console.warn('Gallery fetch fallback:', err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const openImage = (index) => setSelectedIndex(index);
  const closeModal = useCallback(() => setSelectedIndex(null), []);

  const goNext = useCallback(() => {
    setSelectedIndex((prev) => (prev === null ? null : (prev + 1) % images.length));
  }, [images.length]);

  const goPrev = useCallback(() => {
    setSelectedIndex((prev) =>
      prev === null ? null : (prev - 1 + images.length) % images.length
    );
  }, [images.length]);

  useEffect(() => {
    if (selectedIndex === null) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') closeModal();
      if (e.key === 'ArrowRight') goNext();
      if (e.key === 'ArrowLeft') goPrev();
    };

    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [selectedIndex, closeModal, goNext, goPrev]);

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e) => {
    if (touchStartX.current === null) return;
    const deltaX = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(deltaX) > 45) {
      if (deltaX < 0) goNext();
      else goPrev();
    }
    touchStartX.current = null;
  };

  return (
    <div className="gallery-page">
      <section className="page-banner">
        <div className="container">
          <span className="section-eyebrow">Academy Moments</span>
          <div className="gallery-banner__row">
            <div>
              <h1 className="page-banner__title">Photo Gallery</h1>
              <p className="page-banner__subtitle">
                Moments of discipline, training, sparring, and achievement from Raibag Taekwondo Center.
              </p>
            </div>
            {images.length > 0 && (
              <div className="gallery-banner__count">
                <FaImages className="gallery-banner__count-icon" />
                <span>{images.length} Photos</span>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="gallery-section">
        <div className="container">
          {loading ? (
            <div className="gallery-empty">
              <p className="gallery-empty__text">Loading gallery...</p>
            </div>
          ) : images.length === 0 ? (
            <div className="gallery-empty">
              <FaImages size={48} className="gallery-empty__icon" />
              <p className="gallery-empty__text">Photos coming soon</p>
            </div>
          ) : (
            <div className="gallery-masonry">
              {images.map((img, index) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => openImage(index)}
                  className="gallery-item"
                  aria-label={`Open ${img.title}`}
                >
                  <img
                    src={img.imageUrl}
                    alt={img.title}
                    loading="lazy"
                    className="gallery-item__image"
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = '/logo1.png';
                    }}
                  />
                  <div className="gallery-item__overlay">
                    <span className="gallery-item__expand">
                      <FaExpandAlt size={15} />
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {selectedIndex !== null && images[selectedIndex] && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Image lightbox"
          className="lightbox animate-fade-in"
          onClick={closeModal}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <div className="lightbox__topbar">
            <span className="lightbox__counter">
              {selectedIndex + 1} / {images.length}
            </span>
            <button
              type="button"
              onClick={closeModal}
              aria-label="Close lightbox"
              className="lightbox__close"
            >
              <FaTimes size={18} />
            </button>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              goPrev();
            }}
            aria-label="Previous image"
            className="lightbox__nav lightbox__nav--prev"
          >
            <FaChevronLeft size={18} />
          </button>

          <div
            className="lightbox__stage"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={images[selectedIndex].imageUrl}
              alt={images[selectedIndex].title}
              className="lightbox__image"
            />
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              goNext();
            }}
            aria-label="Next image"
            className="lightbox__nav lightbox__nav--next"
          >
            <FaChevronRight size={18} />
          </button>
        </div>
      )}
    </div>
  );
};

export default Gallery;
