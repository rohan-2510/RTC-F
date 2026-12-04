import { useEffect, useState, useCallback } from 'react';
import { FaPlus, FaEdit, FaTrash, FaEye, FaEyeSlash } from 'react-icons/fa';
import { heroSlidesService, homepageFeaturesService } from '../../services/homepageService';
import { Modal } from '../components/Modal';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { ImageUploader } from '../components/ImageUploader';
import { useToast } from '../components/ToastContext';
import { ICON_OPTIONS } from '../../utils/iconMap';

const EMPTY_SLIDE = {
  heading: 'DISCIPLINE. STRENGTH. EXCELLENCE.',
  description:
    'Build confidence, develop discipline, and unlock your potential through the art of Taekwondo.',
  button_text: 'Start Your Journey',
  button_link: '/contact',
  image_url: '',
  storage_path: '',
  object_position: 'center center',
  display_order: 0,
  is_published: true,
};

const EMPTY_FEATURE = {
  section_type: 'highlight',
  title: '',
  description: '',
  icon_name: 'FaAward',
  display_order: 0,
  is_published: true,
};

export default function AdminHomepage() {
  const toast = useToast();
  const [tab, setTab] = useState('slides');
  const [slides, setSlides] = useState([]);
  const [features, setFeatures] = useState([]);
  const [loading, setLoading] = useState(true);

  const [editingSlide, setEditingSlide] = useState(null);
  const [editingFeature, setEditingFeature] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [s, f] = await Promise.all([
        heroSlidesService.listAll(),
        homepageFeaturesService.listAll(),
      ]);
      setSlides(s);
      setFeatures(f);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleSaveSlide = async (e) => {
    e.preventDefault();
    if (!editingSlide) return;
    setSaving(true);
    try {
      const payload = {
        heading: editingSlide.heading,
        description: editingSlide.description,
        button_text: editingSlide.button_text,
        button_link: editingSlide.button_link,
        image_url: editingSlide.image_url,
        storage_path: editingSlide.storage_path || '',
        object_position: editingSlide.object_position || 'center center',
        display_order: Number(editingSlide.display_order) || 0,
        is_published: Boolean(editingSlide.is_published),
      };

      if (editingSlide.id) {
        await heroSlidesService.update(editingSlide.id, payload);
        toast.success('Hero slide updated.');
      } else {
        await heroSlidesService.create(payload);
        toast.success('Hero slide added.');
      }
      setEditingSlide(null);
      await loadAll();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleSaveFeature = async (e) => {
    e.preventDefault();
    if (!editingFeature) return;
    setSaving(true);
    try {
      const payload = {
        section_type: editingFeature.section_type,
        title: editingFeature.title.trim(),
        description: editingFeature.description.trim(),
        icon_name: editingFeature.icon_name || 'FaAward',
        display_order: Number(editingFeature.display_order) || 0,
        is_published: Boolean(editingFeature.is_published),
      };

      if (editingFeature.id) {
        await homepageFeaturesService.update(editingFeature.id, payload);
        toast.success('Feature card updated.');
      } else {
        await homepageFeaturesService.create(payload);
        toast.success('Feature card added.');
      }
      setEditingFeature(null);
      await loadAll();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      if (deleteTarget.type === 'slide') {
        await heroSlidesService.remove(deleteTarget.item.id);
      } else {
        await homepageFeaturesService.remove(deleteTarget.item.id);
      }
      toast.success('Item deleted.');
      setDeleteTarget(null);
      await loadAll();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDeleting(false);
    }
  };

  const highlights = features.filter((f) => f.section_type === 'highlight');
  const whyChoose = features.filter((f) => f.section_type === 'why_choose');

  return (
    <div className="admin-panel">
      <div className="admin-panel__header">
        <div className="admin-filter-group">
          {[
            { id: 'slides', label: 'Hero Slideshow' },
            { id: 'highlight', label: 'Academy Highlights' },
            { id: 'why_choose', label: 'Why Choose RTC' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`admin-btn admin-btn--sm ${
                tab === t.id ? 'admin-btn--dark' : 'admin-btn--outline'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => {
            if (tab === 'slides') {
              setEditingSlide({ ...EMPTY_SLIDE, display_order: slides.length + 1 });
            } else {
              setEditingFeature({
                ...EMPTY_FEATURE,
                section_type: tab,
                display_order: (tab === 'highlight' ? highlights.length : whyChoose.length) + 1,
              });
            }
          }}
          className="admin-btn admin-btn--primary"
        >
          <FaPlus size={12} />
          Add {tab === 'slides' ? 'Slide' : 'Card'}
        </button>
      </div>

      <div className="admin-panel__body">
        {loading ? (
          <div className="admin-loading">Loading homepage content...</div>
        ) : tab === 'slides' ? (
          slides.length === 0 ? (
            <div className="admin-empty">No hero slides configured yet.</div>
          ) : (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Image</th>
                    <th>Heading</th>
                    <th>Position</th>
                    <th>Status</th>
                    <th>Order</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {slides.map((slide) => (
                    <tr key={slide.id}>
                      <td>
                        <img src={slide.image_url} alt={slide.heading} className="admin-thumb" />
                      </td>
                      <td><strong>{slide.heading || '—'}</strong></td>
                      <td>{slide.object_position}</td>
                      <td>
                        <span
                          className={`admin-badge ${
                            slide.is_published ? 'admin-badge--published' : 'admin-badge--draft'
                          }`}
                        >
                          {slide.is_published ? 'Active' : 'Disabled'}
                        </span>
                      </td>
                      <td>{slide.display_order}</td>
                      <td>
                        <div className="admin-row-actions">
                          <button
                            type="button"
                            onClick={() => setEditingSlide({ ...slide })}
                            className="admin-btn admin-btn--outline admin-btn--sm"
                          >
                            <FaEdit size={12} />
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              await heroSlidesService.update(slide.id, {
                                is_published: !slide.is_published,
                              });
                              loadAll();
                            }}
                            className="admin-btn admin-btn--outline admin-btn--sm"
                          >
                            {slide.is_published ? <FaEyeSlash size={12} /> : <FaEye size={12} />}
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget({ type: 'slide', item: slide })}
                            className="admin-btn admin-btn--danger admin-btn--sm"
                          >
                            <FaTrash size={11} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Description</th>
                  <th>Icon</th>
                  <th>Status</th>
                  <th>Order</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {(tab === 'highlight' ? highlights : whyChoose).map((item) => (
                  <tr key={item.id}>
                    <td><strong>{item.title}</strong></td>
                    <td style={{ maxWidth: '320px' }}>{item.description}</td>
                    <td>{item.icon_name}</td>
                    <td>
                      <span
                        className={`admin-badge ${
                          item.is_published ? 'admin-badge--published' : 'admin-badge--draft'
                        }`}
                      >
                        {item.is_published ? 'Published' : 'Hidden'}
                      </span>
                    </td>
                    <td>{item.display_order}</td>
                    <td>
                      <div className="admin-row-actions">
                        <button
                          type="button"
                          onClick={() => setEditingFeature({ ...item })}
                          className="admin-btn admin-btn--outline admin-btn--sm"
                        >
                          <FaEdit size={12} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget({ type: 'feature', item })}
                          className="admin-btn admin-btn--danger admin-btn--sm"
                        >
                          <FaTrash size={11} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Slide Modal */}
      <Modal
        open={Boolean(editingSlide)}
        title={editingSlide?.id ? 'Edit Hero Slide' : 'Add Hero Slide'}
        onClose={() => setEditingSlide(null)}
        footer={
          <>
            <button
              type="button"
              onClick={() => setEditingSlide(null)}
              className="admin-btn admin-btn--outline"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="slide-form"
              className="admin-btn admin-btn--primary"
              disabled={saving}
            >
              {saving ? 'Saving...' : 'Save Slide'}
            </button>
          </>
        }
      >
        {editingSlide && (
          <form id="slide-form" onSubmit={handleSaveSlide} className="admin-form">
            <ImageUploader
              label="Slide Photograph"
              currentUrl={editingSlide.image_url}
              folder="slides"
              onUploaded={(url, path) =>
                setEditingSlide({ ...editingSlide, image_url: url, storage_path: path })
              }
            />
            <div className="admin-field">
              <label className="admin-field__label">Heading</label>
              <input
                type="text"
                value={editingSlide.heading || ''}
                onChange={(e) => setEditingSlide({ ...editingSlide, heading: e.target.value })}
                className="admin-field__input"
              />
            </div>
            <div className="admin-field">
              <label className="admin-field__label">Supporting Text</label>
              <textarea
                value={editingSlide.description || ''}
                onChange={(e) => setEditingSlide({ ...editingSlide, description: e.target.value })}
                className="admin-field__textarea"
              />
            </div>
            <div className="admin-form-grid">
              <div className="admin-field">
                <label className="admin-field__label">Button Text</label>
                <input
                  type="text"
                  value={editingSlide.button_text || ''}
                  onChange={(e) =>
                    setEditingSlide({ ...editingSlide, button_text: e.target.value })
                  }
                  className="admin-field__input"
                />
              </div>
              <div className="admin-field">
                <label className="admin-field__label">Button Link</label>
                <input
                  type="text"
                  value={editingSlide.button_link || ''}
                  onChange={(e) =>
                    setEditingSlide({ ...editingSlide, button_link: e.target.value })
                  }
                  className="admin-field__input"
                />
              </div>
            </div>
            <div className="admin-form-grid">
              <div className="admin-field">
                <label className="admin-field__label">Image Framing</label>
                <select
                  value={editingSlide.object_position || 'center center'}
                  onChange={(e) =>
                    setEditingSlide({ ...editingSlide, object_position: e.target.value })
                  }
                  className="admin-field__select"
                >
                  <option value="center top">Top Center</option>
                  <option value="center center">Center</option>
                  <option value="center bottom">Bottom Center</option>
                </select>
              </div>
              <div className="admin-field">
                <label className="admin-field__label">Display Order</label>
                <input
                  type="number"
                  value={editingSlide.display_order}
                  onChange={(e) =>
                    setEditingSlide({ ...editingSlide, display_order: e.target.value })
                  }
                  className="admin-field__input"
                />
              </div>
            </div>
            <label className="admin-checkbox">
              <input
                type="checkbox"
                checked={editingSlide.is_published}
                onChange={(e) =>
                  setEditingSlide({ ...editingSlide, is_published: e.target.checked })
                }
              />
              Enable slide on homepage
            </label>
          </form>
        )}
      </Modal>

      {/* Feature Card Modal */}
      <Modal
        open={Boolean(editingFeature)}
        title={editingFeature?.id ? 'Edit Feature Card' : 'Add Feature Card'}
        onClose={() => setEditingFeature(null)}
        footer={
          <>
            <button
              type="button"
              onClick={() => setEditingFeature(null)}
              className="admin-btn admin-btn--outline"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="feature-form"
              className="admin-btn admin-btn--primary"
              disabled={saving}
            >
              {saving ? 'Saving...' : 'Save Card'}
            </button>
          </>
        }
      >
        {editingFeature && (
          <form id="feature-form" onSubmit={handleSaveFeature} className="admin-form">
            <div className="admin-field">
              <label className="admin-field__label">Title</label>
              <input
                type="text"
                required
                value={editingFeature.title}
                onChange={(e) => setEditingFeature({ ...editingFeature, title: e.target.value })}
                className="admin-field__input"
              />
            </div>
            <div className="admin-field">
              <label className="admin-field__label">Description</label>
              <textarea
                required
                value={editingFeature.description}
                onChange={(e) =>
                  setEditingFeature({ ...editingFeature, description: e.target.value })
                }
                className="admin-field__textarea"
              />
            </div>
            <div className="admin-form-grid">
              <div className="admin-field">
                <label className="admin-field__label">Icon</label>
                <select
                  value={editingFeature.icon_name}
                  onChange={(e) =>
                    setEditingFeature({ ...editingFeature, icon_name: e.target.value })
                  }
                  className="admin-field__select"
                >
                  {ICON_OPTIONS.map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="admin-field">
                <label className="admin-field__label">Display Order</label>
                <input
                  type="number"
                  value={editingFeature.display_order}
                  onChange={(e) =>
                    setEditingFeature({ ...editingFeature, display_order: e.target.value })
                  }
                  className="admin-field__input"
                />
              </div>
            </div>
            <label className="admin-checkbox">
              <input
                type="checkbox"
                checked={editingFeature.is_published}
                onChange={(e) =>
                  setEditingFeature({ ...editingFeature, is_published: e.target.checked })
                }
              />
              Publish on homepage
            </label>
          </form>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Homepage Item"
        message="Are you sure you want to remove this item?"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
