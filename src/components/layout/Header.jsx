import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function Header() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const userInitials = user?.name
    ? user.name
      .split(' ')
      .map(n => n[0])
      .join('')
      .slice(0, 2)
      .toUpperCase()
    : 'RK';

  const displayName = user?.name || 'Raju Kumar';

  const getBreadcrumbTitle = () => {
    if (location.pathname === '/Works') return 'Works';
    if (location.pathname === '/history') return 'History';
    if (location.pathname === '/notifications') return 'Notifications';
    if (location.pathname === '/profile') return 'Profile';
    if (location.pathname.startsWith('/Works/')) return 'Job Details';
    return 'Requests';
  };

  return (
    <header className="app-topbar" style={{
      background: 'rgba(37, 99, 235, 0.92)',
      backdropFilter: 'blur(12px)',
      WebkitBackdropFilter: 'blur(12px)',
      color: '#FFFFFF',
      height: '54px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 24px',
      borderBottom: '1px solid rgba(255, 255, 255, 0.18)',
      position: 'sticky',
      top: 0,
      zIndex: 40,
      boxSizing: 'border-box',
      boxShadow: '0 4px 16px rgba(37, 99, 235, 0.15)'
    }}>
      {/* Left: Breadcrumbs */}
      <div className="topbar-breadcrumbs" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
        <span
          className="topbar-brand-label"
          onClick={() => navigate('/')}
          style={{
            fontSize: '0.84rem',
            color: '#FFFFFF',
            fontWeight: 800,
            cursor: 'pointer',
            letterSpacing: '0.02em'
          }}
        >
          BEE Service
        </span>
        <span className="topbar-separator" style={{
          fontSize: '0.8rem',
          color: 'rgba(255, 255, 255, 0.6)',
          margin: '0 2px'
        }}>
          /
        </span>
        <span className="topbar-page-title" style={{
          fontSize: '0.84rem',
          color: 'rgba(255, 255, 255, 0.95)',
          fontWeight: 600
        }}>
          {getBreadcrumbTitle()}
        </span>
      </div>

      {/* Right Controls: User Profile */}
      <div className="topbar-actions" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>

        {/* User Profile Pill Button (Glass blur effect) */}
        <button
          type="button"
          className="topbar-profile"
          onClick={() => navigate('/profile')}
          aria-label={`My Profile: ${displayName}`}
          title="My Profile"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            backgroundColor: 'rgba(255, 255, 255, 0.15)',
            border: '1px solid rgba(255, 255, 255, 0.25)',
            borderRadius: '20px',
            padding: '3px 12px 3px 4px',
            cursor: 'pointer',
            transition: 'all 0.15s ease'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.25)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.15)';
          }}
        >
          {/* Avatar Circle with initials */}
          <div style={{
            width: '26px',
            height: '26px',
            borderRadius: '50%',
            backgroundColor: '#FFFFFF',
            color: '#2563EB',
            fontSize: '0.72rem',
            fontWeight: 800,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0
          }}>
            {userInitials}
          </div>

          <span className="topbar-user-name" style={{
            fontSize: '0.78rem',
            fontWeight: 700,
            color: '#FFFFFF'
          }}>
            {displayName}
          </span>
        </button>

      </div>
    </header>
  );
}
