import React from 'react';
import Modal from './Modal';
import { AlertCircle } from 'lucide-react';

export default function ConfirmationDialog({
  isOpen,
  onClose,
  onConfirm,
  title = 'Confirm Action',
  message = 'Are you sure you want to proceed?',
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  isDanger = false,
  loading = false
}) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      maxWidth="440px"
      footer={
        <>
          <button 
            type="button" 
            className="btn-outline btn-sm" 
            onClick={onClose} 
            disabled={loading}
          >
            {cancelLabel}
          </button>
          <button 
            type="button" 
            className={isDanger ? 'btn-danger btn-sm' : 'btn-primary btn-sm'} 
            onClick={onConfirm} 
            disabled={loading}
          >
            {loading ? 'Processing...' : confirmLabel}
          </button>
        </>
      }
    >
      <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
        <div style={{ 
          color: isDanger ? 'var(--color-error)' : 'var(--color-primary)', 
          flexShrink: 0,
          marginTop: '2px' 
        }}>
          <AlertCircle size={22} />
        </div>
        <div style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)', lineHeight: 1.5 }}>
          {message}
        </div>
      </div>
    </Modal>
  );
}
