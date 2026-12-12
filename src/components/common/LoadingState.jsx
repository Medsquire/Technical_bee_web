import React from 'react';

export default function LoadingState({ message = 'Loading details...' }) {
  return (
    <div className="state-container">
      <div className="spinner"></div>
      <p className="state-desc" style={{ marginBottom: 0 }}>{message}</p>
    </div>
  );
}
