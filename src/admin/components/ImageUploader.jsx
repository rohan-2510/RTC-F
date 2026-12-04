import { useRef, useState } from 'react';
import { FaCloudUploadAlt } from 'react-icons/fa';
import { validateImageFile } from '../../utils/imageUpload';
import { uploadMediaFile } from '../../services/storageService';
import { useToast } from './ToastContext';

export function ImageUploader({
  label = 'Upload Image',
  currentUrl = '',
  folder = 'general',
  onUploaded,
}) {
  const inputRef = useRef(null);
  const toast = useToast();
  const [uploading, setUploading] = useState(false);

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const err = validateImageFile(file);
    if (err) {
      toast.error(err);
      return;
    }

    setUploading(true);
    try {
      const { publicUrl, storagePath } = await uploadMediaFile(file, folder);
      onUploaded(publicUrl, storagePath);
      toast.success('Image uploaded successfully.');
    } catch (uploadErr) {
      toast.error(uploadErr.message);
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <div className="admin-field">
      <span className="admin-field__label">{label}</span>
      <div
        className="uploader-dropzone"
        onClick={() => !uploading && inputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') inputRef.current?.click();
        }}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          onChange={handleFileChange}
          hidden
        />
        <FaCloudUploadAlt size={26} style={{ margin: '0 auto 8px', color: 'var(--color-primary)' }} />
        <p style={{ fontSize: '0.85rem', fontWeight: 600 }}>
          {uploading ? 'Optimizing & Uploading...' : 'Click to select an image from your device'}
        </p>
        <p style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginTop: '4px' }}>
          JPEG, PNG, WebP, or GIF (max 5 MB)
        </p>
      </div>

      {currentUrl && (
        <div style={{ marginTop: '10px', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <img
            src={currentUrl}
            alt="Current preview"
            className="admin-thumb"
            style={{ width: '84px', height: '64px' }}
          />
          <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', wordBreak: 'break-all' }}>
            {currentUrl}
          </span>
        </div>
      )}
    </div>
  );
}
