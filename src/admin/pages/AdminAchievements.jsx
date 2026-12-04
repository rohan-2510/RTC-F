import { useEffect, useState, useCallback } from 'react';
import { FaPlus, FaEdit, FaTrash, FaEye, FaEyeSlash, FaSearch } from 'react-icons/fa';
import { achievementsService } from '../../services/achievementsService';
import { Modal } from '../components/Modal';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { ImageUploader } from '../components/ImageUploader';
import { useToast } from '../components/ToastContext';

const EMPTY_ACHIEVEMENT = {
  competition_name: '',
  student_name: '',
  competition_date: '',
  medal_award: '',
  description: '',
  certificate_image_url: '',
  certificate_storage_path: '',
  event_image_url: '',
  event_storage_path: '',
  display_order: 0,
  is_published: true,
};

export default function AdminAchievements() {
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
      setItems(await achievementsService.listAll());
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
        competition_name: editing.competition_name.trim(),
        student_name: editing.student_name.trim(),
        competition_date: editing.competition_date || null,
        medal_award: editing.medal_award || '',
        description: editing.description || '',
        certificate_image_url: editing.certificate_image_url || '',
        certificate_storage_path: editing.certificate_storage_path || '',
        event_image_url: editing.event_image_url || '',
        event_storage_path: editing.event_storage_path || '',
        display_order: Number(editing.display_order) || 0,
        is_published: Boolean(editing.is_published),
      };

      if (editing.id) {
        await achievementsService.update(editing.id, payload);
        toast.success('Achievement updated.');
      } else {
        await achievementsService.create(payload);
        toast.success('Achievement added.');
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
      await achievementsService.update(item.id, { is_published: !item.is_published });
      toast.success(item.is_published ? 'Achievement hidden.' : 'Achievement published.');
      await load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await achievementsService.remove(deleteTarget.id);
      toast.success('Achievement deleted.');
      setDeleteTarget(null);
      await load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDeleting(false);
    }
  };

  const filtered = items.filter(
    (a) =>
      a.competition_name?.toLowerCase().includes(search.toLowerCase()) ||
      a.student_name?.toLowerCase().includes(search.toLowerCase()) ||
      a.medal_award?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="admin-panel">
      <div className="admin-panel__header">
        <h2 className="admin-panel__title">Achievements &amp; Events</h2>
        <button
          type="button"
          onClick={() => setEditing({ ...EMPTY_ACHIEVEMENT, display_order: items.length + 1 })}
          className="admin-btn admin-btn--primary"
        >
          <FaPlus size={12} />
          Add Achievement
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
              placeholder="Search competitions, students, medals..."
              className="admin-search__input"
            />
          </div>
        </div>

        {loading ? (
          <div className="admin-loading">Loading achievements...</div>
        ) : filtered.length === 0 ? (
          <div className="admin-empty">No achievements recorded yet.</div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Competition</th>
                  <th>Student</th>
                  <th>Medal / Award</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((item) => (
                  <tr key={item.id}>
                    <td><strong>{item.competition_name}</strong></td>
                    <td>{item.student_name}</td>
                    <td>{item.medal_award || '—'}</td>
                    <td>{item.competition_date || '—'}</td>
                    <td>
                      <span
                        className={`admin-badge ${
                          item.is_published ? 'admin-badge--published' : 'admin-badge--draft'
                        }`}
                      >
                        {item.is_published ? 'Published' : 'Hidden'}
                      </span>
                    </td>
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
        title={editing?.id ? 'Edit Achievement' : 'Add Achievement'}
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
              form="achievement-form"
              className="admin-btn admin-btn--primary"
              disabled={saving}
            >
              {saving ? 'Saving...' : 'Save Achievement'}
            </button>
          </>
        }
      >
        {editing && (
          <form id="achievement-form" onSubmit={handleSave} className="admin-form">
            <div className="admin-form-grid">
              <div className="admin-field">
                <label className="admin-field__label">Competition Name</label>
                <input
                  type="text"
                  required
                  value={editing.competition_name}
                  onChange={(e) => setEditing({ ...editing, competition_name: e.target.value })}
                  className="admin-field__input"
                />
              </div>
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
            </div>

            <div className="admin-form-grid">
              <div className="admin-field">
                <label className="admin-field__label">Competition Date</label>
                <input
                  type="date"
                  value={editing.competition_date || ''}
                  onChange={(e) => setEditing({ ...editing, competition_date: e.target.value })}
                  className="admin-field__input"
                />
              </div>
              <div className="admin-field">
                <label className="admin-field__label">Medal / Award</label>
                <input
                  type="text"
                  value={editing.medal_award || ''}
                  onChange={(e) => setEditing({ ...editing, medal_award: e.target.value })}
                  placeholder="e.g. Bronze Medal"
                  className="admin-field__input"
                />
              </div>
            </div>

            <div className="admin-field">
              <label className="admin-field__label">Description</label>
              <textarea
                value={editing.description || ''}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                className="admin-field__textarea"
              />
            </div>

            <ImageUploader
              label="Certificate Photograph"
              currentUrl={editing.certificate_image_url}
              folder="achievements"
              onUploaded={(url, path) =>
                setEditing({
                  ...editing,
                  certificate_image_url: url,
                  certificate_storage_path: path,
                })
              }
            />

            <ImageUploader
              label="Event Photograph"
              currentUrl={editing.event_image_url}
              folder="achievements"
              onUploaded={(url, path) =>
                setEditing({ ...editing, event_image_url: url, event_storage_path: path })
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
        title="Delete Achievement"
        message={`Delete "${deleteTarget?.competition_name}" for ${deleteTarget?.student_name}?`}
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
