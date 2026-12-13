import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  MessageSquare,
  ArrowLeft,
  Send,
  AlertCircle,
  ShieldAlert,
  UserCheck,
  Clock,
  CheckCircle2,
  HelpCircle
} from 'lucide-react';
import { Workservice } from '../services/Workservice';
import { supervisorMessageService } from '../services/supervisorMessageService';
import { useAuth } from '../context/AuthContext';
import PhotoUploader from '../components/forms/PhotoUploader';
import LoadingState from '../components/common/LoadingState';
import RequiredStar from '../components/common/RequiredStar';

export default function MessageSupervisor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [job, setJob] = useState(null);
  const [threads, setThreads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Form Fields
  const [reason, setReason] = useState('Tools or parts unavailable');
  const [message, setMessage] = useState('');
  const [nextAvailableDate, setNextAvailableDate] = useState('');
  const [photos, setPhotos] = useState([]);

  // Follow-up input for existing thread
  const [followUpTexts, setFollowUpTexts] = useState({});

  const reasonOptions = [
    'Outside my expertise',
    'Specialist required',
    'Tools or parts unavailable',
    'Property access unavailable',
    'Safety concern',
    'Schedule or availability issue',
    'Need technical guidance',
    'Other'
  ];

  const loadData = async () => {
    try {
      setLoading(true);
      const [jobData, messageThreads] = await Promise.all([
        Workservice.getJobById(id),
        supervisorMessageService.getMessagesByJobId(id)
      ]);
      setJob(jobData);
      setThreads(messageThreads);
    } catch (err) {
      setError(err.message || 'Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();

    // Listen for mock supervisor responses
    const handleUpdate = (e) => {
      if (e.detail?.jobId === id) {
        supervisorMessageService.getMessagesByJobId(id).then(setThreads);
      }
    };
    window.addEventListener('bee:supervisor-update', handleUpdate);
    return () => window.removeEventListener('bee:supervisor-update', handleUpdate);
  }, [id]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!message.trim()) {
      setError('Please enter a detailed message explaining your request for assistance.');
      return;
    }

    setSubmitting(true);
    try {
      await supervisorMessageService.sendMessage(id, {
        reason,
        message,
        nextAvailableDate,
        technicianName: user?.name || 'Raju Kumar',
        supervisorName: job.supervisor?.name || 'David Vance (Supervisor)',
        attachmentUrl: photos.length > 0 ? photos[0].fileUrl : null
      });

      setSuccess('Message dispatched to supervisor! Status is tracked below.');
      setMessage('');
      setNextAvailableDate('');
      setPhotos([]);

      const updated = await supervisorMessageService.getMessagesByJobId(id);
      setThreads(updated);
    } catch (err) {
      setError(err.message || 'Failed to dispatch message to supervisor.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSendFollowUp = async (threadId) => {
    const text = followUpTexts[threadId];
    if (!text || !text.trim()) return;

    try {
      await supervisorMessageService.sendFollowUp(threadId, text.trim(), user?.name || 'Raju Kumar');
      setFollowUpTexts(prev => ({ ...prev, [threadId]: '' }));
      const updated = await supervisorMessageService.getMessagesByJobId(id);
      setThreads(updated);
    } catch (err) {
      alert('Failed to send follow-up: ' + err.message);
    }
  };

  if (loading) return <LoadingState message="Loading supervisor communication thread..." />;
  if (!job) return <div>Job not found</div>;

  return (
    <div style={{ maxWidth: '850px', margin: '0 auto' }}>
      <div className="page-header">
        <div className="page-title-group">
          <h1>Message Supervisor</h1>
          <p>
            Request technical guidance, parts assistance, or specialist escalation for <strong>{job.id}</strong>.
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

      {/* Critical Business Rule Banner */}
      <div style={{
        background: 'var(--color-bg-surface)',
        border: '1.5px solid var(--color-border)',
        borderRadius: 'var(--radius-md)',
        padding: '14px',
        marginBottom: 'var(--space-5)',
        display: 'flex',
        gap: '12px',
        alignItems: 'flex-start'
      }}>
        <UserCheck size={22} style={{ color: 'var(--color-primary)', flexShrink: 0, marginTop: '2px' }} />
        <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-primary)', lineHeight: 1.5 }}>
          <strong style={{ color: 'var(--color-primary)' }}>Official Workflow Notice:</strong> Technicians cannot independently cancel, reassign, or reject Works.
          When blocked, you must message your supervisor.
          <strong> The job remains assigned and active</strong> until an authorized supervisor makes a scheduling or allocation decision.
        </div>
      </div>

      {/* Job Context Read-Only Header */}
      <div className="card" style={{ marginBottom: 'var(--space-4)' }}>
        <div className="detail-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))' }}>
          <div className="detail-item">
            <span className="detail-label">Job & Case ID</span>
            <span className="detail-value" style={{ fontFamily: 'monospace', color: 'var(--color-primary)' }}>
              {job.id} ({job.complaintId})
            </span>
          </div>
          <div className="detail-item">
            <span className="detail-label">Current Job Status</span>
            <span className="detail-value">{job.status}</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">Assigned Supervisor</span>
            <span className="detail-value">{job.supervisor?.name || 'David Vance'}</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">Property & Unit</span>
            <span className="detail-value">{job.property.name} ({job.property.unit})</span>
          </div>
        </div>
      </div>

      {/* New Message Form */}
      <div className="card" style={{ marginBottom: 'var(--space-5)' }}>
        <div className="card-header">
          <div className="card-title">
            <MessageSquare size={18} style={{ color: 'var(--color-primary)' }} />
            <span>Send New Assistance Request</span>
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

        {success && (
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
            <span>{success}</span>
          </div>
        )}

        <form onSubmit={handleSendMessage}>
          <div className="form-group">
            <label htmlFor="sup-reason">Assistance Request Reason <RequiredStar value={reason} /></label>
            <select
              id="sup-reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              required
            >
              {reasonOptions.map(opt => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="sup-msg">Detailed Message for Supervisor <RequiredStar value={message} /></label>
            <textarea
              id="sup-msg"
              rows={4}
              placeholder="Explain the technical impediment, needed equipment/parts, or why supervisor decision is required..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="avail-time">Next Available Date or Preferred Schedule (Optional)</label>
            <input
              id="avail-time"
              type="datetime-local"
              value={nextAvailableDate}
              onChange={(e) => setNextAvailableDate(e.target.value)}
            />
          </div>

          <PhotoUploader
            photos={photos}
            onPhotosChange={setPhotos}
            label="Attach Supporting Photo or Measurement (Optional)"
            maxPhotos={1}
          />

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: 'var(--space-4)', borderTop: '1px solid var(--color-border)', paddingTop: 'var(--space-4)' }}>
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
              <Send size={14} />
              <span>{submitting ? 'Transmitting...' : 'Send Message to Supervisor'}</span>
            </button>
          </div>
        </form>
      </div>

      {/* Communication Thread History */}
      <div className="card">
        <div className="card-header">
          <div className="card-title">
            <Clock size={18} style={{ color: 'var(--color-primary)' }} />
            <span>Message History with Supervisor ({threads.length})</span>
          </div>
        </div>

        {threads.length === 0 ? (
          <div style={{ color: 'var(--color-text-muted)', fontSize: 'var(--font-size-xs)', padding: 'var(--space-2)' }}>
            No prior supervisor communications logged for this job.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {threads.map(thread => (
              <div
                key={thread.id}
                style={{
                  border: '1px solid var(--color-border)',
                  borderRadius: 'var(--radius-sm)',
                  overflow: 'hidden'
                }}
              >
                {/* Thread Header */}
                <div style={{
                  padding: '10px 14px',
                  background: 'var(--color-bg-surface)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  borderBottom: '1px solid var(--color-border)'
                }}>
                  <div>
                    <span style={{ fontWeight: 600, fontSize: 'var(--font-size-xs)', color: 'var(--color-primary)' }}>
                      Reason: {thread.reason}
                    </span>
                    <span style={{ fontSize: '0.72rem', color: 'var(--color-text-muted)', marginLeft: '8px' }}>
                      {new Date(thread.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <div>
                    <span
                      className="badge"
                      style={{
                        backgroundColor: thread.status === 'RESPONDED' ? '#DCFCE7' : '#FEF3C7',
                        color: thread.status === 'RESPONDED' ? '#15803D' : '#92400E',
                        border: `1px solid ${thread.status === 'RESPONDED' ? '#BBF7D0' : '#FDE68A'}`
                      }}
                    >
                      Status: {thread.status}
                    </span>
                  </div>
                </div>

                {/* Messages Sequence */}
                <div style={{ padding: '14px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {thread.messages.map(m => {
                    const isTech = m.senderRole === 'TECHNICIAN';
                    return (
                      <div
                        key={m.id}
                        style={{
                          alignSelf: isTech ? 'flex-start' : 'flex-end',
                          maxWidth: '85%',
                          background: isTech ? 'var(--color-bg-card)' : 'var(--color-bg-surface)',
                          border: `1px solid ${isTech ? 'var(--color-border-subtle)' : 'var(--color-border)'}`,
                          borderRadius: 'var(--radius-sm)',
                          padding: '10px 12px'
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', fontSize: '0.7rem', color: 'var(--color-text-muted)', marginBottom: '4px' }}>
                          <span style={{ fontWeight: 600, color: isTech ? 'var(--color-primary)' : 'var(--color-success)' }}>
                            {m.senderName} ({m.senderRole})
                          </span>
                          <span>{new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        </div>
                        <p style={{ margin: 0, fontSize: 'var(--font-size-xs)', color: 'var(--color-text-primary)', lineHeight: 1.4 }}>
                          {m.text}
                        </p>
                      </div>
                    );
                  })}

                  {/* Follow-up input */}
                  <div style={{ marginTop: '8px', display: 'flex', gap: '8px' }}>
                    <input
                      type="text"
                      placeholder="Add a follow-up response for supervisor..."
                      value={followUpTexts[thread.id] || ''}
                      onChange={(e) => setFollowUpTexts({ ...followUpTexts, [thread.id]: e.target.value })}
                      onKeyDown={(e) => { if (e.key === 'Enter') handleSendFollowUp(thread.id); }}
                      style={{ fontSize: 'var(--font-size-xs)' }}
                    />
                    <button
                      type="button"
                      className="btn-secondary btn-sm"
                      onClick={() => handleSendFollowUp(thread.id)}
                    >
                      <Send size={12} />
                      <span>Reply</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
