import { useEffect, useState, useCallback } from 'react';
import { FaPlus, FaTrash, FaSave } from 'react-icons/fa';
import { coachService } from '../../services/coachService';
import { ImageUploader } from '../components/ImageUploader';
import { useToast } from '../components/ToastContext';
import { ICON_OPTIONS } from '../../utils/iconMap';

const DEFAULT_COACH = {
  id: null,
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
    { icon: 'FaGraduationCap', title: 'WTF Certified', description: 'World Taekwondo Federation globally certified Instructor.' },
    { icon: 'FaTrophy', title: 'National Level', description: 'Former National Level Competitor with multiple accolades.' },
    { icon: 'FaHandshake', title: 'Youth Development', description: 'Specializes in building unparalleled confidence in children and teens.' },
    { icon: 'FaMedal', title: '15+ Years', description: 'Decades of dedicated coaching and martial arts leadership experience.' },
  ],
  is_published: true,
};

export default function AdminCoach() {
  const toast = useToast();
  const [form, setForm] = useState(DEFAULT_COACH);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await coachService.getProfile();
      if (data) {
        setForm({
          ...DEFAULT_COACH,
          ...data,
          credentials: Array.isArray(data.credentials) ? data.credentials : DEFAULT_COACH.credentials,
        });
      }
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
    setSaving(true);
    try {
      const saved = await coachService.upsertProfile(form.id, {
        name: form.name.trim(),
        dan_rank: form.dan_rank.trim(),
        intro: form.intro,
        biography: form.biography,
        philosophy_quote: form.philosophy_quote,
        profile_image_url: form.profile_image_url,
        secondary_image_1_url: form.secondary_image_1_url,
        secondary_image_2_url: form.secondary_image_2_url,
        credentials: form.credentials,
        is_published: Boolean(form.is_published),
      });
      setForm((prev) => ({ ...prev, id: saved.id }));
      toast.success('Coach profile saved.');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const updateCredential = (idx, key, value) => {
    const next = [...form.credentials];
    next[idx] = { ...next[idx], [key]: value };
    setForm({ ...form, credentials: next });
  };

  const addCredential = () => {
    setForm({
      ...form,
      credentials: [...form.credentials, { icon: 'FaMedal', title: '', description: '' }],
    });
  };

  const removeCredential = (idx) => {
    setForm({
      ...form,
      credentials: form.credentials.filter((_, i) => i !== idx),
    });
  };

  if (loading) {
    return <div className="admin-loading">Loading coach profile...</div>;
  }

  return (
    <div className="admin-panel">
      <div className="admin-panel__header">
        <h2 className="admin-panel__title">Coach Profile Management</h2>
        <button
          type="submit"
          form="coach-profile-form"
          className="admin-btn admin-btn--primary"
          disabled={saving}
        >
          <FaSave size={13} />
          {saving ? 'Saving...' : 'Save Profile'}
        </button>
      </div>

      <div className="admin-panel__body">
        <form id="coach-profile-form" onSubmit={handleSave} className="admin-form">
          <div className="admin-form-grid">
            <div className="admin-field">
              <label className="admin-field__label">Coach Name</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="admin-field__input"
              />
            </div>
            <div className="admin-field">
              <label className="admin-field__label">Dan Rank</label>
              <input
                type="text"
                required
                value={form.dan_rank}
                onChange={(e) => setForm({ ...form, dan_rank: e.target.value })}
                className="admin-field__input"
              />
            </div>
          </div>

          <div className="admin-field">
            <label className="admin-field__label">Hero Introduction</label>
            <textarea
              value={form.intro || ''}
              onChange={(e) => setForm({ ...form, intro: e.target.value })}
              className="admin-field__textarea"
            />
          </div>

          <div className="admin-field">
            <label className="admin-field__label">Biography (separate paragraphs with blank lines)</label>
            <textarea
              required
              style={{ minHeight: '150px' }}
              value={form.biography}
              onChange={(e) => setForm({ ...form, biography: e.target.value })}
              className="admin-field__textarea"
            />
          </div>

          <div className="admin-field">
            <label className="admin-field__label">Training Philosophy Quote</label>
            <textarea
              value={form.philosophy_quote || ''}
              onChange={(e) => setForm({ ...form, philosophy_quote: e.target.value })}
              className="admin-field__textarea"
            />
          </div>

          <div className="admin-form-grid">
            <ImageUploader
              label="Primary Coach Portrait"
              currentUrl={form.profile_image_url}
              folder="coach"
              onUploaded={(url) => setForm({ ...form, profile_image_url: url })}
            />
            <ImageUploader
              label="Secondary Photo 1"
              currentUrl={form.secondary_image_1_url}
              folder="coach"
              onUploaded={(url) => setForm({ ...form, secondary_image_1_url: url })}
            />
          </div>

          <ImageUploader
            label="Secondary Photo 2"
            currentUrl={form.secondary_image_2_url}
            folder="coach"
            onUploaded={(url) => setForm({ ...form, secondary_image_2_url: url })}
          />

          <div style={{ marginTop: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <span className="admin-field__label">Qualifications &amp; Credentials</span>
              <button
                type="button"
                onClick={addCredential}
                className="admin-btn admin-btn--outline admin-btn--sm"
              >
                <FaPlus size={11} />
                Add Credential
              </button>
            </div>

            <div className="admin-form" style={{ gap: '12px' }}>
              {form.credentials.map((cred, idx) => (
                <div
                  key={idx}
                  style={{
                    padding: '14px',
                    border: '1px solid var(--color-border-light)',
                    borderRadius: '6px',
                    display: 'grid',
                    gap: '10px',
                  }}
                >
                  <div className="admin-form-grid">
                    <select
                      value={cred.icon || 'FaMedal'}
                      onChange={(e) => updateCredential(idx, 'icon', e.target.value)}
                      className="admin-field__select"
                    >
                      {ICON_OPTIONS.map((iconName) => (
                        <option key={iconName} value={iconName}>
                          {iconName}
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      value={cred.title}
                      onChange={(e) => updateCredential(idx, 'title', e.target.value)}
                      placeholder="Credential title"
                      className="admin-field__input"
                    />
                  </div>
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <input
                      type="text"
                      value={cred.description}
                      onChange={(e) => updateCredential(idx, 'description', e.target.value)}
                      placeholder="Description"
                      className="admin-field__input"
                    />
                    <button
                      type="button"
                      onClick={() => removeCredential(idx)}
                      className="admin-btn admin-btn--danger admin-btn--sm"
                    >
                      <FaTrash size={11} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <label className="admin-checkbox">
            <input
              type="checkbox"
              checked={form.is_published}
              onChange={(e) => setForm({ ...form, is_published: e.target.checked })}
            />
            Publish coach profile on public website
          </label>
        </form>
      </div>
    </div>
  );
}
