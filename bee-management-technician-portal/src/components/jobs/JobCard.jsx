import React from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Calendar, Clock, Wrench, ChevronRight, Camera, Check } from 'lucide-react';
import StatusBadge from '../common/StatusBadge';
import PriorityBadge from '../common/PriorityBadge';
import GatePassBadge from '../common/GatePassBadge';

export default function JobCard({ job }) {
  const navigate = useNavigate();

  const handleCardClick = () => {
    navigate(`/jobs/${job.id}`);
  };

  const hasBefore = (job.beforePhotos && job.beforePhotos.length > 0) || (job.attachments && job.attachments.length > 0);
  const hasAfter = (job.afterPhotos && job.afterPhotos.length > 0) || (job.completion?.afterPhotos && job.completion.afterPhotos.length > 0);

  return (
    <div 
      className="job-card" 
      onClick={handleCardClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') handleCardClick(); }}
      aria-label={`View details for Job ${job.id}`}
    >
      <div className="job-card-header">
        <div>
          <span className="job-id-code">{job.id}</span>
          <span style={{ color: 'var(--color-text-muted)', fontSize: 'var(--font-size-xs)', marginLeft: '6px' }}>
            ({job.complaintId})
          </span>
        </div>
        <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
          <PriorityBadge priority={job.priority} />
          <StatusBadge status={job.status} />
        </div>
      </div>

      <h3 className="job-title">{job.complaintTitle}</h3>

      <div className="job-meta-row">
        <div className="job-meta-item" title="Service Category">
          <Wrench size={13} style={{ color: 'var(--color-primary)' }} />
          <span>{job.serviceCategory} • {job.subCategory}</span>
        </div>
      </div>

      <div className="job-meta-row">
        <div className="job-meta-item" title="Property & Unit Location">
          <MapPin size={13} style={{ color: 'var(--color-text-secondary)' }} />
          <span style={{ fontWeight: 500 }}>
            {job.property.name} ({job.property.tower ? `${job.property.tower}, ` : ''}{job.property.unit})
          </span>
        </div>
      </div>

      {/* Before / After Photo Status Indicator */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '5px 8px',
        background: hasAfter ? '#F0FDF4' : hasBefore ? '#FEF2F2' : 'var(--color-bg-alt)',
        border: `1px solid ${hasAfter ? '#BBF7D0' : hasBefore ? '#FECACA' : 'var(--color-border-subtle)'}`,
        borderRadius: 'var(--radius-xs)',
        fontSize: '0.72rem'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
          <Camera size={13} style={{ color: hasAfter ? 'var(--color-success)' : hasBefore ? 'var(--color-error)' : 'var(--color-text-muted)' }} />
          <span style={{ fontWeight: 600, color: hasAfter ? 'var(--color-success-text)' : hasBefore ? 'var(--color-error-text)' : 'var(--color-text-secondary)' }}>
            {hasAfter ? 'Before & After Photos Available' : hasBefore ? 'Complaint Issue Photo Attached' : 'Photos: Pending'}
          </span>
        </div>
        {hasAfter && (
          <span style={{ color: 'var(--color-success)', fontWeight: 700, fontSize: '0.68rem', display: 'flex', alignItems: 'center', gap: '2px' }}>
            <Check size={11} />
            <span>Resolved Proof</span>
          </span>
        )}
      </div>

      <div className="job-card-footer">
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <GatePassBadge gatePassId={job.gatePassId} />
          <div className="job-meta-item" title="Due Deadline">
            <Clock size={12} style={{ color: 'var(--color-warning)' }} />
            <span>Due: {new Date(job.deadline).toLocaleDateString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
          </div>
        </div>

        <div style={{ color: 'var(--color-primary)', display: 'flex', alignItems: 'center', fontSize: 'var(--font-size-xs)', fontWeight: 600 }}>
          <span>Details</span>
          <ChevronRight size={14} />
        </div>
      </div>
    </div>
  );
}
