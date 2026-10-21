import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { 
  ShieldCheck, 
  ShieldAlert, 
  Clock, 
  ArrowLeft, 
  FileCheck, 
  MessageSquare, 
  RotateCcw, 
  CheckCircle2, 
  AlertTriangle 
} from 'lucide-react';
import { jobService } from '../services/jobService';
import LoadingState from '../components/common/LoadingState';
import StatusBadge from '../components/common/StatusBadge';
import BeforeAfterComparison from '../components/jobs/BeforeAfterComparison';

export default function VerificationStatus() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const justSubmitted = searchParams.get('submitted') === 'true';

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function loadJob() {
      try {
        setLoading(true);
        const data = await jobService.getJobById(id);
        setJob(data);
      } catch (err) {
        setError(err.message || 'Job not found');
      } finally {
        setLoading(false);
      }
    }
    loadJob();
  }, [id]);

  if (loading) return <LoadingState message="Loading verification report..." />;
  if (!job) return <div>Job not found</div>;

  const verification = job.verification || {
    status: 'AWAITING_VERIFICATION',
    submittedAt: job.completion?.submittedAt || job.assignedAt,
    remarks: 'Completion report under review by site supervisor and resident.',
    verifiedBy: null,
    verifiedAt: null
  };

  const isVerified = verification.status === 'VERIFIED';
  const isRework = verification.status === 'REWORK_REQUIRED';
  const isAwaiting = verification.status === 'AWAITING_VERIFICATION' || verification.status === 'UNDER_REVIEW';

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      <div className="page-header">
        <div className="page-title-group">
          <h1>Verification Status</h1>
          <p>Supervisory and resident quality verification record for <strong>{job.id}</strong>.</p>
        </div>
        <button 
          type="button" 
          className="btn-outline btn-sm" 
          onClick={() => navigate(`/jobs/${id}`)}
        >
          <ArrowLeft size={14} />
          <span>Return to Job Details</span>
        </button>
      </div>

      {justSubmitted && (
        <div style={{
          background: 'var(--color-success-bg)',
          border: '1px solid var(--color-success-border)',
          borderRadius: 'var(--radius-sm)',
          padding: '12px 14px',
          marginBottom: 'var(--space-4)',
          display: 'flex',
          gap: '10px',
          alignItems: 'center',
          color: 'var(--color-success-text)',
          fontSize: 'var(--font-size-sm)'
        }}>
          <CheckCircle2 size={18} />
          <span>Your completion report was submitted successfully! It is now pending verification.</span>
        </div>
      )}

      {/* Main Status Panel */}
      <div className="card" style={{ marginBottom: 'var(--space-5)' }}>
        <div className="card-header">
          <div className="card-title">
            {isVerified ? (
              <ShieldCheck size={20} style={{ color: 'var(--color-success)' }} />
            ) : isRework ? (
              <ShieldAlert size={20} style={{ color: 'var(--color-error)' }} />
            ) : (
              <Clock size={20} style={{ color: 'var(--color-warning)' }} />
            )}
            <span>Current Stage: {verification.status.replace(/_/g, ' ')}</span>
          </div>
          <StatusBadge status={job.status} />
        </div>

        <div className="detail-grid" style={{ marginBottom: 'var(--space-4)' }}>
          <div className="detail-item">
            <span className="detail-label">Completion Submitted At</span>
            <span className="detail-value" style={{ fontSize: 'var(--font-size-xs)' }}>
              {new Date(verification.submittedAt).toLocaleString()}
            </span>
          </div>

          <div className="detail-item">
            <span className="detail-label">Verification Decision Date</span>
            <span className="detail-value" style={{ fontSize: 'var(--font-size-xs)' }}>
              {verification.verifiedAt ? new Date(verification.verifiedAt).toLocaleString() : 'Pending Inspection'}
            </span>
          </div>

          <div className="detail-item">
            <span className="detail-label">Authorized Verifier</span>
            <span className="detail-value">
              {verification.verifiedBy || 'Assigned Supervisor / Resident Signoff'}
            </span>
          </div>

          <div className="detail-item">
            <span className="detail-label">Quality Outcome</span>
            <span className="detail-value" style={{ 
              fontWeight: 700, 
              color: isVerified ? 'var(--color-success)' : isRework ? 'var(--color-error)' : 'var(--color-warning)' 
            }}>
              {isVerified ? 'APPROVED & VERIFIED' : isRework ? 'CORRECTIONS REQUIRED' : 'AWAITING INSPECTION'}
            </span>
          </div>
        </div>

        {/* Verifier Remarks / Feedback */}
        <div style={{
          background: isVerified ? 'var(--color-success-bg)' : isRework ? 'var(--color-error-bg)' : 'var(--color-bg-surface)',
          border: `1px solid ${isVerified ? 'var(--color-success-border)' : isRework ? 'var(--color-error-border)' : 'var(--color-border)'}`,
          borderRadius: 'var(--radius-sm)',
          padding: '14px',
          marginBottom: 'var(--space-4)'
        }}>
          <div style={{ 
            fontSize: 'var(--font-size-xs)', 
            fontWeight: 600, 
            color: isVerified ? 'var(--color-success-text)' : isRework ? 'var(--color-error-text)' : 'var(--color-primary)', 
            marginBottom: '4px' 
          }}>
            Verifier Remarks:
          </div>
          <p style={{ margin: 0, fontSize: 'var(--font-size-sm)', color: 'var(--color-text-primary)', lineHeight: 1.5 }}>
            "{verification.remarks || 'No remarks entered yet.'}"
          </p>
        </div>

        {/* If Corrections Required */}
        {isRework && (
          <div style={{
            background: '#FFF1F2',
            border: '1px solid #FECDD3',
            borderRadius: 'var(--radius-sm)',
            padding: '14px',
            marginBottom: 'var(--space-4)'
          }}>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center', color: '#BE123C', fontWeight: 600, fontSize: 'var(--font-size-xs)', marginBottom: '4px' }}>
              <AlertTriangle size={16} />
              <span>Mandatory Corrective Action Required:</span>
            </div>
            <p style={{ margin: 0, fontSize: 'var(--font-size-sm)', color: '#881337', lineHeight: 1.5 }}>
              {verification.requiredCorrections || 'Please review supervisor notes and re-inspect equipment.'}
            </p>
            <div style={{ marginTop: '12px' }}>
              <button
                type="button"
                className="btn-primary btn-sm"
                onClick={() => navigate(`/jobs/${id}/complete?rework=true`)}
              >
                <RotateCcw size={14} />
                <span>Open Form to Address Corrections & Resubmit</span>
              </button>
            </div>
          </div>
        )}

        {/* Action Controls */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', borderTop: '1px solid var(--color-border)', paddingTop: 'var(--space-4)' }}>
          <button
            type="button"
            className="btn-outline btn-sm"
            onClick={() => navigate(`/jobs/${id}/message-supervisor`)}
          >
            <MessageSquare size={14} />
            <span>Message Supervisor</span>
          </button>

          <button
            type="button"
            className="btn-secondary btn-sm"
            onClick={() => navigate(`/jobs/${id}`)}
          >
            <span>Return to Job Details</span>
          </button>
        </div>
      </div>

      {/* Visual Resolution Proof: Before Complaint Issue vs After Resolved Work */}
      <BeforeAfterComparison job={job} />
    </div>
  );
}
