import React from 'react';
import { AlertTriangle } from 'lucide-react';

export default function PriorityBadge({ priority }) {
  // Only Urgent is supported across the application (High, Medium, Low removed per requirements)
  if (!priority || priority.toUpperCase() !== 'URGENT') return null;

  return (
    <span style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: '3px',
      fontSize: '0.68rem',
      fontWeight: 700,
      padding: '2px 7px',
      borderRadius: '4px',
      backgroundColor: '#FEE2E2',
      color: '#DC2626',
      border: '1px solid #FECACA'
    }}>
      <AlertTriangle size={10} strokeWidth={1.5} />
      <span>Urgent</span>
    </span>
  );
}
