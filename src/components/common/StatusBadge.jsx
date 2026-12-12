import React from 'react';
import { 
  CheckCircle2, 
  Clock, 
  PauseCircle, 
  AlertTriangle, 
  ArrowRightCircle, 
  ShieldCheck 
} from 'lucide-react';

export default function StatusBadge({ status }) {
  if (!status) return null;

  const normalized = status.toUpperCase();

  switch (normalized) {
    case 'ASSIGNED':
    case 'NEW':
    case 'SCHEDULED':
      return (
        <span className="badge badge-status-assigned">
          <Clock size={12} />
          <span>Pending</span>
        </span>
      );

    case 'IN_PROGRESS':
      return (
        <span className="badge badge-status-in-progress">
          <ArrowRightCircle size={12} />
          <span>In Progress</span>
        </span>
      );

    case 'ON_HOLD':
    case 'WAITING':
      return (
        <span className="badge badge-status-on-hold">
          <PauseCircle size={12} />
          <span>On Hold</span>
        </span>
      );

    case 'COMPLETED':
      return (
        <span className="badge badge-status-completed">
          <CheckCircle2 size={12} />
          <span>Completed</span>
        </span>
      );

    case 'VERIFIED':
      return (
        <span className="badge badge-status-verified">
          <ShieldCheck size={12} />
          <span>Verified</span>
        </span>
      );

    case 'CLOSED':
      return (
        <span className="badge badge-status-verified">
          <ShieldCheck size={12} />
          <span>Closed</span>
        </span>
      );

    case 'REWORK_REQUIRED':
    case 'REJECTED':
      return (
        <span className="badge badge-status-rejected">
          <AlertTriangle size={12} />
          <span>Rework Required</span>
        </span>
      );

    default:
      return (
        <span className="badge badge-status-assigned">
          <span>{status}</span>
        </span>
      );
  }
}
