import { useEffect, useState, useCallback } from 'react';
import { FaPlus, FaEdit, FaTrash, FaEye, FaEyeSlash } from 'react-icons/fa';
import { programsService } from '../../services/programsService';
import { Modal } from '../components/Modal';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { ImageUploader } from '../components/ImageUploader';
import { useToast } from '../components/ToastContext';

const EMPTY_PROGRAM = {
  title: '',
  age_group: '',
  description: '',
  training_details: '',
  image_url: '',
  storage_path: '',
  display_order: 0,
  is_published: true,
};

export default function AdminPrograms() {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setItems(await programsService.listAll());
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
        title: editing.title.trim(),
        age_group: editing.age_group || '',
        description: editing.description.trim(),
        training_details: editing.training_details || '',
        image_url: editing.image_url || '',
        storage_path: editing.storage_path || '',
        display_order: Number(editing.display_order) || 0,
        is_published: Boolean(editing.is_published),
      };

      if (editing.id) {
        await programsService.update(editing.id, payload);
        toast.success('Program updated.');
      } else {
        await programsService.create(payload);
        toast.success('Program added.');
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
      await programsService.update(item.id, { is_published: !item.is_published });
      toast.success(item.is_published ? 'Program hidden.' : 'Program published.');
      await load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await programsService.remove(deleteTarget.id);
      toast.success('Program deleted.');
      setDeleteTarget(null);
      await load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="admin-panel">
      <div className="admin-panel__header">
        <h2 className="admin-panel__title">Training Programs</h2>
        <button
          type="button"
          onClick={() => setEditing({ ...EMPTY_PROGRAM, display_order: items.length + 1 })}
          className="admin-btn admin-btn--primary"
        >
          <FaPlus size={12} />
          Add Program
        </button>
      </div>

      <div className="admin-panel__body">
        {loading ? (
          <div className="admin-loading">Loading training programs...</div>
        ) : items.length === 0 ? (
          <div className="admin-empty">No training programs found.</div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Image</th>
                  <th>Program Title</th>
                  <th>Age Group</th>
                  <th>Status</th>
                  <th>Order</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id}>
                    <td>
                      {item.image_url && (
                        <img src={item.image_url} alt={item.title} className="admin-thumb" />
                      )}
                    </td>
                    <td><strong>{item.title}</strong></td>
                    <td>{item.age_group || '—'}</td>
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
        title={editing?.id ? 'Edit Training Program' : 'Add Training Program'}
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
              form="program-form"
              className="admin-btn admin-btn--primary"
              disabled={saving}
            >
              {saving ? 'Saving...' : 'Save Program'}
            </button>
          </>
        }
      >
        {editing && (
          <form id="program-form" onSubmit={handleSave} className="admin-form">
            <div className="admin-form-grid">
              <div className="admin-field">
                <label className="admin-field__label">Program Title</label>
                <input
                  type="text"
                  required
                  value={editing.title}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                  className="admin-field__input"
                />
              </div>
              <div className="admin-field">
                <label className="admin-field__label">Age Group</label>
                <input
                  type="text"
                  value={editing.age_group || ''}
                  onChange={(e) => setEditing({ ...editing, age_group: e.target.value })}
                  placeholder="e.g. Ages 7–12 Years"
                  className="admin-field__input"
                />
              </div>
            </div>

            <div className="admin-field">
              <label className="admin-field__label">Short Description</label>
              <textarea
                required
                value={editing.description}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                className="admin-field__textarea"
              />
            </div>

            <div className="admin-field">
              <label className="admin-field__label">Training Details</label>
              <textarea
                value={editing.training_details || ''}
                onChange={(e) => setEditing({ ...editing, training_details: e.target.value })}
                className="admin-field__textarea"
              />
            </div>

            <ImageUploader
              label="Featured Program Photograph"
              currentUrl={editing.image_url}
              folder="programs"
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
                  Publish on homepage
                </label>
              </div>
            </div>
          </form>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Program"
        message={`Delete "${deleteTarget?.title}"?`}
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
