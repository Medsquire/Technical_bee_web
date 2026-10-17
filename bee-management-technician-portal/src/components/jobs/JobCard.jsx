import React from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Calendar, Clock, Wrench, ChevronRight } from 'lucide-react';
import StatusBadge from '../common/StatusBadge';
import PriorityBadge from '../common/PriorityBadge';
import GatePassBadge from '../common/GatePassBadge';

export default function JobCard({ job }) {
  const navigate = useNavigate();

  const handleCardClick = () => {
    navigate(`/jobs/${job.id}`);
  };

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
