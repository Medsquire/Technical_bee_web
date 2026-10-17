import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FileQuestion, ArrowLeft } from 'lucide-react';

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <div style={{
      minHeight: '60vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      textAlign: 'center',
      padding: 'var(--space-6)'
    }}>
      <FileQuestion size={48} style={{ color: 'var(--color-primary)', marginBottom: 'var(--space-3)' }} />
      <h1 style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 700, marginBottom: 'var(--space-2)' }}>
        404 — Page Not Found
      </h1>
      <p style={{ maxWidth: '440px', color: 'var(--color-text-secondary)', marginBottom: 'var(--space-5)' }}>
        The technician page or job record you are trying to view does not exist or may have been relocated.
      </p>
      <button className="btn-primary" onClick={() => navigate('/')}>
        <ArrowLeft size={16} />
        <span>Return to Dashboard</span>
      </button>
    </div>
  );
}
