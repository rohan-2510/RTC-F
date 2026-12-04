import { useEffect, useState, useRef, useCallback } from 'react';
import {
  FaPlus,
  FaSearch,
  FaTrash,
  FaEdit,
  FaStar,
  FaEye,
  FaEyeSlash,
  FaArrowUp,
  FaArrowDown,
  FaCloudUploadAlt,
} from 'react-icons/fa';
import { galleryService } from '../../services/galleryService';
import { validateImageFile } from '../../utils/imageUpload';
import { Modal } from '../components/Modal';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { useToast } from '../components/ToastContext';

export default function AdminGallery() {
  const toast = useToast();
  const fileInputRef = useRef(null);

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');

  // Multi-upload modal state
  const [uploadOpen, setUploadOpen] = useState(false);
  const [pendingFiles, setPendingFiles] = useState([]);
  const [uploading, setUploading] = useState(false);

  // Edit modal state
  const [editing, setEditing] = useState(null);
  const [savingEdit, setSavingEdit] = useState(false);

  // Delete dialog state
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadGallery = useCallback(async () => {
    setLoading(true);
    try {
      const data = await galleryService.listAll();
      setItems(data);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadGallery();
  }, [loadGallery]);

  const handleSelectFiles = (e) => {
    const selected = Array.from(e.target.files || []);
    const valid = [];
    selected.forEach((file) => {
      const err = validateImageFile(file);
      if (err) {
        toast.error(err);
      } else {
        valid.push({
          file,
          previewUrl: URL.createObjectURL(file),
          title: file.name.replace(/\.[^/.]+$/, ''),
          description: '',
          isFeatured: false,
          isPublished: true,
        });
      }
    });
    setPendingFiles((prev) => [...prev, ...valid]);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const closeUploadModal = () => {
    pendingFiles.forEach((p) => URL.revokeObjectURL(p.previewUrl));
    setPendingFiles([]);
    setUploadOpen(false);
  };

  const handleUploadAll = async () => {
    if (pendingFiles.length === 0) return;
    setUploading(true);
    let successCount = 0;

    try {
      for (let i = 0; i < pendingFiles.length; i++) {
        const entry = pendingFiles[i];
        await galleryService.uploadAndCreate({
          file: entry.file,
          title: entry.title,
          description: entry.description,
          isFeatured: entry.isFeatured,
          isPublished: entry.isPublished,
          displayOrder: items.length + i + 1,
        });
        successCount += 1;
      }
      toast.success(`Uploaded ${successCount} photograph${successCount > 1 ? 's' : ''}.`);
      closeUploadModal();
      await loadGallery();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editing) return;
    setSavingEdit(true);
    try {
      await galleryService.update(editing.id, {
        title: editing.title,
        description: editing.description,
        is_featured: editing.is_featured,
        is_published: editing.is_published,
        display_order: Number(editing.display_order) || 0,
      });
      toast.success('Photo updated.');
      setEditing(null);
      await loadGallery();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSavingEdit(false);
    }
  };

  const togglePublish = async (item) => {
    try {
      await galleryService.update(item.id, { is_published: !item.is_published });
      toast.success(item.is_published ? 'Photo unpublished.' : 'Photo published.');
      await loadGallery();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const toggleFeatured = async (item) => {
    try {
      await galleryService.update(item.id, { is_featured: !item.is_featured });
      toast.success(item.is_featured ? 'Removed from featured.' : 'Marked as featured.');
      await loadGallery();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const moveOrder = async (index, direction) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= items.length) return;
    const current = items[index];
    const swap = items[targetIndex];
    try {
      await Promise.all([
        galleryService.update(current.id, { display_order: swap.display_order }),
        galleryService.update(swap.id, { display_order: current.display_order }),
      ]);
      await loadGallery();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await galleryService.removeWithMedia(deleteTarget);
      toast.success('Photo deleted.');
      setDeleteTarget(null);
      await loadGallery();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDeleting(false);
    }
  };

  const filtered = items.filter((item) => {
    const matchesSearch =
      item.title?.toLowerCase().includes(search.toLowerCase()) ||
      item.description?.toLowerCase().includes(search.toLowerCase());
    if (!matchesSearch) return false;
    if (filter === 'published') return item.is_published;
    if (filter === 'draft') return !item.is_published;
    if (filter === 'featured') return item.is_featured;
    return true;
  });

  return (
    <div className="admin-panel">
      <div className="admin-panel__header">
        <h2 className="admin-panel__title">Gallery Management</h2>
        <button
          type="button"
          onClick={() => setUploadOpen(true)}
          className="admin-btn admin-btn--primary"
        >
          <FaPlus size={12} />
          Add Images
        </button>
      </div>

      <div className="admin-panel__body">
        <div className="admin-toolbar">
          <div className="admin-search">
            <FaSearch className="admin-search__icon" size={14} />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search photos by title or caption..."
              className="admin-search__input"
            />
          </div>

          <div className="admin-filter-group">
            {[
              { id: 'all', label: 'All' },
              { id: 'published', label: 'Published' },
              { id: 'draft', label: 'Unpublished' },
              { id: 'featured', label: 'Featured' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`admin-btn admin-btn--sm ${
                  filter === tab.id ? 'admin-btn--dark' : 'admin-btn--outline'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="admin-loading">Loading gallery photographs...</div>
        ) : filtered.length === 0 ? (
          <div className="admin-empty">
            No gallery photographs found. Click &ldquo;Add Images&rdquo; to upload photos.
          </div>
        ) : (
          <div className="admin-media-grid">
            {filtered.map((item, idx) => (
              <div key={item.id} className="admin-media-card">
                <div className="admin-media-card__img-wrap">
                  <img
                    src={item.image_url}
                    alt={item.title}
                    className="admin-media-card__img"
                    loading="lazy"
                  />
                </div>
                <div className="admin-media-card__body">
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                    <span
                      className={`admin-badge ${
                        item.is_published ? 'admin-badge--published' : 'admin-badge--draft'
                      }`}
                    >
                      {item.is_published ? 'Published' : 'Hidden'}
                    </span>
                    {item.is_featured && (
                      <span className="admin-badge admin-badge--featured">Featured</span>
                    )}
                  </div>

                  <div className="admin-media-card__title">{item.title}</div>
                  {item.description && (
                    <p className="admin-media-card__desc">{item.description}</p>
                  )}

                  <div className="admin-row-actions" style={{ flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      onClick={() => setEditing({ ...item })}
                      className="admin-btn admin-btn--outline admin-btn--sm"
                      title="Edit caption"
                    >
                      <FaEdit size={12} />
                    </button>
                    <button
                      type="button"
                      onClick={() => togglePublish(item)}
                      className="admin-btn admin-btn--outline admin-btn--sm"
                      title={item.is_published ? 'Unpublish' : 'Publish'}
                    >
                      {item.is_published ? <FaEyeSlash size={12} /> : <FaEye size={12} />}
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleFeatured(item)}
                      className="admin-btn admin-btn--outline admin-btn--sm"
                      title="Toggle featured"
                    >
                      <FaStar size={12} color={item.is_featured ? '#DC2626' : undefined} />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveOrder(idx, -1)}
                      disabled={idx === 0}
                      className="admin-btn admin-btn--outline admin-btn--sm"
                      title="Move up"
                    >
                      <FaArrowUp size={11} />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveOrder(idx, 1)}
                      disabled={idx === filtered.length - 1}
                      className="admin-btn admin-btn--outline admin-btn--sm"
                      title="Move down"
                    >
                      <FaArrowDown size={11} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(item)}
                      className="admin-btn admin-btn--danger admin-btn--sm"
                      title="Delete photo"
                    >
                      <FaTrash size={11} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Multi-Upload Modal */}
      <Modal
        open={uploadOpen}
        title="Upload Gallery Photographs"
        onClose={closeUploadModal}
        footer={
          <>
            <button
              type="button"
              onClick={closeUploadModal}
              className="admin-btn admin-btn--outline"
              disabled={uploading}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleUploadAll}
              className="admin-btn admin-btn--primary"
              disabled={uploading || pendingFiles.length === 0}
            >
              {uploading ? 'Uploading...' : `Publish ${pendingFiles.length || ''} Photo(s)`}
            </button>
          </>
        }
      >
        <div className="admin-form">
          <div
            className="uploader-dropzone"
            onClick={() => fileInputRef.current?.click()}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') fileInputRef.current?.click();
            }}
          >
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp,image/gif"
              onChange={handleSelectFiles}
              hidden
            />
            <FaCloudUploadAlt size={28} style={{ margin: '0 auto 8px', color: 'var(--color-primary)' }} />
            <p style={{ fontWeight: 600 }}>Select one or multiple photographs</p>
            <p style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)' }}>
              Works on desktop &amp; mobile devices (JPEG, PNG, WebP, GIF up to 5 MB each)
            </p>
          </div>

          {pendingFiles.map((entry, idx) => (
            <div
              key={entry.previewUrl}
              style={{
                display: 'grid',
                gridTemplateColumns: '88px 1fr',
                gap: '12px',
                padding: '12px',
                border: '1px solid var(--color-border-light)',
                borderRadius: '6px',
              }}
            >
              <img
                src={entry.previewUrl}
                alt={entry.title}
                style={{ width: '88px', height: '88px', objectFit: 'cover', borderRadius: '4px' }}
              />
              <div className="admin-form" style={{ gap: '8px' }}>
                <input
                  type="text"
                  value={entry.title}
                  onChange={(e) => {
                    const next = [...pendingFiles];
                    next[idx].title = e.target.value;
                    setPendingFiles(next);
                  }}
                  placeholder="Photo title"
                  className="admin-field__input"
                />
                <input
                  type="text"
                  value={entry.description}
                  onChange={(e) => {
                    const next = [...pendingFiles];
                    next[idx].description = e.target.value;
                    setPendingFiles(next);
                  }}
                  placeholder="Optional caption or description"
                  className="admin-field__input"
                />
              </div>
            </div>
          ))}
        </div>
      </Modal>

      {/* Edit Modal */}
      <Modal
        open={Boolean(editing)}
        title="Edit Photograph Details"
        onClose={() => setEditing(null)}
        footer={
          <>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="admin-btn admin-btn--outline"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="edit-gallery-form"
              className="admin-btn admin-btn--primary"
              disabled={savingEdit}
            >
              {savingEdit ? 'Saving...' : 'Save Changes'}
            </button>
          </>
        }
      >
        {editing && (
          <form id="edit-gallery-form" onSubmit={handleSaveEdit} className="admin-form">
            <div className="admin-field">
              <label className="admin-field__label">Title</label>
              <input
                type="text"
                required
                value={editing.title}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                className="admin-field__input"
              />
            </div>
            <div className="admin-field">
              <label className="admin-field__label">Description / Caption</label>
              <textarea
                value={editing.description || ''}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                className="admin-field__textarea"
              />
            </div>
            <div className="admin-field">
              <label className="admin-field__label">Display Order</label>
              <input
                type="number"
                value={editing.display_order}
                onChange={(e) => setEditing({ ...editing, display_order: e.target.value })}
                className="admin-field__input"
              />
            </div>
            <label className="admin-checkbox">
              <input
                type="checkbox"
                checked={editing.is_featured}
                onChange={(e) => setEditing({ ...editing, is_featured: e.target.checked })}
              />
              Featured photograph
            </label>
            <label className="admin-checkbox">
              <input
                type="checkbox"
                checked={editing.is_published}
                onChange={(e) => setEditing({ ...editing, is_published: e.target.checked })}
              />
              Published on public gallery
            </label>
          </form>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Photograph"
        message={`Delete "${deleteTarget?.title}" permanently from storage and gallery?`}
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
