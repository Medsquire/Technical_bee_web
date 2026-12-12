import React, { useState } from 'react';
import { Eye, Download, Image as ImageIcon, FileText } from 'lucide-react';
import Modal from '../common/Modal';

export default function AttachmentGallery({ attachments = [], title = 'Complaint Photos & Attachments' }) {
  const [selectedImage, setSelectedImage] = useState(null);

  if (!attachments || attachments.length === 0) {
    return (
      <div style={{ color: 'var(--color-text-muted)', fontSize: 'var(--font-size-xs)', padding: 'var(--space-2)' }}>
        No attachments or photos uploaded for this record.
      </div>
    );
  }

  const isImage = (fileType, fileName) => {
    return (
      (fileType && fileType.startsWith('image/')) ||
      /\.(jpg|jpeg|png|webp|gif)$/i.test(fileName || '')
    );
  };

  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '12px' }}>
        {attachments.map((file, idx) => {
          const imageType = isImage(file.fileType, file.fileName);
          return (
            <div 
              key={file.id || idx}
              style={{
                border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius-sm)',
                overflow: 'hidden',
                background: 'var(--color-bg-card)',
                display: 'flex',
                flexDirection: 'column'
              }}
            >
              <div 
                style={{
                  height: '110px',
                  backgroundColor: 'var(--color-bg-surface)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: imageType ? 'pointer' : 'default',
                  position: 'relative',
                  overflow: 'hidden'
                }}
                onClick={() => { if (imageType) setSelectedImage(file); }}
              >
                {imageType ? (
                  <img 
                    src={file.fileUrl} 
                    alt={file.fileName} 
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                ) : (
                  <FileText size={36} style={{ color: 'var(--color-text-muted)' }} />
                )}
              </div>

              <div style={{ padding: '8px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <span 
                  style={{ 
                    fontSize: 'var(--font-size-xs)', 
                    fontWeight: 600, 
                    overflow: 'hidden', 
                    textOverflow: 'ellipsis', 
                    whiteSpace: 'nowrap' 
                  }} 
                  title={file.fileName}
                >
                  {file.fileName}
                </span>

                <span style={{ fontSize: '0.7rem', color: 'var(--color-text-muted)' }}>
                  {file.uploadedBy || 'Resident'} • {new Date(file.uploadedAt || Date.now()).toLocaleDateString()}
                </span>

                <div style={{ display: 'flex', gap: '6px', marginTop: '4px' }}>
                  {imageType && (
                    <button
                      type="button"
                      className="btn-outline btn-sm"
                      style={{ flex: 1, padding: '2px 4px', fontSize: '0.7rem' }}
                      onClick={() => setSelectedImage(file)}
                    >
                      <Eye size={12} />
                      <span>View</span>
                    </button>
                  )}
                  <a
                    href={file.fileUrl}
                    download={file.fileName}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-secondary btn-sm"
                    style={{ flex: 1, padding: '2px 4px', fontSize: '0.7rem' }}
                  >
                    <Download size={12} />
                    <span>Download</span>
                  </a>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Full-size Image Viewer Modal */}
      <Modal
        isOpen={!!selectedImage}
        onClose={() => setSelectedImage(null)}
        title={selectedImage?.fileName || 'Attachment Preview'}
        maxWidth="720px"
        footer={
          <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
            <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)' }}>
              Uploaded by {selectedImage?.uploadedBy || 'Resident'}
            </span>
            <a
              href={selectedImage?.fileUrl}
              download={selectedImage?.fileName}
              target="_blank"
              rel="noreferrer"
              className="btn-primary btn-sm"
            >
              <Download size={14} />
              <span>Download Full Resolution</span>
            </a>
          </div>
        }
      >
        {selectedImage && (
          <div style={{ textAlign: 'center', background: '#0F172A', borderRadius: 'var(--radius-sm)', padding: '8px' }}>
            <img 
              src={selectedImage.fileUrl} 
              alt={selectedImage.fileName} 
              style={{ maxWidth: '100%', maxHeight: '65vh', objectFit: 'contain' }}
            />
          </div>
        )}
      </Modal>
    </div>
  );
}
