import { supabase, isSupabaseConfigured } from './supabase';
import {
  validateImageFile,
  generateUniqueFilename,
  optimizeImageForUpload,
} from '../utils/imageUpload';

const BUCKET_NAME = 'rtc-media';

export async function uploadMediaFile(file, folder = 'general') {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.');
  }

  const validationError = validateImageFile(file);
  if (validationError) {
    throw new Error(validationError);
  }

  const optimized = await optimizeImageForUpload(file);
  const fileName = generateUniqueFilename(optimized.name);
  const storagePath = `${folder}/${fileName}`;

  const { error: uploadError } = await supabase.storage
    .from(BUCKET_NAME)
    .upload(storagePath, optimized, {
      cacheControl: '3600',
      upsert: false,
      contentType: optimized.type,
    });

  if (uploadError) {
    throw new Error(uploadError.message || 'Failed to upload image.');
  }

  const { data } = supabase.storage.from(BUCKET_NAME).getPublicUrl(storagePath);

  return {
    publicUrl: data.publicUrl,
    storagePath,
  };
}

export async function deleteMediaFile(storagePath) {
  if (!storagePath || !isSupabaseConfigured || !supabase) return;
  const { error } = await supabase.storage.from(BUCKET_NAME).remove([storagePath]);
  if (error) {
    console.warn('Storage cleanup warning:', error.message);
  }
}
