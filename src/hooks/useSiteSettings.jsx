import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { ACADEMY_INFO } from '../data/academy';
import { settingsService } from '../services/settingsService';
import { isSupabaseConfigured } from '../services/supabase';

const SiteSettingsContext = createContext(null);

const FALLBACK_SETTINGS = {
  academy_name: ACADEMY_INFO.name,
  short_name: ACADEMY_INFO.shortName,
  address: ACADEMY_INFO.address,
  phone_display: ACADEMY_INFO.phoneDisplay,
  phone_href: ACADEMY_INFO.phoneHref,
  email: ACADEMY_INFO.email,
  whatsapp_number: '919945634099',
  map_embed_url: ACADEMY_INFO.mapEmbedUrl,
  instagram_url: ACADEMY_INFO.socials.instagram,
  youtube_url: ACADEMY_INFO.socials.youtube,
  facebook_url: ACADEMY_INFO.socials.facebook,
};

export function SiteSettingsProvider({ children }) {
  const [settings, setSettings] = useState(FALLBACK_SETTINGS);
  const [loading, setLoading] = useState(isSupabaseConfigured);

  const refreshSettings = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }
    try {
      const data = await settingsService.getSettings();
      if (data) {
        setSettings((prev) => ({ ...prev, ...data }));
      }
    } catch (err) {
      console.warn('Could not fetch site settings from Supabase:', err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshSettings();
  }, [refreshSettings]);

  const normalized = {
    ...settings,
    phoneHref: settings.phone_href || `tel:${(settings.phone_display || '').replace(/\s+/g, '')}`,
    emailHref: `mailto:${settings.email}`,
    whatsappHref: `https://wa.me/${(settings.whatsapp_number || '919945634099').replace(/\D/g, '')}`,
  };

  return (
    <SiteSettingsContext.Provider value={{ settings: normalized, loading, refreshSettings }}>
      {children}
    </SiteSettingsContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useSiteSettings() {
  return useContext(SiteSettingsContext);
}
