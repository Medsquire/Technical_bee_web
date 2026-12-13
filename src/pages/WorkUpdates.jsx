import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { PlusCircle, ArrowLeft, Clock, Wrench, AlertCircle, CheckCircle2 } from 'lucide-react';
import { Workservice } from '../services/Workservice';
import PhotoUploader from '../components/forms/PhotoUploader';
import LoadingState from '../components/common/LoadingState';
import RequiredStar from '../components/common/RequiredStar';

export default function WorkUpdates() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Form Fields
  const [stage, setStage] = useState('Part Replacement & Installation');
  const [description, setDescription] = useState('');
  const [workPerformed, setWorkPerformed] = useState('');
  const [materialsUsed, setMaterialsUsed] = useState('');
  const [additionalMaterialsNeeded, setAdditionalMaterialsNeeded] = useState('');
  const [cost, setCost] = useState('');
  const [photos, setPhotos] = useState([]);

  const stages = [
    'Initial Teardown & Inspection',
    'Component Disassembly',
    'Part Replacement & Installation',
    'Pressure / Electrical Testing',
    'System Flushing & Cleaning',
    'Final Quality Verification'
  ];

  const fetchJob = async () => {
    try {
      setLoading(true);
      const data = await Workservice.getJobById(id);
      setJob(data);
    } catch (err) {
      setError(err.message || 'Failed to load job');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJob();
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (!description.trim()) {
      setError('Please provide a description of the work update.');
      return;
    }

    setSubmitting(true);
    try {
      await Workservice.addWorkUpdate(id, {
        stage,
        description,
        workPerformed,
        materialsUsed,
        additionalMaterialsNeeded,
        cost: cost ? parseFloat(cost) : 0,
        evidence: photos
      });

      setSuccessMsg('Work progress update logged successfully!');
      // Reset form
      setDescription('');
      setWorkPerformed('');
      setMaterialsUsed('');
      setAdditionalMaterialsNeeded('');
      setCost('');
      setPhotos([]);

      // Refresh job data to show new update in list
      await fetchJob();
    } catch (err) {
      setError(err.message || 'Failed to save work update.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingState message="Loading work progress log..." />;
  if (!job) return <div>Job not found</div>;

  return (
    <div style={{ maxWidth: '820px', margin: '0 auto' }}>
      <div className="page-header">
        <div className="page-title-group">
          <h1>Log Work Progress Update</h1>
          <p>Record ongoing milestones, materials utilized, and progress photos for {job.id}.</p>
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

      <div className="card" style={{ marginBottom: 'var(--space-5)' }}>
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

        {successMsg && (
          <div style={{
            background: 'var(--color-success-bg)',
            border: '1px solid var(--color-success-border)',
            borderRadius: 'var(--radius-sm)',
            padding: '10px 12px',
            marginBottom: 'var(--space-4)',
            color: 'var(--color-success-text)',
            fontSize: 'var(--font-size-xs)',
            display: 'flex',
            gap: '8px',
            alignItems: 'center'
          }}>
            <CheckCircle2 size={16} />
            <span>{successMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="stage">Current Work Stage <RequiredStar value={stage} /></label>
              <select
                id="stage"
                value={stage}
                onChange={(e) => setStage(e.target.value)}
                required
              >
                {stages.map(st => (
                  <option key={st} value={st}>{st}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="cost">Authorized Material Expense ($ USD, optional)</label>
              <input
                id="cost"
                type="number"
                step="0.01"
                placeholder="e.g. 45.00"
                value={cost}
                onChange={(e) => setCost(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="desc">Summary Description of Progress <RequiredStar value={description} /></label>
            <input
              id="desc"
              type="text"
              placeholder="e.g. Discharged faulty capacitor, cleaned terminal housing, tested new unit"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="perf">Detailed Actions Performed</label>
            <textarea
              id="perf"
              rows={3}
              placeholder="Step-by-step notes on tasks executed during this stage..."
              value={workPerformed}
              onChange={(e) => setWorkPerformed(e.target.value)}
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="mat-used">Materials / Consumables Used</label>
              <input
                id="mat-used"
                type="text"
                placeholder="e.g. 1x 45/5 MFD Capacitor, 4x wire connectors"
                value={materialsUsed}
                onChange={(e) => setMaterialsUsed(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="mat-needed">Additional Materials Required</label>
              <input
                id="mat-needed"
                type="text"
                placeholder="e.g. None or specialized gasket"
                value={additionalMaterialsNeeded}
                onChange={(e) => setAdditionalMaterialsNeeded(e.target.value)}
              />
            </div>
          </div>

          {/* Progress Photos */}
          <PhotoUploader
            photos={photos}
            onPhotosChange={setPhotos}
            label="Stage Progress Photos (Optional)"
            maxPhotos={3}
          />

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: 'var(--space-4)', borderTop: '1px solid var(--color-border)', paddingTop: 'var(--space-4)' }}>
            <button
              type="button"
              className="btn-outline"
              onClick={() => navigate(`/Works/${id}`)}
              disabled={submitting}
            >
              Back to Job
            </button>
            <button
              type="submit"
              className="btn-primary"
              disabled={submitting}
            >
              <PlusCircle size={14} />
              <span>{submitting ? 'Saving...' : 'Save Work Update'}</span>
            </button>
          </div>
        </form>
      </div>

      {/* Previous Progress Updates Timeline */}
      <div className="card">
        <div className="card-header">
          <div className="card-title">
            <Clock size={18} style={{ color: 'var(--color-primary)' }} />
            <span>Previous Updates for this Job ({job.workUpdates?.length || 0})</span>
          </div>
        </div>

        {(!job.workUpdates || job.workUpdates.length === 0) ? (
          <div style={{ color: 'var(--color-text-muted)', fontSize: 'var(--font-size-xs)', padding: 'var(--space-2)' }}>
            No progress updates recorded yet. Fill out the form above to log the first update.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {job.workUpdates.map((item, idx) => (
              <div
                key={item.id || idx}
                style={{
                  padding: '12px',
                  background: 'var(--color-bg-alt)',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--color-border-subtle)'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontWeight: 600, color: 'var(--color-primary)', fontSize: 'var(--font-size-sm)' }}>
                    {item.stage}
                  </span>
                  <span style={{ fontSize: '0.72rem', color: 'var(--color-text-muted)' }}>
                    {new Date(item.updatedAt).toLocaleString()}
                  </span>
                </div>
                <div style={{ fontWeight: 500, fontSize: 'var(--font-size-sm)', margin: '4px 0' }}>
                  {item.description}
                </div>
                {item.workPerformed && (
                  <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)', margin: '2px 0' }}>
                    <strong>Performed:</strong> {item.workPerformed}
                  </p>
                )}
                {item.materialsUsed && (
                  <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)', marginTop: '2px' }}>
                    <strong>Materials:</strong> {item.materialsUsed} {item.cost ? `($${item.cost})` : ''}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
