import React from 'react';
import { Check, Clock, User, Shield, AlertTriangle } from 'lucide-react';

export default function WorkTimeline({ events = [] }) {
  if (!events || events.length === 0) {
    return (
      <div style={{ color: 'var(--color-text-muted)', fontSize: 'var(--font-size-sm)', padding: 'var(--space-2)' }}>
        No timeline events logged yet.
      </div>
    );
  }

  // Ensure chronological display (earliest first or latest first)
  const sorted = [...events].sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));

  return (
    <div className="timeline">
      {sorted.map((event, index) => {
        const isLatest = index === sorted.length - 1;
        return (
          <div key={event.id || index} className="timeline-item">
            <div className={`timeline-dot ${isLatest ? 'completed' : ''}`}>
              {isLatest ? <Check size={11} /> : <Clock size={11} />}
            </div>
            <div>
              <div className="timeline-header">
                <span className="timeline-title">{event.title}</span>
                <span className="timeline-time">
                  {new Date(event.timestamp).toLocaleString([], {
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </span>
              </div>
              <p className="timeline-desc">{event.description}</p>
              {event.user && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.72rem', color: 'var(--color-primary)', marginTop: '2px' }}>
                  <User size={11} />
                  <span>By: {event.user}</span>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
