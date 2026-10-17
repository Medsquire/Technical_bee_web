import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Shield, Eye, EyeOff, Phone, Lock, AlertCircle, CheckCircle } from 'lucide-react';

export default function Login() {
  const [phone, setPhone] = useState('+1-555-0142');
  const [password, setPassword] = useState('password123');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showForgotModal, setShowForgotModal] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!phone.trim()) {
      setError('Please enter your registered technician phone number.');
      return;
    }

    if (!password) {
      setError('Please enter your password.');
      return;
    }

    setSubmitting(true);
    try {
      await login(phone, password, rememberMe);
      navigate('/');
    } catch (err) {
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: 'var(--color-bg-main)',
      padding: 'var(--space-4)'
    }}>
      <div style={{
        width: '100%',
        maxWidth: '420px',
        background: 'var(--color-bg-card)',
        border: '1px solid var(--color-border)',
        borderRadius: 'var(--radius-lg)',
        boxShadow: 'var(--shadow-md)',
        padding: 'var(--space-6)',
        position: 'relative',
        overflow: 'hidden'
      }}>
        {/* Accent top stripe */}
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '4px',
          background: 'linear-gradient(90deg, var(--color-primary), var(--color-secondary))'
        }} />

        {/* Branding */}
        <div style={{ textAlign: 'center', marginBottom: 'var(--space-5)' }}>
          <div style={{
            width: 48,
            height: 48,
            background: 'linear-gradient(135deg, var(--color-primary), var(--color-secondary))',
            color: '#fff',
            borderRadius: 'var(--radius-md)',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 'var(--space-3)',
            boxShadow: '0 4px 10px rgba(37, 99, 235, 0.3)'
          }}>
            <Shield size={28} />
          </div>
          <h1 style={{ fontSize: 'var(--font-size-xl)', fontWeight: 700, color: 'var(--color-text-primary)' }}>
            BEE Management
          </h1>
          <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-primary)', fontWeight: 600 }}>
            Technician Portal
          </p>
          <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)', marginTop: '4px' }}>
            Sign in to access assigned work orders, gate passes, and supervisor updates.
          </p>
        </div>

        {error && (
          <div style={{
            background: 'var(--color-error-bg)',
            border: '1px solid var(--color-error-border)',
            borderRadius: 'var(--radius-sm)',
            padding: '10px 12px',
            marginBottom: 'var(--space-4)',
            display: 'flex',
            gap: '8px',
            alignItems: 'center',
            color: 'var(--color-error-text)',
            fontSize: 'var(--font-size-xs)'
          }}>
            <AlertCircle size={16} style={{ flexShrink: 0 }} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="tech-phone">Registered Phone Number</label>
            <div style={{ position: 'relative' }}>
              <input
                id="tech-phone"
                type="tel"
                placeholder="e.g. +1-555-0142"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                style={{ paddingLeft: '34px' }}
                autoComplete="tel"
                required
              />
              <Phone 
                size={16} 
                style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }} 
              />
            </div>
            <span className="form-hint">Log in with your phone registered in the agency portal</span>
          </div>

          <div className="form-group">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <label htmlFor="tech-password">Password</label>
              <button
                type="button"
                onClick={() => setShowForgotModal(true)}
                style={{ background: 'none', border: 'none', color: 'var(--color-primary)', fontSize: '0.72rem', padding: 0 }}
              >
                Forgot Password?
              </button>
            </div>
            <div style={{ position: 'relative' }}>
              <input
                id="tech-password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter account password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{ paddingLeft: '34px', paddingRight: '36px' }}
                autoComplete="current-password"
                required
              />
              <Lock 
                size={16} 
                style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }} 
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: 'absolute',
                  right: '8px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  color: 'var(--color-text-muted)',
                  padding: '4px'
                }}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 'var(--space-4)' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: 'var(--font-size-xs)', cursor: 'pointer', margin: 0 }}>
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                style={{ width: 'auto' }}
              />
              <span>Remember me</span>
            </label>
          </div>

          <button
            type="submit"
            className="btn-primary"
            style={{ width: '100%', padding: '0.65rem' }}
            disabled={submitting}
          >
            {submitting ? 'Verifying Credentials...' : 'Sign In to Portal'}
          </button>
        </form>

        {/* Demo Technician Account Credentials Notice */}
        <div style={{
          marginTop: 'var(--space-5)',
          padding: '10px 12px',
          background: 'var(--color-bg-surface)',
          borderRadius: 'var(--radius-sm)',
          border: '1px solid var(--color-border)',
          fontSize: '0.72rem',
          color: 'var(--color-text-secondary)'
        }}>
          <div style={{ fontWeight: 600, color: 'var(--color-primary)', marginBottom: '2px' }}>
            Technician Test Credentials:
          </div>
          <div>Phone: <code>+1-555-0142</code></div>
          <div>Password: <code>password123</code></div>
        </div>
      </div>

      {/* Forgot Password Modal */}
      {showForgotModal && (
        <div className="modal-backdrop" onClick={() => setShowForgotModal(false)}>
          <div className="modal-content" style={{ maxWidth: '400px' }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Password Reset Assistance</h3>
            </div>
            <div className="modal-body">
              <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)', lineHeight: 1.5 }}>
                Technician passwords are secure credentials managed by your dispatch agency administrator.
              </p>
              <div style={{ marginTop: '12px', padding: '10px', background: 'var(--color-bg-surface)', borderRadius: 'var(--radius-sm)', fontSize: 'var(--font-size-xs)' }}>
                Please contact the <strong>BEE Agency Operations Helpdesk</strong> at <strong>helpdesk@zivion.com</strong> or your supervisor to receive a password reset PIN.
              </div>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn-primary btn-sm" onClick={() => setShowForgotModal(false)}>
                Understood
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
