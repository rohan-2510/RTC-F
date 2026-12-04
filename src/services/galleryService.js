import { createTableService } from './crudFactory';
import { uploadMediaFile, deleteMediaFile } from './storageService';

const base = createTableService('gallery_images');

export const galleryService = {
  ...base,

  async uploadAndCreate({ file, title, description, isFeatured = false, isPublished = true, displayOrder = 0 }) {
    const { publicUrl, storagePath } = await uploadMediaFile(file, 'gallery');
    return base.create({
      title: title || file.name.replace(/\.[^/.]+$/, ''),
      description: description || '',
      image_url: publicUrl,
      storage_path: storagePath,
      is_featured: isFeatured,
      is_published: isPublished,
      display_order: displayOrder,
    });
  },

  async removeWithMedia(item) {
    if (item?.storage_path) {
      await deleteMediaFile(item.storage_path);
    }
    return base.remove(item.id);
  },
};
