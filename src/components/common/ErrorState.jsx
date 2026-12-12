import React from 'react';
import { AlertOctagon, RotateCw } from 'lucide-react';

export default function ErrorState({ 
  title = 'Something went wrong', 
  message = 'Failed to load data from server. Please check your connection or contact support.',
  onRetry = null
}) {
  return (
    <div className="state-container" style={{ borderColor: 'var(--color-error-border)' }}>
      <AlertOctagon className="state-icon" style={{ color: 'var(--color-error)' }} />
      <h3 className="state-title">{title}</h3>
      <p className="state-desc" style={{ color: 'var(--color-error-text)' }}>{message}</p>
      {onRetry && (
        <button onClick={onRetry} className="btn-secondary btn-sm">
          <RotateCw size={14} />
          <span>Retry Request</span>
        </button>
      )}
    </div>
  );
}
