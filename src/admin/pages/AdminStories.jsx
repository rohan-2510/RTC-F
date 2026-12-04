import { useEffect, useState, useCallback } from 'react';
import { FaPlus, FaEdit, FaTrash, FaEye, FaEyeSlash, FaSearch } from 'react-icons/fa';
import { storiesService } from '../../services/storiesService';
import { Modal } from '../components/Modal';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { ImageUploader } from '../components/ImageUploader';
import { useToast } from '../components/ToastContext';

const EMPTY_STORY = {
  student_name: '',
  role_or_title: 'Student',
  achievement: '',
  story: '',
  testimonial: '',
  image_url: '',
  storage_path: '',
  display_order: 0,
  is_published: true,
};

export default function AdminStories() {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setItems(await storiesService.listAll());
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    load();
  }, [load]);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      const payload = {
        student_name: editing.student_name.trim(),
        role_or_title: editing.role_or_title.trim() || 'Student',
        achievement: editing.achievement || '',
        story: editing.story || '',
        testimonial: editing.testimonial.trim(),
        image_url: editing.image_url || '',
        storage_path: editing.storage_path || '',
        display_order: Number(editing.display_order) || 0,
        is_published: Boolean(editing.is_published),
      };

      if (editing.id) {
        await storiesService.update(editing.id, payload);
        toast.success('Student story updated.');
      } else {
        await storiesService.create(payload);
        toast.success('Student story created.');
      }
      setEditing(null);
      await load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const togglePublish = async (item) => {
    try {
      await storiesService.update(item.id, { is_published: !item.is_published });
      toast.success(item.is_published ? 'Story unpublished.' : 'Story published.');
      await load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await storiesService.remove(deleteTarget.id);
      toast.success('Student story deleted.');
      setDeleteTarget(null);
      await load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDeleting(false);
    }
  };

  const filtered = items.filter(
    (s) =>
      s.student_name?.toLowerCase().includes(search.toLowerCase()) ||
      s.testimonial?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="admin-panel">
      <div className="admin-panel__header">
        <h2 className="admin-panel__title">Student Stories &amp; Testimonials</h2>
        <button
          type="button"
          onClick={() => setEditing({ ...EMPTY_STORY, display_order: items.length + 1 })}
          className="admin-btn admin-btn--primary"
        >
          <FaPlus size={12} />
          Add Story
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
              placeholder="Search by student name or quote..."
              className="admin-search__input"
            />
          </div>
        </div>

        {loading ? (
          <div className="admin-loading">Loading student stories...</div>
        ) : filtered.length === 0 ? (
          <div className="admin-empty">No student stories found.</div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Role / Title</th>
                  <th>Testimonial</th>
                  <th>Status</th>
                  <th>Order</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        {item.image_url && (
                          <img src={item.image_url} alt={item.student_name} className="admin-thumb" />
                        )}
                        <strong>{item.student_name}</strong>
                      </div>
                    </td>
                    <td>{item.role_or_title}</td>
                    <td style={{ maxWidth: '320px' }}>{item.testimonial}</td>
                    <td>
                      <span
                        className={`admin-badge ${
                          item.is_published ? 'admin-badge--published' : 'admin-badge--draft'
                        }`}
                      >
                        {item.is_published ? 'Published' : 'Draft'}
                      </span>
                    </td>
                    <td>{item.display_order}</td>
                    <td>
                      <div className="admin-row-actions">
                        <button
                          type="button"
                          onClick={() => setEditing({ ...item })}
                          className="admin-btn admin-btn--outline admin-btn--sm"
                        >
                          <FaEdit size={12} />
                        </button>
                        <button
                          type="button"
                          onClick={() => togglePublish(item)}
                          className="admin-btn admin-btn--outline admin-btn--sm"
                        >
                          {item.is_published ? <FaEyeSlash size={12} /> : <FaEye size={12} />}
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(item)}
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

      <Modal
        open={Boolean(editing)}
        title={editing?.id ? 'Edit Student Story' : 'Add Student Story'}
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
              form="story-form"
              className="admin-btn admin-btn--primary"
              disabled={saving}
            >
              {saving ? 'Saving...' : 'Save Story'}
            </button>
          </>
        }
      >
        {editing && (
          <form id="story-form" onSubmit={handleSave} className="admin-form">
            <div className="admin-form-grid">
              <div className="admin-field">
                <label className="admin-field__label">Student Name</label>
                <input
                  type="text"
                  required
                  value={editing.student_name}
                  onChange={(e) => setEditing({ ...editing, student_name: e.target.value })}
                  className="admin-field__input"
                />
              </div>
              <div className="admin-field">
                <label className="admin-field__label">Role or Title</label>
                <input
                  type="text"
                  value={editing.role_or_title}
                  onChange={(e) => setEditing({ ...editing, role_or_title: e.target.value })}
                  className="admin-field__input"
                />
              </div>
            </div>

            <div className="admin-field">
              <label className="admin-field__label">Achievement (Optional)</label>
              <input
                type="text"
                value={editing.achievement || ''}
                onChange={(e) => setEditing({ ...editing, achievement: e.target.value })}
                className="admin-field__input"
              />
            </div>

            <div className="admin-field">
              <label className="admin-field__label">Testimonial Quote</label>
              <textarea
                required
                value={editing.testimonial}
                onChange={(e) => setEditing({ ...editing, testimonial: e.target.value })}
                className="admin-field__textarea"
              />
            </div>

            <div className="admin-field">
              <label className="admin-field__label">Detailed Story (Optional)</label>
              <textarea
                value={editing.story || ''}
                onChange={(e) => setEditing({ ...editing, story: e.target.value })}
                className="admin-field__textarea"
              />
            </div>

            <ImageUploader
              label="Student Photograph (Optional)"
              currentUrl={editing.image_url}
              folder="stories"
              onUploaded={(url, path) =>
                setEditing({ ...editing, image_url: url, storage_path: path })
              }
            />

            <div className="admin-form-grid">
              <div className="admin-field">
                <label className="admin-field__label">Display Order</label>
                <input
                  type="number"
                  value={editing.display_order}
                  onChange={(e) => setEditing({ ...editing, display_order: e.target.value })}
                  className="admin-field__input"
                />
              </div>
              <div className="admin-field" style={{ justifyContent: 'flex-end' }}>
                <label className="admin-checkbox">
                  <input
                    type="checkbox"
                    checked={editing.is_published}
                    onChange={(e) => setEditing({ ...editing, is_published: e.target.checked })}
                  />
                  Publish on website
                </label>
              </div>
            </div>
          </form>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Student Story"
        message={`Delete story by "${deleteTarget?.student_name}"?`}
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
