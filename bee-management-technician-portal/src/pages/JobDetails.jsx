import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { 
  Briefcase, 
  MapPin, 
  User, 
  Phone, 
  Mail, 
  Calendar, 
  Clock, 
  Wrench, 
  Play, 
  PlusCircle, 
  PauseCircle, 
  MessageSquare, 
  CheckSquare, 
  ShieldCheck, 
  AlertTriangle, 
  ChevronRight, 
  FileText, 
  FileCheck 
} from 'lucide-react';
import { jobService } from '../services/jobService';
import StatusBadge from '../components/common/StatusBadge';
import PriorityBadge from '../components/common/PriorityBadge';
import GatePassDetails from '../components/gatePass/GatePassDetails';
import WorkTimeline from '../components/jobs/WorkTimeline';
import AttachmentGallery from '../components/jobs/AttachmentGallery';
import BeforeAfterComparison from '../components/jobs/BeforeAfterComparison';
import LoadingState from '../components/common/LoadingState';
import ErrorState from '../components/common/ErrorState';

export default function JobDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchJob = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await jobService.getJobById(id);
      setJob(data);
    } catch (err) {
      setError(err.message || 'Job record not found.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJob();
  }, [id]);

  if (loading) return <LoadingState message="Loading complete complaint details..." />;
  if (error || !job) return <ErrorState message={error} onRetry={fetchJob} />;

  return (
    <div>
      {/* Top Header with Breadcrumbs & Permitted Actions */}
      <div className="page-header" style={{ marginBottom: 'var(--space-4)' }}>
        <div className="page-title-group">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
            <span style={{ fontFamily: 'monospace', fontWeight: 700, fontSize: '1.25rem', color: 'var(--color-primary)' }}>
              {job.id}
            </span>
            <PriorityBadge priority={job.priority} />
            <StatusBadge status={job.status} />
          </div>
          <h1>{job.complaintTitle}</h1>
          <p style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: 'var(--font-size-xs)' }}>
            <MapPin size={13} />
            <span>{job.property.name} • {job.property.tower ? `${job.property.tower}, ` : ''}{job.property.unit}</span>
          </p>
        </div>

        {/* Section I — Permitted Job Actions Bar */}
        <div className="page-actions">
          {job.status === 'ASSIGNED' && (
            <button 
              className="btn-primary" 
              onClick={() => navigate(`/jobs/${job.id}/start-work`)}
            >
              <Play size={15} />
              <span>Start Work / Inspection</span>
            </button>
          )}

          {job.status === 'IN_PROGRESS' && (
            <>
              <button 
                className="btn-secondary" 
                onClick={() => navigate(`/jobs/${job.id}/work-updates`)}
              >
                <PlusCircle size={15} />
                <span>Add Work Update</span>
              </button>
              <button 
                className="btn-primary" 
                onClick={() => navigate(`/jobs/${job.id}/complete`)}
              >
                <CheckSquare size={15} />
                <span>Complete Job</span>
              </button>
            </>
          )}

          {(job.status === 'ASSIGNED' || job.status === 'IN_PROGRESS') && (
            <button 
              className="btn-outline" 
              onClick={() => navigate(`/jobs/${job.id}/hold`)}
              title="Report blocker or place job on hold"
            >
              <PauseCircle size={15} />
              <span>Put On Hold</span>
            </button>
          )}

          {job.status === 'ON_HOLD' && (
            <button 
              className="btn-primary" 
              onClick={() => navigate(`/jobs/${job.id}/start-work`)}
            >
              <Play size={15} />
              <span>Resume Work</span>
            </button>
          )}

          {(job.status === 'COMPLETED' || job.status === 'VERIFIED' || job.status === 'REWORK_REQUIRED') && (
            <button 
              className="btn-secondary" 
              onClick={() => navigate(`/jobs/${job.id}/verification`)}
            >
              <ShieldCheck size={15} />
              <span>View Verification</span>
            </button>
          )}

          {job.status === 'REWORK_REQUIRED' && (
            <button 
              className="btn-primary" 
              onClick={() => navigate(`/jobs/${job.id}/complete?rework=true`)}
            >
              <FileCheck size={15} />
              <span>Address Corrections</span>
            </button>
          )}

          {/* Supervisor Communication is always available */}
          <button 
            className="btn-outline" 
            onClick={() => navigate(`/jobs/${job.id}/message-supervisor`)}
          >
            <MessageSquare size={15} />
            <span>Message Supervisor</span>
          </button>
        </div>
      </div>

      {/* Main Sections Layout */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 2fr) minmax(0, 1.15fr)', gap: 'var(--space-4)' }}>
        
        {/* Left Side: Overview, Gate Pass, Resident, Location, Symptoms, Photos, Diagnosis */}
        <div>
          {/* SECTION A — Job Overview */}
          <section className="card" style={{ marginBottom: 'var(--space-4)' }}>
            <div className="card-header">
              <div className="card-title">
                <Briefcase size={18} style={{ color: 'var(--color-primary)' }} />
                <span>Section A — Job Overview</span>
              </div>
              <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)' }}>
                Case: <strong style={{ color: 'var(--color-text-primary)' }}>{job.complaintId}</strong>
              </span>
            </div>

            <div className="detail-grid" style={{ marginBottom: 'var(--space-4)' }}>
              <div className="detail-item">
                <span className="detail-label">Service Category</span>
                <span className="detail-value">{job.serviceCategory}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Subcategory</span>
                <span className="detail-value">{job.subCategory}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Reported Date & Time</span>
                <span className="detail-value" style={{ fontSize: 'var(--font-size-xs)' }}>
                  {new Date(job.reportedAt).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
                </span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Assigned Date & Time</span>
                <span className="detail-value" style={{ fontSize: 'var(--font-size-xs)' }}>
                  {new Date(job.assignedAt).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
                </span>
              </div>
              <div className="detail-item">
                <span className="detail-label">SLA Resolution Target</span>
                <span className="detail-value" style={{ color: 'var(--color-warning)', fontSize: 'var(--font-size-xs)' }}>
                  {new Date(job.deadline).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })} ({job.slaStatus})
                </span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Assigned Supervisor</span>
                <span className="detail-value">{job.supervisor?.name || 'David Vance'}</span>
              </div>
            </div>

            {/* Preserved Full Original Resident Complaint Description */}
            <div style={{ background: 'var(--color-bg-surface)', padding: '12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-border)', marginBottom: 'var(--space-3)' }}>
              <div style={{ fontSize: 'var(--font-size-xs)', fontWeight: 600, color: 'var(--color-primary)', marginBottom: '4px' }}>
                Original Complaint Description Submitted by Resident:
              </div>
              <p style={{ color: 'var(--color-text-primary)', fontSize: 'var(--font-size-sm)', margin: 0, lineHeight: 1.5 }}>
                "{job.originalDescription}"
              </p>
            </div>

            {/* Work Instructions */}
            {job.workInstructions && (
              <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)' }}>
                <strong>Work Instructions:</strong> {job.workInstructions}
              </div>
            )}
          </section>

          {/* SECTION B — Gate Pass & Property Access (Directly after Section A, before Section C) */}
          <GatePassDetails gatePassId={job.gatePassId} jobId={job.id} />

          {/* SECTION C — Resident Information */}
          <section className="card" style={{ marginBottom: 'var(--space-4)' }}>
            <div className="card-header">
              <div className="card-title">
                <User size={18} style={{ color: 'var(--color-primary)' }} />
                <span>Section C — Resident Information</span>
              </div>
            </div>

            <div className="detail-grid" style={{ marginBottom: 'var(--space-3)' }}>
              <div className="detail-item">
                <span className="detail-label">Resident Name</span>
                <span className="detail-value">{job.resident.name}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Authorized Contact</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '2px' }}>
                  <span className="detail-value">{job.resident.contactNumber}</span>
                  <a 
                    href={`tel:${job.resident.contactNumber}`} 
                    className="btn-secondary btn-sm" 
                    style={{ padding: '2px 6px', fontSize: '0.7rem' }}
                    title="Call Resident"
                  >
                    <Phone size={11} />
                    <span>Call</span>
                  </a>
                </div>
              </div>
              {job.resident.email && (
                <div className="detail-item">
                  <span className="detail-label">Email</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '2px' }}>
                    <span className="detail-value" style={{ fontSize: 'var(--font-size-xs)' }}>{job.resident.email}</span>
                    <a 
                      href={`mailto:${job.resident.email}`} 
                      className="btn-outline btn-sm" 
                      style={{ padding: '2px 6px', fontSize: '0.7rem' }}
                      title="Email Resident"
                    >
                      <Mail size={11} />
                      <span>Email</span>
                    </a>
                  </div>
                </div>
              )}
            </div>

            {job.resident.accessNotes && (
              <div style={{ fontSize: 'var(--font-size-xs)', background: 'var(--color-bg-alt)', padding: '8px 10px', borderRadius: 'var(--radius-sm)' }}>
                <strong>Resident Access Notes:</strong> {job.resident.accessNotes}
              </div>
            )}
          </section>

          {/* SECTION D — Property and Exact Job Location */}
          <section className="card" style={{ marginBottom: 'var(--space-4)' }}>
            <div className="card-header">
              <div className="card-title">
                <MapPin size={18} style={{ color: 'var(--color-primary)' }} />
                <span>Section D — Property and Exact Location</span>
              </div>
            </div>

            <div className="detail-grid" style={{ marginBottom: 'var(--space-3)' }}>
              <div className="detail-item">
                <span className="detail-label">Property / Community</span>
                <span className="detail-value">{job.property.name}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Tower / Block</span>
                <span className="detail-value">{job.property.tower || 'N/A'}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Floor & Flat/Unit</span>
                <span className="detail-value">{job.property.floor} • {job.property.unit}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Site Contact</span>
                <span className="detail-value">{job.property.contactPerson} ({job.property.contactNumber})</span>
              </div>
              <div className="detail-item" style={{ gridColumn: '1 / -1' }}>
                <span className="detail-label">Exact Location Inside Unit</span>
                <span className="detail-value">{job.property.exactLocation}</span>
              </div>
              <div className="detail-item" style={{ gridColumn: '1 / -1' }}>
                <span className="detail-label">Property Address</span>
                <span className="detail-value" style={{ fontSize: 'var(--font-size-xs)' }}>{job.property.address}</span>
              </div>
            </div>
          </section>

          {/* SECTION E — Complaint Symptoms and Impact */}
          <section className="card" style={{ marginBottom: 'var(--space-4)' }}>
            <div className="card-header">
              <div className="card-title">
                <FileText size={18} style={{ color: 'var(--color-primary)' }} />
                <span>Section E — Complaint Symptoms & Impact</span>
              </div>
            </div>

            <div className="detail-grid">
              <div className="detail-item" style={{ gridColumn: '1 / -1' }}>
                <span className="detail-label">Observed Symptoms Reported by Resident</span>
                <span className="detail-value">{job.complaintSymptoms.symptoms}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Problem Started</span>
                <span className="detail-value">{job.complaintSymptoms.problemStarted}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Resident Suspected Cause</span>
                <span className="detail-value">{job.complaintSymptoms.suspectedCause}</span>
              </div>
              <div className="detail-item" style={{ gridColumn: '1 / -1' }}>
                <span className="detail-label">Impact on Residents</span>
                <span className="detail-value">{job.complaintSymptoms.impact}</span>
              </div>
              {job.complaintSymptoms.accessRestrictions && (
                <div className="detail-item" style={{ gridColumn: '1 / -1' }}>
                  <span className="detail-label">Resident Access Restrictions</span>
                  <span className="detail-value">{job.complaintSymptoms.accessRestrictions}</span>
                </div>
              )}
            </div>
          </section>

          {/* SECTION F — Complaint Issue & Resolution Proof (Before & After) */}
          <BeforeAfterComparison 
            job={job}
            onUploadAfterClick={() => navigate(`/jobs/${job.id}/complete`)}
          />

          {/* Additional Complaint Documents */}
          {job.attachments && job.attachments.length > 0 && (
            <section className="card" style={{ marginBottom: 'var(--space-4)' }}>
              <div className="card-header">
                <div className="card-title">
                  <span>Additional Resident Attachments ({job.attachments.length})</span>
                </div>
              </div>
              <AttachmentGallery attachments={job.attachments} />
            </section>
          )}

          {/* SECTION G — Inspection and Diagnosis */}
          <section className="card" style={{ marginBottom: 'var(--space-4)' }}>
            <div className="card-header">
              <div className="card-title">
                <Wrench size={18} style={{ color: 'var(--color-primary)' }} />
                <span>Section G — Technician Inspection & Diagnosis</span>
              </div>
              {job.status === 'ASSIGNED' && (
                <button 
                  className="btn-secondary btn-sm" 
                  onClick={() => navigate(`/jobs/${job.id}/start-work`)}
                >
                  Record Inspection
                </button>
              )}
            </div>

            {job.inspection ? (
              <div className="detail-grid">
                <div className="detail-item" style={{ gridColumn: '1 / -1' }}>
                  <span className="detail-label">Confirmed Preliminary Diagnosis</span>
                  <span className="detail-value" style={{ color: 'var(--color-primary)' }}>
                    {job.inspection.preliminaryDiagnosis}
                  </span>
                </div>
                <div className="detail-item" style={{ gridColumn: '1 / -1' }}>
                  <span className="detail-label">Initial Inspection Notes</span>
                  <p style={{ margin: 0, fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)', lineHeight: 1.4 }}>
                    {job.inspection.notes}
                  </p>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Tools & Parts Required</span>
                  <span className="detail-value">{job.inspection.toolsRequired || 'Standard tool kit'}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Inspection Started At</span>
                  <span className="detail-value" style={{ fontSize: 'var(--font-size-xs)' }}>
                    {new Date(job.inspection.startedAt).toLocaleString()}
                  </span>
                </div>
              </div>
            ) : (
              <div style={{ color: 'var(--color-text-muted)', fontSize: 'var(--font-size-xs)', padding: 'var(--space-2)' }}>
                Inspection not yet conducted. Click "Start Work / Inspection" to commence work and record findings.
              </div>
            )}
          </section>

        </div>

        {/* Right Side: Timeline, Supervisor Help Box, Work Updates */}
        <div>
          {/* SECTION H — Work Timeline */}
          <section className="card" style={{ marginBottom: 'var(--space-4)' }}>
            <div className="card-header">
              <div className="card-title">
                <Clock size={18} style={{ color: 'var(--color-primary)' }} />
                <span>Section H — Work Timeline</span>
              </div>
            </div>
            <WorkTimeline events={job.timeline} />
          </section>

          {/* Supervisor Communication Shortcut */}
          <div className="card" style={{ marginBottom: 'var(--space-4)', background: 'var(--color-bg-surface)' }}>
            <div className="card-header" style={{ borderBottomColor: 'var(--color-border)' }}>
              <div className="card-title">
                <MessageSquare size={18} style={{ color: 'var(--color-primary)' }} />
                <span>Need Assistance?</span>
              </div>
            </div>
            <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)', lineHeight: 1.4, marginBottom: 'var(--space-3)' }}>
              If you lack required parts, face access issues, or need specialist guidance, message your supervisor immediately. 
              <strong> The assignment remains active until authorized supervisor action.</strong>
            </p>
            <button 
              className="btn-primary btn-sm" 
              style={{ width: '100%' }}
              onClick={() => navigate(`/jobs/${job.id}/message-supervisor`)}
            >
              <MessageSquare size={14} />
              <span>Contact Supervisor ({job.supervisor?.name || 'David Vance'})</span>
            </button>
          </div>

          {/* Previous Work Updates */}
          {job.workUpdates && job.workUpdates.length > 0 && (
            <div className="card">
              <div className="card-header">
                <div className="card-title">
                  <span>Work Progress Updates</span>
                </div>
                <button 
                  className="btn-outline btn-sm" 
                  style={{ fontSize: '0.72rem', padding: '2px 6px' }}
                  onClick={() => navigate(`/jobs/${job.id}/work-updates`)}
                >
                  Add Update
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {job.workUpdates.map((update, idx) => (
                  <div key={update.id || idx} style={{ borderBottom: '1px solid var(--color-border-subtle)', paddingBottom: '8px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontWeight: 600, fontSize: 'var(--font-size-xs)', color: 'var(--color-primary)' }}>
                        {update.stage}
                      </span>
                      <span style={{ fontSize: '0.7rem', color: 'var(--color-text-muted)' }}>
                        {new Date(update.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-primary)', margin: '4px 0 0', lineHeight: 1.4 }}>
                      {update.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>

      </div>
    </div>
  );
}
