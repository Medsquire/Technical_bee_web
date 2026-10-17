import React from 'react';
import { AlertCircle, Flame, ArrowUp, ArrowDown } from 'lucide-react';

export default function PriorityBadge({ priority }) {
  if (!priority) return null;

  const normalized = priority.toUpperCase();

  switch (normalized) {
    case 'URGENT':
      return (
        <span className="badge badge-priority-urgent">
          <Flame size={12} />
          <span>Urgent</span>
        </span>
      );

    case 'HIGH':
      return (
        <span className="badge badge-priority-high">
          <AlertCircle size={12} />
          <span>High</span>
        </span>
      );

    case 'MEDIUM':
      return (
        <span className="badge badge-priority-medium">
          <ArrowUp size={12} />
          <span>Medium</span>
        </span>
      );

    case 'LOW':
      return (
        <span className="badge badge-priority-low">
          <ArrowDown size={12} />
          <span>Low</span>
        </span>
      );

    default:
      return (
        <span className="badge badge-priority-medium">
          <span>{priority}</span>
        </span>
      );
  }
}
