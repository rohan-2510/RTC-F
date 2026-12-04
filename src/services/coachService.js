import { supabase, isSupabaseConfigured } from './supabase';

export const coachService = {
  async getProfile() {
    if (!isSupabaseConfigured || !supabase) return null;
    const { data, error } = await supabase
      .from('coach_profile')
      .select('*')
      .limit(1)
      .maybeSingle();

    if (error) throw new Error(error.message);
    return data;
  },

  async upsertProfile(id, payload) {
    if (!isSupabaseConfigured || !supabase) {
      throw new Error('Supabase is not configured.');
    }

    if (id) {
      const { data, error } = await supabase
        .from('coach_profile')
        .update(payload)
        .eq('id', id)
        .select()
        .single();
      if (error) throw new Error(error.message);
      return data;
    }

    const { data, error } = await supabase
      .from('coach_profile')
      .insert(payload)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data;
  },
};
