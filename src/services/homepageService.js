import { createTableService } from './crudFactory';
import { supabase, isSupabaseConfigured } from './supabase';

export const heroSlidesService = createTableService('hero_slides');
export const homepageFeaturesService = {
  ...createTableService('homepage_features'),

  async listByType(sectionType, publishedOnly = false) {
    if (!isSupabaseConfigured || !supabase) return null;
    let query = supabase
      .from('homepage_features')
      .select('*')
      .eq('section_type', sectionType)
      .order('display_order', { ascending: true });

    if (publishedOnly) {
      query = query.eq('is_published', true);
    }

    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return data || [];
  },
};
