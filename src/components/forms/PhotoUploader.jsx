import React, { useRef, useState } from 'react';
import { Upload, X, Image as ImageIcon, AlertCircle } from 'lucide-react';
import { uploadService } from '../../services/uploadService';
import RequiredStar from '../common/RequiredStar';

export default function PhotoUploader({ 
  photos = [], 
  onPhotosChange, 
  maxPhotos = 6, 
  label = 'Upload Photos & Supporting Evidence' 
}) {
  const fileInputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);

  const handleFileSelect = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    if (photos.length + files.length > maxPhotos) {
      setError(`Maximum ${maxPhotos} photos allowed.`);
      return;
    }

    setError(null);
    setUploading(true);

    try {
      const uploadPromises = files.map(file => uploadService.uploadFile(file));
      const uploadedFiles = await Promise.all(uploadPromises);
      onPhotosChange([...photos, ...uploadedFiles]);
    } catch (err) {
      setError(err.message || 'Failed to upload photo');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleRemovePhoto = (index) => {
    const updated = photos.filter((_, idx) => idx !== index);
    onPhotosChange(updated);
  };

  const trimmedLabel = String(label || '').trim();
  const hasRequiredStar = trimmedLabel.endsWith('*');
  const displayLabel = hasRequiredStar ? trimmedLabel.slice(0, -1).trimEnd() : label;

  return (
    <div className="form-group">
      <label>
        {displayLabel}
        {hasRequiredStar && <RequiredStar value={photos} />} (Max {maxPhotos})
      </label>

      {error && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--color-error)', fontSize: 'var(--font-size-xs)', marginBottom: '8px' }}>
          <AlertCircle size={14} />
          <span>{error}</span>
        </div>
      )}

      {/* Grid of uploaded thumbnails */}
      {photos.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(90px, 1fr))', gap: '8px', marginBottom: '10px' }}>
          {photos.map((photo, idx) => (
            <div 
              key={photo.id || idx}
              style={{
                position: 'relative',
                height: '80px',
                borderRadius: 'var(--radius-sm)',
                overflow: 'hidden',
                border: '1px solid var(--color-border)',
                background: '#0F172A'
              }}
            >
              <img 
                src={photo.fileUrl} 
                alt={photo.fileName || `Evidence ${idx + 1}`} 
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
              <button
                type="button"
                onClick={() => handleRemovePhoto(idx)}
                style={{
                  position: 'absolute',
                  top: '2px',
                  right: '2px',
                  background: 'rgba(15, 23, 42, 0.75)',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '50%',
                  width: '20px',
                  height: '20px',
                  padding: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
                title="Remove photo"
              >
                <X size={12} />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Upload button area */}
      {photos.length < maxPhotos && (
        <div>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileSelect}
            accept="image/jpeg,image/png,image/webp"
            multiple
            style={{ display: 'none' }}
          />

          <button
            type="button"
            className="btn-outline btn-sm"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            style={{ width: '100%', borderStyle: 'dashed', padding: '12px', justifyContent: 'center' }}
          >
            <Upload size={16} />
            <span>{uploading ? 'Processing photos...' : 'Choose or capture photos from camera'}</span>
          </button>
        </div>
      )}
    </div>
  );
}
