import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Mail,
  Phone,
  Lock,
  ShieldCheck,
  Eye,
  EyeOff,
  AlertCircle
} from 'lucide-react';

export default function Login() {
  const [authMode, setAuthMode] = useState('otp'); // 'otp' | 'password'
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [keepActive, setKeepActive] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { login, loginWithOtp } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (authMode === 'otp') {
      const cleanPhone = phone.replace(/\D/g, '').slice(-10);
      const cleanOtp = otp.trim();
      if (cleanPhone.length < 10) {
        setError('Please enter a valid 10-digit registered mobile number.');
        return;
      }
      if (!cleanOtp) {
        setError('Please enter the 6-digit OTP (default: 123456).');
        return;
      }

      setSubmitting(true);
      try {
        await loginWithOtp(cleanPhone, cleanOtp);
        navigate('/');
      } catch (err) {
        setError(err.message || 'OTP login failed. Please check your mobile number and OTP (123456).');
      } finally {
        setSubmitting(false);
      }
      return;
    }

    const cleanEmail = email.trim();
    if (!cleanEmail) {
      setError('Please enter your registered mobile number or email address.');
      return;
    }
    if (!password) {
      setError('Please enter your password.');
      return;
    }

    setSubmitting(true);
    try {
      await login(cleanEmail, password, keepActive);
      navigate('/');
    } catch (err) {
      setError(err.message || 'Login failed. Please verify your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="login-screen" style={{
      minHeight: '100vh',
      width: '100%',
      position: 'relative',
      backgroundImage: `url('/images/luxury_community_bg.jpg')`,
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      backgroundRepeat: 'no-repeat',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      overflow: 'hidden',
      fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
    }}>
      {/* Cinematic Gradient Overlay: Subtle on left, deep rich royal blue vignette on right */}
      <div className="login-screen-overlay" style={{
        position: 'absolute',
        inset: 0,
        background: 'linear-gradient(90deg, rgba(3, 10, 30, 0.45) 0%, rgba(6, 18, 55, 0.6) 35%, rgba(10, 32, 95, 0.88) 65%, #08216B 100%)',
        pointerEvents: 'none'
      }} />

      {/* Main Container */}
      <div className="login-layout" style={{
        position: 'relative',
        zIndex: 10,
        width: '100%',
        maxWidth: '1360px',
        margin: '0 auto',
        padding: '40px 48px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '40px',
        minHeight: '100vh',
        boxSizing: 'border-box'
      }}>

        {/* ========================================================= */}
        {/* LEFT COLUMN: BEE Agency Branding & Hero Headline          */}
        {/* ========================================================= */}
        <div className="login-hero" style={{
          flex: '1 1 500px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          gap: '32px',
          padding: '20px 0'
        }}>
          {/* Top Brand Logo */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            {/* Blue 'B' Logo Box */}
            <div style={{
              width: '46px',
              height: '46px',
              borderRadius: '12px',
              backgroundColor: '#2563EB',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 16px rgba(37, 99, 235, 0.45)',
              flexShrink: 0
            }}>
              <span style={{
                fontSize: '1.5rem',
                fontWeight: 900,
                color: '#FFFFFF',
                lineHeight: 1,
                fontFamily: 'sans-serif'
              }}>
                B
              </span>
            </div>

            {/* Brand Titles */}
            <div>
              <div style={{
                fontSize: '1.25rem',
                fontWeight: 800,
                color: '#FFFFFF',
                letterSpacing: '-0.01em',
                lineHeight: 1.2
              }}>
                BEE TECHNICIAN PORTAL
              </div>
              <div style={{
                fontSize: '0.68rem',
                fontWeight: 700,
                color: 'rgba(255, 255, 255, 0.75)',
                letterSpacing: '0.09em',
                textTransform: 'uppercase',
                marginTop: '3px'
              }}>
                BEE PROPERTY MANAGEMENT
              </div>
            </div>
          </div>

          {/* Big Hero Heading */}
       
        </div>

        {/* ========================================================= */}
        {/* RIGHT COLUMN: Floating White Sign-In Card                 */}
        {/* ========================================================= */}
        <div className="login-card-wrap" style={{
          flex: '0 1 430px',
          width: '100%',
          maxWidth: '430px'
        }}>
          <div className="login-card" style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '24px',
            boxShadow: '0 25px 60px rgba(0, 8, 35, 0.4), 0 0 1px rgba(0, 0, 0, 0.1)',
            padding: '42px 34px',
            boxSizing: 'border-box'
          }}>
            {/* Header: Sign in */}
            <h2 style={{
              fontSize: '1.75rem',
              fontWeight: 800,
              color: '#0F172A',
              margin: '0 0 6px 0',
              letterSpacing: '-0.02em'
            }}>
              Sign in
            </h2>
            <p style={{
              fontSize: '0.88rem',
              color: '#64748B',
              margin: '0 0 24px 0',
              fontWeight: 500
            }}>
            
            </p>

            {/* Error Message */}
            {error && (
              <div style={{
                backgroundColor: '#FEF2F2',
                border: '1px solid #FECACA',
                borderRadius: '10px',
                padding: '10px 14px',
                marginBottom: '18px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                color: '#DC2626',
                fontSize: '0.82rem'
              }}>
                <AlertCircle size={15} style={{ flexShrink: 0 }} />
                <span>{error}</span>
              </div>
            )}

            {/* Login Mode Toggle (OTP Default 123456 vs Password) */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '6px',
              backgroundColor: '#F1F5F9',
              padding: '4px',
              borderRadius: '12px',
              marginBottom: '18px'
            }}>
              <button
                type="button"
                onClick={() => { setAuthMode('otp'); setError(''); }}
                style={{
                  padding: '9px 12px',
                  borderRadius: '9px',
                  border: 'none',
                  fontSize: '0.82rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  backgroundColor: authMode === 'otp' ? '#FFFFFF' : 'transparent',
                  color: authMode === 'otp' ? '#2563EB' : '#64748B',
                  boxShadow: authMode === 'otp' ? '0 1px 4px rgba(15,23,42,0.08)' : 'none',
                  transition: 'all 0.15s ease'
                }}
              >
                OTP Login (123456)
              </button>
              <button
                type="button"
                onClick={() => { setAuthMode('password'); setError(''); }}
                style={{
                  padding: '9px 12px',
                  borderRadius: '9px',
                  border: 'none',
                  fontSize: '0.82rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  backgroundColor: authMode === 'password' ? '#FFFFFF' : 'transparent',
                  color: authMode === 'password' ? '#2563EB' : '#64748B',
                  boxShadow: authMode === 'password' ? '0 1px 4px rgba(15,23,42,0.08)' : 'none',
                  transition: 'all 0.15s ease'
                }}
              >
                Password
              </button>
            </div>

            {/* Login Form */}
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>

              {authMode === 'otp' ? (
                <>
                  {/* 1. Mobile Number Field */}
                  <div>
                    <label style={{
                      display: 'block',
                      fontSize: '0.8rem',
                      fontWeight: 700,
                      color: '#334155',
                      marginBottom: '6px'
                    }}>
                      Registered Mobile Number
                    </label>
                    <div style={{ position: 'relative' }}>
                      <input
                        type="tel"
                        value={phone}
                        autoComplete="tel"
                        onChange={(e) => {
                          setPhone(e.target.value.replace(/\D/g, '').slice(0, 10));
                          setError('');
                        }}
                        placeholder="Enter 10-digit mobile (e.g. 9848033001)"
                        style={{
                          width: '100%',
                          padding: '12px 14px 12px 42px',
                          borderRadius: '12px',
                          border: '1.5px solid #E2E8F0',
                          fontSize: '0.9rem',
                          fontWeight: 600,
                          outline: 'none',
                          backgroundColor: '#FFFFFF',
                          color: '#0F172A',
                          boxSizing: 'border-box',
                          transition: 'border-color 0.15s ease, box-shadow 0.15s ease'
                        }}
                        onFocus={(e) => {
                          e.target.style.borderColor = '#2563EB';
                          e.target.style.boxShadow = '0 0 0 3px rgba(37, 99, 235, 0.12)';
                        }}
                        onBlur={(e) => {
                          e.target.style.borderColor = '#E2E8F0';
                          e.target.style.boxShadow = 'none';
                        }}
                        required
                      />
                      <Phone
                        size={17}
                        style={{
                          position: 'absolute',
                          left: '14px',
                          top: '50%',
                          transform: 'translateY(-50%)',
                          color: '#94A3B8'
                        }}
                      />
                    </div>
                  </div>

                  {/* 2. 6-Digit OTP Field */}
                  <div>
                    <label style={{
                      display: 'block',
                      fontSize: '0.8rem',
                      fontWeight: 700,
                      color: '#334155',
                      marginBottom: '6px'
                    }}>
                      6-Digit OTP <span style={{ color: '#2563EB', fontWeight: 600 }}>(Default: 123456)</span>
                    </label>
                    <div style={{ position: 'relative' }}>
                      <input
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        value={otp}
                        onChange={(e) => {
                          setOtp(e.target.value.replace(/\D/g, '').slice(0, 6));
                          setError('');
                        }}
                        placeholder="Enter OTP (123456)"
                        style={{
                          width: '100%',
                          padding: '12px 14px 12px 42px',
                          borderRadius: '12px',
                          border: '1.5px solid #E2E8F0',
                          fontSize: '0.95rem',
                          fontWeight: 700,
                          letterSpacing: '0.2em',
                          outline: 'none',
                          backgroundColor: '#FFFFFF',
                          color: '#0F172A',
                          boxSizing: 'border-box',
                          transition: 'border-color 0.15s ease, box-shadow 0.15s ease'
                        }}
                        onFocus={(e) => {
                          e.target.style.borderColor = '#2563EB';
                          e.target.style.boxShadow = '0 0 0 3px rgba(37, 99, 235, 0.12)';
                        }}
                        onBlur={(e) => {
                          e.target.style.borderColor = '#E2E8F0';
                          e.target.style.boxShadow = 'none';
                        }}
                        required
                      />
                      <ShieldCheck
                        size={17}
                        style={{
                          position: 'absolute',
                          left: '14px',
                          top: '50%',
                          transform: 'translateY(-50%)',
                          color: '#2563EB'
                        }}
                      />
                    </div>
                  </div>
                </>
              ) : (
                <>
                  {/* 1. Email / Phone Field */}
                  <div>
                    <label style={{
                      display: 'block',
                      fontSize: '0.8rem',
                      fontWeight: 700,
                      color: '#334155',
                      marginBottom: '6px'
                    }}>
                      Phone Number or Email
                    </label>
                    <div style={{ position: 'relative' }}>
                      <input
                        type="text"
                        value={email}
                        autoComplete="username"
                        onChange={(e) => {
                          setEmail(e.target.value);
                          setError('');
                        }}
                        placeholder="Enter mobile number or email"
                        style={{
                          width: '100%',
                          padding: '12px 14px 12px 42px',
                          borderRadius: '12px',
                          border: '1.5px solid #E2E8F0',
                          fontSize: '0.9rem',
                          fontWeight: 600,
                          outline: 'none',
                          backgroundColor: '#FFFFFF',
                          color: '#0F172A',
                          boxSizing: 'border-box',
                          transition: 'border-color 0.15s ease, box-shadow 0.15s ease'
                        }}
                        onFocus={(e) => {
                          e.target.style.borderColor = '#2563EB';
                          e.target.style.boxShadow = '0 0 0 3px rgba(37, 99, 235, 0.12)';
                        }}
                        onBlur={(e) => {
                          e.target.style.borderColor = '#E2E8F0';
                          e.target.style.boxShadow = 'none';
                        }}
                        required
                      />
                      <Mail
                        size={17}
                        style={{
                          position: 'absolute',
                          left: '14px',
                          top: '50%',
                          transform: 'translateY(-50%)',
                          color: '#94A3B8'
                        }}
                      />
                    </div>
                  </div>

                  {/* 2. Password Field */}
                  <div>
                    <label style={{
                      display: 'block',
                      fontSize: '0.8rem',
                      fontWeight: 700,
                      color: '#334155',
                      marginBottom: '6px'
                    }}>
                      Password
                    </label>
                    <div style={{ position: 'relative' }}>
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        autoComplete="current-password"
                        onChange={(e) => {
                          setPassword(e.target.value);
                          setError('');
                        }}
                        placeholder="••••••••••"
                        style={{
                          width: '100%',
                          padding: '12px 42px 12px 42px',
                          borderRadius: '12px',
                          border: '1.5px solid #E2E8F0',
                          fontSize: '0.9rem',
                          fontWeight: 600,
                          outline: 'none',
                          backgroundColor: '#FFFFFF',
                          color: '#0F172A',
                          boxSizing: 'border-box',
                          transition: 'border-color 0.15s ease, box-shadow 0.15s ease'
                        }}
                        onFocus={(e) => {
                          e.target.style.borderColor = '#2563EB';
                          e.target.style.boxShadow = '0 0 0 3px rgba(37, 99, 235, 0.12)';
                        }}
                        onBlur={(e) => {
                          e.target.style.borderColor = '#E2E8F0';
                          e.target.style.boxShadow = 'none';
                        }}
                        required
                      />
                      <Lock
                        size={17}
                        style={{
                          position: 'absolute',
                          left: '14px',
                          top: '50%',
                          transform: 'translateY(-50%)',
                          color: '#94A3B8'
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(prev => !prev)}
                        title={showPassword ? 'Hide password' : 'Show password'}
                        style={{
                          position: 'absolute',
                          right: '12px',
                          top: '50%',
                          transform: 'translateY(-50%)',
                          background: 'none',
                          border: 'none',
                          color: '#94A3B8',
                          cursor: 'pointer',
                          padding: '4px',
                          display: 'flex',
                          alignItems: 'center'
                        }}
                      >
                        {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                      </button>
                    </div>
                  </div>
                </>
              )}

              {/* 3. Keep Session Active Checkbox */}
              {/* <div style={{ display: 'flex', alignItems: 'center', marginTop: '-2px' }}>
                <label style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '9px',
                  fontSize: '0.84rem',
                  color: '#334155',
                  fontWeight: 500,
                  cursor: 'pointer',
                  userSelect: 'none'
                }}>
                  <input
                    type="checkbox"
                    checked={keepActive}
                    onChange={(e) => setKeepActive(e.target.checked)}
                    style={{
                      width: '17px',
                      height: '17px',
                      borderRadius: '4px',
                      accentColor: '#2563EB',
                      cursor: 'pointer'
                    }}
                  />
                  <span>Keep session active</span>
                </label>
              </div> */}

              {/* 4. Sign in Button */}
              <button
                type="submit"
                disabled={submitting}
                style={{
                  marginTop: '4px',
                  padding: '13px 0',
                  backgroundColor: '#2563EB',
                  color: '#FFFFFF',
                  border: 'none',
                  borderRadius: '12px',
                  fontSize: '0.94rem',
                  fontWeight: 700,
                  cursor: submitting ? 'wait' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  boxShadow: '0 4px 14px rgba(37, 99, 235, 0.3)',
                  transition: 'all 0.15s ease'
                }}
                onMouseEnter={(e) => {
                  if (!submitting) {
                    e.currentTarget.style.backgroundColor = '#1D4ED8';
                    e.currentTarget.style.transform = 'translateY(-1px)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!submitting) {
                    e.currentTarget.style.backgroundColor = '#2563EB';
                    e.currentTarget.style.transform = 'none';
                  }
                }}
              >
                <span>{submitting ? 'Signing in...' : 'Sign in \u2192'}</span>
              </button>

              {/* 5. Bottom Links: Forgot password? & Sign in with OTP */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                paddingTop: '4px'
              }}>
                <button
                  type="button"
                  onClick={() => alert('Password reset link sent to registered email.')}
                  style={{
                    background: 'none',
                    border: 'none',
                    padding: 0,
                    color: '#2563EB',
                    fontSize: '0.82rem',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                  onMouseEnter={(e) => e.target.style.textDecoration = 'underline'}
                  onMouseLeave={(e) => e.target.style.textDecoration = 'none'}
                >
                  Forgot password?
                </button>

              </div>

            </form>

          </div>
        </div>

      </div>
    </div>
  );
}
