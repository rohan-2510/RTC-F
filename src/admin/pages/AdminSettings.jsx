import { useEffect, useState, useCallback } from 'react';
import { FaSave } from 'react-icons/fa';
import { settingsService } from '../../services/settingsService';
import { useSiteSettings } from '../../hooks/useSiteSettings';
import { useToast } from '../components/ToastContext';

export default function AdminSettings() {
  const toast = useToast();
  const { settings: currentSettings, refreshSettings } = useSiteSettings();
  const [form, setForm] = useState(currentSettings);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await settingsService.getSettings();
      if (data) setForm(data);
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
      const saved = await settingsService.saveSettings(form.id, {
        academy_name: form.academy_name.trim(),
        short_name: form.short_name?.trim() || 'RTC Taekwondo Academy',
        address: form.address.trim(),
        phone_display: form.phone_display.trim(),
        phone_href: `tel:${form.phone_display.replace(/\s+/g, '')}`,
        email: form.email.trim(),
        whatsapp_number: form.whatsapp_number.replace(/\D/g, ''),
        map_embed_url: form.map_embed_url.trim(),
        instagram_url: form.instagram_url?.trim() || '',
        youtube_url: form.youtube_url?.trim() || '',
        facebook_url: form.facebook_url?.trim() || '',
      });
      setForm(saved);
      await refreshSettings();
      toast.success('Contact & website settings updated.');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="admin-loading">Loading website settings...</div>;
  }

  return (
    <div className="admin-panel">
      <div className="admin-panel__header">
        <h2 className="admin-panel__title">Contact Information &amp; Website Settings</h2>
        <button
          type="submit"
          form="settings-form"
          className="admin-btn admin-btn--primary"
          disabled={saving}
        >
          <FaSave size={13} />
          {saving ? 'Saving...' : 'Save Settings'}
        </button>
      </div>

      <div className="admin-panel__body">
        <form id="settings-form" onSubmit={handleSave} className="admin-form">
          <div className="admin-form-grid">
            <div className="admin-field">
              <label className="admin-field__label">Academy Name</label>
              <input
                type="text"
                required
                value={form.academy_name || ''}
                onChange={(e) => setForm({ ...form, academy_name: e.target.value })}
                className="admin-field__input"
              />
            </div>
            <div className="admin-field">
              <label className="admin-field__label">Short Brand Name</label>
              <input
                type="text"
                value={form.short_name || ''}
                onChange={(e) => setForm({ ...form, short_name: e.target.value })}
                className="admin-field__input"
              />
            </div>
          </div>

          <div className="admin-field">
            <label className="admin-field__label">Academy Address</label>
            <textarea
              required
              value={form.address || ''}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="admin-field__textarea"
            />
          </div>

          <div className="admin-form-grid">
            <div className="admin-field">
              <label className="admin-field__label">Phone Number</label>
              <input
                type="text"
                required
                value={form.phone_display || ''}
                onChange={(e) => setForm({ ...form, phone_display: e.target.value })}
                className="admin-field__input"
              />
            </div>
            <div className="admin-field">
              <label className="admin-field__label">WhatsApp Number (with country code)</label>
              <input
                type="text"
                required
                value={form.whatsapp_number || ''}
                onChange={(e) => setForm({ ...form, whatsapp_number: e.target.value })}
                className="admin-field__input"
              />
            </div>
          </div>

          <div className="admin-field">
            <label className="admin-field__label">Contact Email</label>
            <input
              type="email"
              required
              value={form.email || ''}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="admin-field__input"
            />
          </div>

          <div className="admin-field">
            <label className="admin-field__label">Google Maps Embed URL</label>
            <input
              type="url"
              required
              value={form.map_embed_url || ''}
              onChange={(e) => setForm({ ...form, map_embed_url: e.target.value })}
              className="admin-field__input"
            />
          </div>

          <div className="admin-form-grid">
            <div className="admin-field">
              <label className="admin-field__label">Instagram URL</label>
              <input
                type="url"
                value={form.instagram_url || ''}
                onChange={(e) => setForm({ ...form, instagram_url: e.target.value })}
                className="admin-field__input"
              />
            </div>
            <div className="admin-field">
              <label className="admin-field__label">YouTube URL</label>
              <input
                type="url"
                value={form.youtube_url || ''}
                onChange={(e) => setForm({ ...form, youtube_url: e.target.value })}
                className="admin-field__input"
              />
            </div>
          </div>

          <div className="admin-field">
            <label className="admin-field__label">Facebook URL</label>
            <input
              type="url"
              value={form.facebook_url || ''}
              onChange={(e) => setForm({ ...form, facebook_url: e.target.value })}
              className="admin-field__input"
            />
          </div>
        </form>
      </div>
    </div>
  );
}
