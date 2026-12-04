import { supabase, isSupabaseConfigured } from './supabase';

/**
 * Reusable CRUD factory for ordered/publishable Supabase tables.
 */
export function createTableService(tableName, defaultOrder = 'display_order') {
  const ensureClient = () => {
    if (!isSupabaseConfigured || !supabase) {
      throw new Error('Supabase is not configured.');
    }
    return supabase;
  };

  return {
    async listAll() {
      if (!isSupabaseConfigured || !supabase) return [];
      const { data, error } = await supabase
        .from(tableName)
        .select('*')
        .order(defaultOrder, { ascending: true })
        .order('created_at', { ascending: false });

      if (error) throw new Error(error.message);
      return data || [];
    },

    async listPublished() {
      if (!isSupabaseConfigured || !supabase) return null;
      const { data, error } = await supabase
        .from(tableName)
        .select('*')
        .eq('is_published', true)
        .order(defaultOrder, { ascending: true })
        .order('created_at', { ascending: false });

      if (error) throw new Error(error.message);
      return data || [];
    },

    async create(payload) {
      const client = ensureClient();
      const { data, error } = await client
        .from(tableName)
        .insert(payload)
        .select()
        .single();

      if (error) throw new Error(error.message);
      return data;
    },

    async update(id, payload) {
      const client = ensureClient();
      const { data, error } = await client
        .from(tableName)
        .update(payload)
        .eq('id', id)
        .select()
        .single();

      if (error) throw new Error(error.message);
      return data;
    },

    async remove(id) {
      const client = ensureClient();
      const { error } = await client.from(tableName).delete().eq('id', id);
      if (error) throw new Error(error.message);
      return true;
    },
  };
}
