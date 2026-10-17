import React, { useState } from 'react';
import { 
  Eye, 
  CheckCircle2, 
  AlertCircle, 
  Maximize2, 
  Camera, 
  ArrowRight, 
  Sparkles, 
  Check, 
  Clock 
} from 'lucide-react';
import Modal from '../common/Modal';

export default function BeforeAfterComparison({ 
  job, 
  onUploadAfterClick = null,
  showTitle = true 
}) {
  const [selectedPhoto, setSelectedPhoto] = useState(null);

  if (!job) return null;

  // Resolve Before Photo (from job.beforePhotos, or inspection.beforePhotos, or attachments[0])
  const beforePhoto = (job.beforePhotos && job.beforePhotos[0]) ||
    (job.inspection?.beforePhotos && job.inspection.beforePhotos[0]) ||
    (job.attachments && job.attachments[0]) ||
    null;

  // Resolve After Photo (from job.afterPhotos, or completion.afterPhotos)
  const afterPhoto = (job.afterPhotos && job.afterPhotos[0]) ||
    (job.completion?.afterPhotos && job.completion.afterPhotos[0]) ||
    null;

  const isCompleted = ['COMPLETED', 'VERIFIED', 'CLOSED'].includes(job.status);

  return (
    <div className="card" style={{ marginBottom: 'var(--space-4)', overflow: 'hidden' }}>
      {showTitle && (
        <div className="card-header">
          <div className="card-title">
            <Camera size={18} style={{ color: 'var(--color-primary)' }} />
            <span>Complaint Issue vs. Resolved Work (Before & After)</span>
          </div>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)' }}>
              Visual Proof Comparison
            </span>
          </div>
        </div>
      )}

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
        gap: 'var(--space-4)',
        alignItems: 'stretch'
      }}>
        
        {/* BEFORE CARD: Complaint Issue */}
        <div style={{
          border: '1.5px solid var(--color-error-border)',
          borderRadius: 'var(--radius-md)',
          background: 'var(--color-bg-card)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: 'var(--shadow-xs)'
        }}>
          {/* Header Badge */}
          <div style={{
            background: 'var(--color-error-bg)',
            padding: '8px 12px',
            borderBottom: '1px solid var(--color-error-border)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{
                backgroundColor: 'var(--color-error)',
                color: '#fff',
                fontSize: '0.68rem',
                fontWeight: 700,
                padding: '2px 6px',
                borderRadius: 'var(--radius-xs)',
                letterSpacing: '0.04em'
              }}>
                BEFORE
              </span>
              <span style={{ fontSize: 'var(--font-size-xs)', fontWeight: 600, color: 'var(--color-error-text)' }}>
                Complaint Issue Reported
              </span>
            </div>
            <span style={{ fontSize: '0.7rem', color: 'var(--color-error-text)' }}>
              {new Date(job.reportedAt || Date.now()).toLocaleDateString([], { month: 'short', day: 'numeric' })}
            </span>
          </div>

          {/* Image Canvas */}
          <div 
            style={{
              height: '210px',
              backgroundColor: '#0F172A',
              position: 'relative',
              overflow: 'hidden',
              cursor: beforePhoto ? 'pointer' : 'default'
            }}
            onClick={() => { if (beforePhoto) setSelectedPhoto({ ...beforePhoto, stage: 'BEFORE: Complaint Issue' }); }}
          >
            {beforePhoto ? (
              <>
                <img 
                  src={beforePhoto.fileUrl} 
                  alt={beforePhoto.fileName || 'Complaint Issue Before'} 
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
                <button
                  type="button"
                  style={{
                    position: 'absolute',
                    bottom: '8px',
                    right: '8px',
                    background: 'rgba(15, 23, 42, 0.75)',
                    color: '#fff',
                    border: 'none',
                    borderRadius: 'var(--radius-xs)',
                    padding: '4px 8px',
                    fontSize: '0.72rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedPhoto({ ...beforePhoto, stage: 'BEFORE: Complaint Issue' });
                  }}
                >
                  <Maximize2 size={12} />
                  <span>Enlarge</span>
                </button>
              </>
            ) : (
              <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#94A3B8', gap: '6px' }}>
                <Camera size={32} />
                <span style={{ fontSize: 'var(--font-size-xs)' }}>No initial complaint photo uploaded</span>
              </div>
            )}
          </div>

          {/* Details / Caption */}
          <div style={{ padding: '10px 12px', background: 'var(--color-bg-surface)', flex: 1 }}>
            <div style={{ fontSize: 'var(--font-size-xs)', fontWeight: 600, color: 'var(--color-text-primary)' }}>
              {beforePhoto?.caption || beforePhoto?.fileName || job.complaintSymptoms?.symptoms || 'Reported breakdown / defect'}
            </div>
            <div style={{ fontSize: '0.72rem', color: 'var(--color-text-secondary)', marginTop: '2px' }}>
              Source: {beforePhoto?.uploadedBy || 'Resident Report'} • Location: {job.property.unit}
            </div>
          </div>
        </div>

        {/* AFTER CARD: Resolved Work */}
        <div style={{
          border: `1.5px solid ${afterPhoto ? 'var(--color-success-border)' : 'var(--color-border)'}`,
          borderRadius: 'var(--radius-md)',
          background: 'var(--color-bg-card)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: 'var(--shadow-xs)'
        }}>
          {/* Header Badge */}
          <div style={{
            background: afterPhoto ? 'var(--color-success-bg)' : 'var(--color-bg-surface)',
            padding: '8px 12px',
            borderBottom: `1px solid ${afterPhoto ? 'var(--color-success-border)' : 'var(--color-border)'}`,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{
                backgroundColor: afterPhoto ? 'var(--color-success)' : 'var(--color-text-muted)',
                color: '#fff',
                fontSize: '0.68rem',
                fontWeight: 700,
                padding: '2px 6px',
                borderRadius: 'var(--radius-xs)',
                letterSpacing: '0.04em'
              }}>
                AFTER
              </span>
              <span style={{ 
                fontSize: 'var(--font-size-xs)', 
                fontWeight: 600, 
                color: afterPhoto ? 'var(--color-success-text)' : 'var(--color-text-secondary)' 
              }}>
                {afterPhoto ? 'Work Resolved & Restored' : 'Resolution Pending'}
              </span>
            </div>
            {afterPhoto && (
              <span style={{ fontSize: '0.7rem', color: 'var(--color-success-text)' }}>
                {new Date(job.completion?.submittedAt || Date.now()).toLocaleDateString([], { month: 'short', day: 'numeric' })}
              </span>
            )}
          </div>

          {/* Image Canvas or Pending Placeholder */}
          <div 
            style={{
              height: '210px',
              backgroundColor: afterPhoto ? '#0F172A' : 'var(--color-bg-alt)',
              position: 'relative',
              overflow: 'hidden',
              cursor: afterPhoto ? 'pointer' : 'default',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
            onClick={() => { if (afterPhoto) setSelectedPhoto({ ...afterPhoto, stage: 'AFTER: Resolved Work' }); }}
          >
            {afterPhoto ? (
              <>
                <img 
                  src={afterPhoto.fileUrl} 
                  alt={afterPhoto.fileName || 'Resolved Work After'} 
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
                <button
                  type="button"
                  style={{
                    position: 'absolute',
                    bottom: '8px',
                    right: '8px',
                    background: 'rgba(15, 23, 42, 0.75)',
                    color: '#fff',
                    border: 'none',
                    borderRadius: 'var(--radius-xs)',
                    padding: '4px 8px',
                    fontSize: '0.72rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedPhoto({ ...afterPhoto, stage: 'AFTER: Resolved Work' });
                  }}
                >
                  <Maximize2 size={12} />
                  <span>Enlarge</span>
                </button>
              </>
            ) : (
              <div style={{ textAlign: 'center', padding: '16px', color: 'var(--color-text-muted)' }}>
                <Clock size={32} style={{ marginBottom: '8px', color: 'var(--color-warning)' }} />
                <div style={{ fontWeight: 600, fontSize: 'var(--font-size-xs)', color: 'var(--color-text-primary)' }}>
                  Awaiting After-Repair Photo
                </div>
                <p style={{ fontSize: '0.72rem', margin: '4px 0 10px', color: 'var(--color-text-secondary)', maxWidth: '240px' }}>
                  Mandatory after-repair photo proof must be uploaded when completing the job.
                </p>
                {onUploadAfterClick && (
                  <button 
                    type="button" 
                    className="btn-primary btn-sm"
                    style={{ fontSize: '0.72rem', padding: '4px 8px' }}
                    onClick={onUploadAfterClick}
                  >
                    <Camera size={12} />
                    <span>Upload Resolution Photo</span>
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Details / Caption */}
          <div style={{ padding: '10px 12px', background: afterPhoto ? '#F0FDF4' : 'var(--color-bg-card)', flex: 1 }}>
            <div style={{ fontSize: 'var(--font-size-xs)', fontWeight: 600, color: afterPhoto ? 'var(--color-success-text)' : 'var(--color-text-secondary)' }}>
              {afterPhoto?.caption || afterPhoto?.fileName || job.completion?.repairPerformed || 'Completed fix verified by technician'}
            </div>
            <div style={{ fontSize: '0.72rem', color: 'var(--color-text-muted)', marginTop: '2px' }}>
              {afterPhoto ? `Verified by: ${job.technician.name} • Cleaned & Tested` : 'Pending technician job completion submission'}
            </div>
          </div>
        </div>

      </div>

      {/* Full-Screen Comparison Lightbox Modal */}
      <Modal
        isOpen={!!selectedPhoto}
        onClose={() => setSelectedPhoto(null)}
        title={selectedPhoto?.stage || 'Photo Inspection'}
        maxWidth="760px"
        footer={
          <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
            <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)' }}>
              {selectedPhoto?.caption || selectedPhoto?.fileName}
            </span>
            <button className="btn-primary btn-sm" onClick={() => setSelectedPhoto(null)}>
              Close
            </button>
          </div>
        }
      >
        {selectedPhoto && (
          <div style={{ textAlign: 'center', background: '#0F172A', borderRadius: 'var(--radius-sm)', padding: '8px' }}>
            <img 
              src={selectedPhoto.fileUrl} 
              alt={selectedPhoto.fileName || 'Evidence'} 
              style={{ maxWidth: '100%', maxHeight: '65vh', objectFit: 'contain' }}
            />
          </div>
        )}
      </Modal>
    </div>
  );
}
