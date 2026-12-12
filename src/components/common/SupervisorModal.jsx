import React, { useState } from 'react';
import Modal from './Modal';
import { MessageSquare, Phone, Send, CheckCircle2, AlertCircle, ShieldAlert } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function SupervisorModal({ isOpen, onClose }) {
  const { user } = useAuth();
  const [reason, setReason] = useState('Tools or parts unavailable');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!message.trim()) return;
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setMessage('');
      onClose();
    }, 2000);
  };

  if (!isOpen) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Contact Operations Supervisor"
      maxWidth="500px"
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
        {/* Hotline Call Box */}
        <div style={{
          backgroundColor: '#EFF6FF',
          border: '1px solid #DBEAFE',
          borderRadius: '12px',
          padding: '14px 18px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}>
          <div>
            <div style={{ fontSize: '0.78rem', color: '#1E40AF', fontWeight: 700, textTransform: 'uppercase' }}>
              Supervisor Hotline
            </div>
            <div style={{ fontSize: '0.98rem', fontWeight: 800, color: '#1E3A8A', marginTop: '2px' }}>
              +91 98765 00112 (Duty Desk)
            </div>
          </div>
          <a
            href="tel:+919876500112"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '8px 14px',
              backgroundColor: '#2563EB',
              color: '#FFFFFF',
              borderRadius: '8px',
              fontSize: '0.82rem',
              fontWeight: 700,
              textDecoration: 'none'
            }}
          >
            <Phone size={14} />
            <span>Call Now</span>
          </a>
        </div>

        {submitted ? (
          <div style={{
            padding: '24px',
            textAlign: 'center',
            backgroundColor: '#F0FDF4',
            borderRadius: '12px',
            border: '1px solid #DCFCE7'
          }}>
            <CheckCircle2 size={32} color="#16A34A" style={{ margin: '0 auto 8px auto' }} />
            <div style={{ fontWeight: 800, color: '#166534', fontSize: '0.95rem' }}>Message Dispatched!</div>
            <div style={{ fontSize: '0.8rem', color: '#15803D', marginTop: '4px' }}>
              Your supervisor has been notified on the operations console.
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                Reason for Contact
              </label>
              <select
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                style={{
                  width: '100%',
                  padding: '9px 12px',
                  borderRadius: '8px',
                  border: '1.5px solid #CBD5E1',
                  fontSize: '0.86rem',
                  outline: 'none',
                  backgroundColor: '#FFFFFF',
                  color: '#0F172A'
                }}
              >
                <option value="Tools or parts unavailable">Tools or parts unavailable</option>
                <option value="Property access denied / Gate issue">Property access denied / Gate issue</option>
                <option value="Specialist or extra technician needed">Specialist or extra technician needed</option>
                <option value="Safety or electrical hazard">Safety or electrical hazard</option>
                <option value="Need schedule extension">Need schedule extension</option>
                <option value="Other urgent query">Other urgent query</option>
              </select>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                Message
              </label>
              <textarea
                rows={4}
                placeholder="Describe your issue or what support you need from the supervisor..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                required
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: '8px',
                  border: '1.5px solid #CBD5E1',
                  fontSize: '0.86rem',
                  outline: 'none',
                  boxSizing: 'border-box',
                  fontFamily: 'inherit'
                }}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '6px' }}>
              <button
                type="button"
                onClick={onClose}
                style={{
                  padding: '9px 16px',
                  borderRadius: '8px',
                  border: '1.5px solid #CBD5E1',
                  backgroundColor: '#FFFFFF',
                  color: '#475569',
                  fontWeight: 700,
                  fontSize: '0.84rem',
                  cursor: 'pointer'
                }}
              >
                Cancel
              </button>
              <button
                type="submit"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '9px 18px',
                  borderRadius: '8px',
                  border: 'none',
                  backgroundColor: '#2563EB',
                  color: '#FFFFFF',
                  fontWeight: 700,
                  fontSize: '0.84rem',
                  cursor: 'pointer'
                }}
              >
                <Send size={14} />
                <span>Send Message</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </Modal>
  );
}
