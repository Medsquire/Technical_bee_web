import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { PauseCircle, ArrowLeft, AlertTriangle, AlertCircle, MessageSquare } from 'lucide-react';
import { Workservice } from '../services/Workservice';
import PhotoUploader from '../components/forms/PhotoUploader';
import LoadingState from '../components/common/LoadingState';
import RequiredStar from '../components/common/RequiredStar';

export default function PutOnHold() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [reason, setReason] = useState('Required parts unavailable');
  const [explanation, setExplanation] = useState('');
  const [nextAction, setNextAction] = useState('');
  const [photos, setPhotos] = useState([]);

  const reasonOptions = [
    'Resident or property access unavailable',
    'Required parts unavailable',
    'Safety concern',
    'Additional inspection required',
    'External dependency',
    'Waiting for supervisor instructions',
    'Other'
  ];

  useEffect(() => {
    async function loadJob() {
      try {
        setLoading(true);
        const data = await Workservice.getJobById(id);
        setJob(data);
      } catch (err) {
        setError(err.message || 'Failed to load job');
      } finally {
        setLoading(false);
      }
    }
    loadJob();
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!explanation.trim()) {
      setError('Please provide a detailed explanation of why the work is being paused or placed on hold.');
      return;
    }

    setSubmitting(true);
    try {
      await Workservice.putOnHold(id, {
        reason,
        explanation,
        nextAction,
        photos
      });

      navigate(`/Works/${id}`);
    } catch (err) {
      setError(err.message || 'Failed to submit hold request.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingState message="Loading job details..." />;
  if (!job) return <div>Job not found</div>;

  return (
    <div style={{ maxWidth: '750px', margin: '0 auto' }}>
      <div className="page-header">
        <div className="page-title-group">
          <h1>Put On Hold / Report Blocker</h1>
          <p>Report an impediment or pause work for {job.id}. The assignment remains active until authorized supervisor change.</p>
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

      <div className="card">
        {/* Important Policy Alert */}
        <div style={{
          background: 'var(--color-warning-bg)',
          border: '1px solid var(--color-warning-border)',
          borderRadius: 'var(--radius-sm)',
          padding: '12px',
          marginBottom: 'var(--space-4)',
          display: 'flex',
          gap: '10px',
          alignItems: 'flex-start',
          color: 'var(--color-warning-text)',
          fontSize: 'var(--font-size-xs)'
        }}>
          <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
          <div>
            <strong>Important Policy:</strong> Placing work on hold documents the blocker in the system and alerts Supervisor {job.supervisor?.name || 'David Vance'}.
            This does <em>not</em> cancel or reject the job.
          </div>
        </div>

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

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="reason">Primary Reason for Hold <RequiredStar value={reason} /></label>
            <select
              id="reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              required
            >
              {reasonOptions.map(r => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="explanation">Detailed Explanation of the Issue <RequiredStar value={explanation} /></label>
            <textarea
              id="explanation"
              rows={4}
              placeholder="Explain why progress cannot continue, what was attempted, and what is required to resume..."
              value={explanation}
              onChange={(e) => setExplanation(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="next">Next Expected Action / Resolution Path (if known)</label>
            <input
              id="next"
              type="text"
              placeholder="e.g. Warehouse delivery scheduled for tomorrow 9 AM; Resident returning after 4 PM"
              value={nextAction}
              onChange={(e) => setNextAction(e.target.value)}
            />
          </div>

          <PhotoUploader
            photos={photos}
            onPhotosChange={setPhotos}
            label="Supporting Evidence / Photo of Obstacle (Optional)"
            maxPhotos={2}
          />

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
              style={{ backgroundColor: 'var(--color-warning)', borderColor: 'var(--color-warning)' }}
            >
              <PauseCircle size={14} />
              <span>{submitting ? 'Submitting...' : 'Submit Hold Request'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
