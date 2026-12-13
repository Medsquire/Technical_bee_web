import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import {
  CheckSquare,
  ArrowLeft,
  Plus,
  Trash2,
  AlertCircle,
  ShieldCheck,
  Camera,
  Info
} from 'lucide-react';
import { Workservice } from '../services/Workservice';
import PhotoUploader from '../components/forms/PhotoUploader';
import ConfirmationDialog from '../components/common/ConfirmationDialog';
import LoadingState from '../components/common/LoadingState';
import RequiredStar from '../components/common/RequiredStar';

export default function CompleteJob() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const isRework = searchParams.get('rework') === 'true';

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [showConfirm, setShowConfirm] = useState(false);

  // Form Fields
  const [description, setDescription] = useState('');
  const [confirmedCause, setConfirmedCause] = useState('');
  const [repairPerformed, setRepairPerformed] = useState('');
  const [remarks, setRemarks] = useState('');
  const [resubmissionNotes, setResubmissionNotes] = useState('');
  const [partsUsed, setPartsUsed] = useState([{ name: '', quantity: 1 }]);
  const [afterPhotos, setAfterPhotos] = useState([]);

  useEffect(() => {
    async function loadJob() {
      try {
        setLoading(true);
        const data = await Workservice.getJobById(id);
        setJob(data);

        if (data.completion) {
          setDescription(data.completion.description || '');
          setConfirmedCause(data.completion.cause || '');
          setRepairPerformed(data.completion.repairPerformed || '');
          setRemarks(data.completion.remarks || '');
          if (data.completion.partsUsed && data.completion.partsUsed.length > 0) {
            setPartsUsed(data.completion.partsUsed);
          }
          if (data.completion.afterPhotos) {
            setAfterPhotos(data.completion.afterPhotos);
          }
        }
      } catch (err) {
        setError(err.message || 'Failed to load job');
      } finally {
        setLoading(false);
      }
    }
    loadJob();
  }, [id]);

  const handleAddPart = () => {
    setPartsUsed([...partsUsed, { name: '', quantity: 1 }]);
  };

  const handleRemovePart = (index) => {
    setPartsUsed(partsUsed.filter((_, idx) => idx !== index));
  };

  const handlePartChange = (index, field, value) => {
    const updated = [...partsUsed];
    updated[index][field] = field === 'quantity' ? parseInt(value) || 1 : value;
    setPartsUsed(updated);
  };

  const handleValidateAndPrompt = (e) => {
    e.preventDefault();
    setError('');

    if (!description.trim()) {
      setError('Please provide a complete description of the work performed.');
      return;
    }

    if (!confirmedCause.trim()) {
      setError('Please record the confirmed technical cause.');
      return;
    }

    if (!repairPerformed.trim()) {
      setError('Please detail the specific repair or replacement steps executed.');
      return;
    }

    if (afterPhotos.length === 0) {
      setError('Mandatory evidence requirement: Please upload at least one after-work photo showing completed repair.');
      return;
    }

    // Open confirmation dialog
    setShowConfirm(true);
  };

  const handleConfirmSubmit = async () => {
    setShowConfirm(false);
    setSubmitting(true);
    setError('');

    const cleanParts = partsUsed.filter(p => p.name.trim() !== '');

    try {
      if (isRework) {
        await Workservice.resubmitCompletion(id, {
          description,
          cause: confirmedCause,
          repairPerformed,
          partsUsed: cleanParts,
          remarks,
          resubmissionNotes,
          afterPhotos
        });
      } else {
        await Workservice.completeJob(id, {
          description,
          cause: confirmedCause,
          repairPerformed,
          partsUsed: cleanParts,
          remarks,
          afterPhotos
        });
      }

      navigate(`/Works/${id}/verification?submitted=true`);
    } catch (err) {
      setError(err.message || 'Failed to submit completion report.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingState message="Loading completion form..." />;
  if (!job) return <div>Job not found</div>;

  return (
    <div style={{ maxWidth: '850px', margin: '0 auto' }}>
      <div className="page-header">
        <div className="page-title-group">
          <h1>{isRework ? 'Address Corrections & Resubmit' : 'Complete Job & Submit for Verification'}</h1>
          <p>
            Document completed repair details, parts used, and after-work photographic evidence for {job.id}.
          </p>
        </div>
        <button
          type="button"
          className="btn-outline btn-sm"
          onClick={() => navigate(`/Works/${id}`)}
        >
          <ArrowLeft size={14} />
          <span>Return to Job Details</span>
        </button>
      </div>

      {isRework && job.verification?.requiredCorrections && (
        <div style={{
          background: 'var(--color-error-bg)',
          border: '1px solid var(--color-error-border)',
          borderRadius: 'var(--radius-sm)',
          padding: '12px 14px',
          marginBottom: 'var(--space-4)',
          color: 'var(--color-error-text)',
          fontSize: 'var(--font-size-xs)'
        }}>
          <strong>Requested Corrections from Inspector:</strong>
          <p style={{ margin: '4px 0 0', lineHeight: 1.4 }}>
            {job.verification.requiredCorrections}
          </p>
        </div>
      )}

      <div className="card">
        {error && (
          <div style={{
            background: 'var(--color-error-bg)',
            border: '1px solid var(--color-error-border)',
            borderRadius: 'var(--radius-sm)',
            padding: '10px 12px',
            marginBottom: 'var(--space-4)',
            color: 'var(--color-error-text)',
            fontSize: 'var(--font-size-xs)',
            display: 'flex',
            gap: '8px',
            alignItems: 'center'
          }}>
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleValidateAndPrompt}>
          {isRework && (
            <div className="form-group">
              <label htmlFor="resub-notes">Notes on Corrections Addressed <RequiredStar value={resubmissionNotes} /></label>
              <textarea
                id="resub-notes"
                rows={2}
                placeholder="Explain how the requested corrections were resolved..."
                value={resubmissionNotes}
                onChange={(e) => setResubmissionNotes(e.target.value)}
                required
              />
            </div>
          )}

          <div className="form-group">
            <label htmlFor="cause">Final Confirmed Technical Cause <RequiredStar value={confirmedCause} /></label>
            <input
              id="cause"
              type="text"
              placeholder="e.g. Foreign sediment buildup obstructing 4500W heating element"
              value={confirmedCause}
              onChange={(e) => setConfirmedCause(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="desc">Work Completed Summary <RequiredStar value={description} /></label>
            <input
              id="desc"
              type="text"
              placeholder="e.g. Flushed tank, replaced 4500W copper heating element, tested hot water flow"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="repaired">Detailed Repair & Service Performed <RequiredStar value={repairPerformed} /></label>
            <textarea
              id="repaired"
              rows={4}
              placeholder="Detailed breakdown of mechanical, electrical, or plumbing operations executed..."
              value={repairPerformed}
              onChange={(e) => setRepairPerformed(e.target.value)}
              required
            />
          </div>

          {/* Parts / Materials Consumed Table */}
          <div className="form-group">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
              <label style={{ margin: 0 }}>Materials and Replacement Parts Consumed</label>
              <button
                type="button"
                className="btn-outline btn-sm"
                onClick={handleAddPart}
              >
                <Plus size={12} />
                <span>Add Part</span>
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {partsUsed.map((part, idx) => (
                <div key={idx} style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <input
                    type="text"
                    placeholder="Part Name or SKU (e.g. 4500W Heating Element)"
                    value={part.name}
                    onChange={(e) => handlePartChange(idx, 'name', e.target.value)}
                    style={{ flex: 3 }}
                  />
                  <input
                    type="number"
                    min="1"
                    placeholder="Qty"
                    value={part.quantity}
                    onChange={(e) => handlePartChange(idx, 'quantity', e.target.value)}
                    style={{ width: '80px' }}
                  />
                  {partsUsed.length > 1 && (
                    <button
                      type="button"
                      className="btn-outline btn-sm"
                      onClick={() => handleRemovePart(idx)}
                      style={{ padding: '6px' }}
                      title="Remove part row"
                    >
                      <Trash2 size={14} style={{ color: 'var(--color-error)' }} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Visual Evidence: Before Complaint Photo Reference & After-Work Photo Uploader */}
          <div style={{ borderTop: '1px solid var(--color-border)', paddingTop: 'var(--space-4)', marginTop: 'var(--space-4)' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px', marginBottom: '16px' }}>

              {/* Left: Original Before Photo (Reference) */}
              <div style={{ border: '1px solid var(--color-error-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg-card)', padding: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
                  <span style={{ backgroundColor: 'var(--color-error)', color: '#fff', fontSize: '0.68rem', fontWeight: 700, padding: '2px 6px', borderRadius: 'var(--radius-xs)' }}>
                    BEFORE
                  </span>
                  <span style={{ fontSize: 'var(--font-size-xs)', fontWeight: 600, color: 'var(--color-error-text)' }}>
                    Original Complaint Issue Photo
                  </span>
                </div>
                {((job.beforePhotos && job.beforePhotos[0]) || (job.attachments && job.attachments[0])) ? (
                  <div style={{ height: '140px', borderRadius: 'var(--radius-xs)', overflow: 'hidden', background: '#0F172A' }}>
                    <img
                      src={((job.beforePhotos && job.beforePhotos[0]) || (job.attachments && job.attachments[0])).fileUrl}
                      alt="Before Issue"
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  </div>
                ) : (
                  <div style={{ height: '140px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--color-bg-alt)', color: 'var(--color-text-muted)', fontSize: 'var(--font-size-xs)' }}>
                    No initial photo on record
                  </div>
                )}
                <div style={{ fontSize: '0.72rem', color: 'var(--color-text-secondary)', marginTop: '6px' }}>
                  {job.complaintSymptoms?.symptoms || job.complaintTitle}
                </div>
              </div>

              {/* Right: Mandatory After-Work Resolution Photo Uploader */}
              <div style={{ border: '1px solid var(--color-success-border)', borderRadius: 'var(--radius-sm)', background: '#F0FDF4', padding: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
                  <span style={{ backgroundColor: 'var(--color-success)', color: '#fff', fontSize: '0.68rem', fontWeight: 700, padding: '2px 6px', borderRadius: 'var(--radius-xs)' }}>
                    AFTER
                  </span>
                  <span style={{ fontSize: 'var(--font-size-xs)', fontWeight: 600, color: 'var(--color-success-text)' }}>
                    Resolved Work Photo Proof <RequiredStar value={afterPhotos} />
                  </span>
                </div>
                <PhotoUploader
                  photos={afterPhotos}
                  onPhotosChange={setAfterPhotos}
                  label="Upload Resolved / Finished Work Photo *"
                  maxPhotos={4}
                />
              </div>

            </div>
          </div>

          <div className="form-group">
            <label htmlFor="remarks">Completion Notes / Resident Interaction Remarks</label>
            <textarea
              id="remarks"
              rows={2}
              placeholder="e.g. Resident inspected hot water output and confirmed full restoration. Area cleaned."
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: 'var(--space-5)', borderTop: '1px solid var(--color-border)', paddingTop: 'var(--space-4)' }}>
            <button
              type="button"
              className="btn-outline"
              onClick={() => navigate(`/Works/${id}`)}
              disabled={submitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-primary"
              disabled={submitting}
            >
              <CheckSquare size={14} />
              <span>Review & Submit for Verification</span>
            </button>
          </div>
        </form>
      </div>

      {/* Confirmation Dialog Before Final Submission */}
      <ConfirmationDialog
        isOpen={showConfirm}
        onClose={() => setShowConfirm(false)}
        onConfirm={handleConfirmSubmit}
        title="Submit Completion for Verification?"
        message={`Are you sure you want to submit the completion report for ${job.id}? This will transition the job to Awaiting Verification for supervisor/resident inspection.`}
        confirmLabel="Yes, Submit Completion"
        loading={submitting}
      />
    </div>
  );
}
