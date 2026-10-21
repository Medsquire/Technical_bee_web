import React from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  MapPin, 
  Clock, 
  Wrench, 
  Zap, 
  Droplet, 
  Wind, 
  ArrowUpDown, 
  Sparkles, 
  Hammer, 
  ShieldCheck, 
  Camera, 
  Check, 
  ArrowRight,
  Shield
} from 'lucide-react';
import StatusBadge from '../common/StatusBadge';
import PriorityBadge from '../common/PriorityBadge';
import GatePassBadge from '../common/GatePassBadge';

// Helper to get category icon and color palette matching Agency X theme
export function getCategoryVisuals(category = '', title = '') {
  const text = (category + ' ' + title).toLowerCase();

  if (text.includes('lift') || text.includes('elevator')) {
    return {
      icon: <ArrowUpDown size={28} />,
      colorClass: 'blue',
      label: 'Lift & Elevator Maintenance'
    };
  }
  if (text.includes('water') || text.includes('pump') || text.includes('plumb') || text.includes('leak') || text.includes('drain')) {
    return {
      icon: <Droplet size={28} />,
      colorClass: 'purple',
      label: 'Plumbing & Drainage'
    };
  }
  if (text.includes('elect') || text.includes('power') || text.includes('light') || text.includes('wire') || text.includes('fuse')) {
    return {
      icon: <Zap size={28} />,
      colorClass: 'cyan',
      label: 'Electrical Systems'
    };
  }
  if (text.includes('ac') || text.includes('hvac') || text.includes('cool') || text.includes('air conditioner')) {
    return {
      icon: <Wind size={28} />,
      colorClass: 'teal',
      label: 'HVAC & Climate Control'
    };
  }
  if (text.includes('clean') || text.includes('housekeep') || text.includes('garbage')) {
    return {
      icon: <Sparkles size={28} />,
      label: 'Housekeeping & Sanitization',
      colorClass: 'teal'
    };
  }
  if (text.includes('door') || text.includes('lock') || text.includes('wood') || text.includes('carpenter')) {
    return {
      icon: <Hammer size={28} />,
      label: 'Carpentry & Fixtures',
      colorClass: 'amber'
    };
  }

  return {
    icon: <Wrench size={28} />,
    label: category || 'General Facility Service',
    colorClass: 'coral'
  };
}

export default function JobCard({ job, onNavigateAction }) {
  const navigate = useNavigate();

  const handleCardClick = () => {
    navigate(`/jobs/${job.id}`);
  };

  const hasBefore = (job.beforePhotos && job.beforePhotos.length > 0) || (job.attachments && job.attachments.length > 0);
  const hasAfter = (job.afterPhotos && job.afterPhotos.length > 0) || (job.completion?.afterPhotos && job.completion.afterPhotos.length > 0);

  const visuals = getCategoryVisuals(job.serviceCategory, job.complaintTitle);

  // Format friendly date and time (e.g. "Sep 24, 2025 • 10:00 AM")
  const formattedDate = new Date(job.deadline || job.assignedAt).toLocaleDateString([], {
    month: 'short',
    day: 'numeric'
  });
  const formattedTime = new Date(job.deadline || job.assignedAt).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit'
  });

  return (
    <div 
      className="agency-service-card" 
      onClick={handleCardClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') handleCardClick(); }}
      aria-label={`View details for ${job.complaintTitle}`}
    >
      {/* Top row: Signature Agency X Icon Wrapper + Badges */}
      <div className="agency-service-top">
        <div className={`agency-icon-wrapper ${visuals.colorClass}`} title={visuals.label}>
          {visuals.icon}
        </div>

        <div className="agency-service-badges">
          <span className="agency-job-code">{job.id}</span>
          <div style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
            <PriorityBadge priority={job.priority} />
            <StatusBadge status={job.status} />
          </div>
        </div>
      </div>

      {/* Title & Service Category */}
      <h3 className="agency-service-title">{job.complaintTitle}</h3>

      {/* Location */}
      <div className="agency-service-location">
        <MapPin size={14} style={{ color: 'var(--color-primary)', flexShrink: 0 }} />
        <span>
          {job.property.name} {job.property.tower ? `(${job.property.tower})` : ''} • Unit {job.property.unit}
        </span>
      </div>

      {/* Agency X Feature Checklist (from Services V2 Layout) */}
      <div className="agency-checklist">
        <div className="agency-check-item">
          <div className="agency-check-icon">
            <Check size={11} strokeWidth={3} />
          </div>
          <span>Category: <strong>{job.serviceCategory}</strong> ({job.subCategory})</span>
        </div>

        <div className="agency-check-item">
          <div className="agency-check-icon">
            <Check size={11} strokeWidth={3} />
          </div>
          <span>Schedule: <strong>{formattedDate} • {formattedTime}</strong></span>
        </div>

        <div className="agency-check-item">
          <div className="agency-check-icon" style={{
            background: job.gatePassId ? 'var(--color-accent-teal-bg)' : 'var(--color-neutral-bg)',
            color: job.gatePassId ? 'var(--color-success-text)' : 'var(--color-text-muted)'
          }}>
            {job.gatePassId ? <Check size={11} strokeWidth={3} /> : <Shield size={11} />}
          </div>
          <span>
            Security Clearance: {job.gatePassId ? <strong>Gate Pass {job.gatePassId} Ready</strong> : 'No Pass Required'}
          </span>
        </div>

        {hasAfter && (
          <div className="agency-check-item">
            <div className="agency-check-icon" style={{ background: 'var(--color-accent-blue-bg)', color: 'var(--color-primary)' }}>
              <Camera size={11} />
            </div>
            <span>Evidence: <strong>Before & After Photos Verified</strong></span>
          </div>
        )}
      </div>

      {/* Card Action Link with Animated Arrow (Agency X Signature) */}
      <div className="agency-card-action">
        <div className="agency-text-link">
          <span>{job.status === 'ASSIGNED' ? 'Commence Work Order' : 'Review Service Details'}</span>
          <ArrowRight size={15} />
        </div>

        <button 
          type="button" 
          className="agency-action-pill"
          onClick={(e) => {
            e.stopPropagation();
            if (onNavigateAction) {
              onNavigateAction(job);
            } else if (job.status === 'ASSIGNED') {
              navigate(`/jobs/${job.id}/start-work`);
            } else {
              navigate(`/jobs/${job.id}`);
            }
          }}
          title="Open Job or Start"
        >
          <span>{job.status === 'ASSIGNED' ? 'Start' : 'Open'}</span>
          <ArrowRight size={13} />
        </button>
      </div>
    </div>
  );
}
