import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Play, ArrowLeft, ArrowRight, AlertCircle, Wrench, CheckCircle2 } from 'lucide-react';
import { Workservice } from '../services/Workservice';
import PhotoUploader from '../components/forms/PhotoUploader';
import LoadingState from '../components/common/LoadingState';
import RequiredStar from '../components/common/RequiredStar';

export default function StartWork() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Form Fields
  const [startTime] = useState(new Date().toISOString());
  const [notes, setNotes] = useState('');
  const [observedSymptoms, setObservedSymptoms] = useState('');
  const [preliminaryDiagnosis, setPreliminaryDiagnosis] = useState('');
  const [toolsRequired, setToolsRequired] = useState('');
  const [beforePhotos, setBeforePhotos] = useState([]);
  const [additionalNotes, setAdditionalNotes] = useState('');

  useEffect(() => {
    async function loadJob() {
      try {
        setLoading(true);
        const data = await Workservice.getJobById(id);
        setJob(data);

        // Prepopulate if previously inspected
        if (data.inspection) {
          setNotes(data.inspection.notes || '');
          setObservedSymptoms(data.inspection.observedSymptoms || '');
          setPreliminaryDiagnosis(data.inspection.preliminaryDiagnosis || '');
          setToolsRequired(data.inspection.toolsRequired || '');
          setBeforePhotos(data.inspection.beforePhotos || []);
        }
      } catch (err) {
        setError(err.message || 'Failed to load job');
      } finally {
        setLoading(false);
      }
    }
    loadJob();
  }, [id]);

  const handleSubmit = async (e, nextAction = 'details') => {
    e.preventDefault();
    setError('');

    if (!preliminaryDiagnosis.trim()) {
      setError('Please provide your preliminary diagnosis or inspection findings.');
      return;
    }

    if (!notes.trim()) {
      setError('Please provide detailed inspection notes.');
      return;
    }

    setSubmitting(true);
    try {
      await Workservice.startWork(id, {
        notes,
        observedSymptoms: observedSymptoms || job.complaintSymptoms?.symptoms,
        preliminaryDiagnosis,
        toolsRequired,
        beforePhotos,
        additionalNotes
      });

      if (nextAction === 'updates') {
        navigate(`/Works/${id}/work-updates`);
      } else {
        navigate(`/Works/${id}`);
      }
    } catch (err) {
      setError(err.message || 'Failed to save inspection and start work.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingState message="Loading inspection details..." />;
  if (!job) return <div>Job not found</div>;

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      <div className="page-header">
        <div className="page-title-group">
          <h1>Start Work & Inspection Report</h1>
          <p>Record arrival on-site, preliminary diagnostic findings, and tools/materials required.</p>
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
        {error && (
          <div style={{
            background: 'var(--color-error-bg)',
            border: '1px solid var(--color-error-border)',
            borderRadius: 'var(--radius-sm)',
            padding: '10px 12px',
            marginBottom: 'var(--space-4)',
            display: 'flex',
            gap: '8px',
            alignItems: 'center',
            color: 'var(--color-error-text)',
            fontSize: 'var(--font-size-xs)'
          }}>
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        {/* Read-Only Context Banner */}
        <div style={{
          background: 'var(--color-bg-surface)',
          border: '1px solid var(--color-border)',
          borderRadius: 'var(--radius-sm)',
          padding: '12px',
          marginBottom: 'var(--space-4)'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontFamily: 'monospace', fontWeight: 700, color: 'var(--color-primary)' }}>
              {job.id} ({job.complaintId})
            </span>
            <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)' }}>
              System Start Timestamp: <strong>{new Date(startTime).toLocaleTimeString()}</strong>
            </span>
          </div>
          <div style={{ fontWeight: 600, color: 'var(--color-text-primary)', marginTop: '4px' }}>
            {job.complaintTitle}
          </div>
          <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)', marginTop: '2px' }}>
            Location: {job.property.name} ({job.property.unit}) — {job.property.exactLocation}
          </div>
        </div>

        <form onSubmit={(e) => handleSubmit(e, 'details')}>
          <div className="form-group">
            <label htmlFor="diag">Technician Preliminary Diagnosis <RequiredStar value={preliminaryDiagnosis} /></label>
            <input
              id="diag"
              type="text"
              placeholder="e.g. Defective capacitor causing compressor stall; obstruction in 4-inch trap"
              value={preliminaryDiagnosis}
              onChange={(e) => setPreliminaryDiagnosis(e.target.value)}
              required
            />
            <span className="form-hint">State the verified technical issue diagnosed upon inspecting the equipment/area.</span>
          </div>

          <div className="form-group">
            <label htmlFor="notes">Initial Inspection Findings & Physical Observations <RequiredStar value={notes} /></label>
            <textarea
              id="notes"
              rows={4}
              placeholder="Describe physical condition, symptoms observed on arrival, measurements taken..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="tools">Tools, Specialist Equipment, or Materials Required</label>
            <input
              id="tools"
              type="text"
              placeholder="e.g. Megohmmeter, Multimeter, 45/5 MFD Capacitor, 2-inch drain snake"
              value={toolsRequired}
              onChange={(e) => setToolsRequired(e.target.value)}
            />
          </div>

          {/* Before-Work Photos */}
          <PhotoUploader
            photos={beforePhotos}
            onPhotosChange={setBeforePhotos}
            label="Before-Work Evidence Photos (Recommended)"
            maxPhotos={4}
          />

          <div className="form-group">
            <label htmlFor="add-notes">Additional Inspection Notes (Optional)</label>
            <textarea
              id="add-notes"
              rows={2}
              placeholder="Any other safety notes or tenant discussions..."
              value={additionalNotes}
              onChange={(e) => setAdditionalNotes(e.target.value)}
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
              <Play size={14} />
              <span>{submitting ? 'Recording...' : 'Start Work & Save Inspection'}</span>
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={(e) => handleSubmit(e, 'updates')}
              disabled={submitting}
            >
              <span>Continue to Work Updates</span>
              <ArrowRight size={14} />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
