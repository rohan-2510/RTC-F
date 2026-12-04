import { supabase, isSupabaseConfigured } from './supabase';

export const settingsService = {
  async getSettings() {
    if (!isSupabaseConfigured || !supabase) return null;
    const { data, error } = await supabase
      .from('site_settings')
      .select('*')
      .limit(1)
      .maybeSingle();

    if (error) throw new Error(error.message);
    return data;
  },

  async saveSettings(id, payload) {
    if (!isSupabaseConfigured || !supabase) {
      throw new Error('Supabase is not configured.');
    }

    if (id) {
      const { data, error } = await supabase
        .from('site_settings')
        .update(payload)
        .eq('id', id)
        .select()
        .single();
      if (error) throw new Error(error.message);
      return data;
    }

    const { data, error } = await supabase
      .from('site_settings')
      .insert(payload)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data;
  },
};
