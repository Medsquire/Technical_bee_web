import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Bell, Moon, Sun } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useNotifications } from '../../context/NotificationContext';

export default function Header({ onLogoutClick }) {
  const { user } = useAuth();
  const { theme, toggleTheme, isDark } = useTheme ? useTheme() : { isDark: false };
  const { unreadCount } = useNotifications ? useNotifications() : { unreadCount: 2 };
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
    if (location.pathname === '/jobs') return 'Jobs';
    if (location.pathname === '/history') return 'Job History';
    if (location.pathname === '/notifications') return 'Notifications';
    if (location.pathname === '/profile') return 'My Profile';
    if (location.pathname.startsWith('/jobs/')) return 'Job Details';
    return 'Dashboard';
  };

  return (
    <header style={{
      backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
      color: isDark ? '#F8FAFC' : '#0F172A',
      height: '62px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 32px',
      borderBottom: `1px solid ${isDark ? '#1E293B' : '#E2E8F0'}`,
      position: 'sticky',
      top: 0,
      zIndex: 40,
      boxSizing: 'border-box',
      transition: 'background-color 0.2s ease, border-color 0.2s ease'
    }}>
      {/* Left: Breadcrumbs */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
        <span 
          onClick={() => navigate('/')}
          style={{
            fontSize: '0.85rem',
            color: isDark ? '#94A3B8' : '#64748B',
            fontWeight: 500,
            cursor: 'pointer'
          }}
        >
          BEE Technician Portal
        </span>
        <span style={{
          fontSize: '0.85rem',
          color: isDark ? '#64748B' : '#94A3B8',
          margin: '0 2px'
        }}>
          /
        </span>
        <span style={{
          fontSize: '0.88rem',
          color: isDark ? '#F8FAFC' : '#0F172A',
          fontWeight: 800
        }}>
          {getBreadcrumbTitle()}
        </span>
      </div>

      {/* Right Controls: Notifications Bell, Dark Mode Toggle, User Profile Pill */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        
        {/* 1. Notification Bell Button with Red Unread Badge */}
        <button
          type="button"
          onClick={() => navigate('/notifications')}
          title={`Notifications (${unreadCount || 2} unread)`}
          aria-label="View notifications"
          style={{
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '38px',
            height: '38px',
            borderRadius: '10px',
            backgroundColor: isDark ? 'rgba(245, 158, 11, 0.15)' : '#FFFBEB',
            border: `1px solid ${isDark ? 'rgba(245, 158, 11, 0.3)' : '#FEF3C7'}`,
            color: '#D97706',
            cursor: 'pointer',
            transition: 'all 0.15s ease'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'scale(1.05)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'none';
          }}
        >
          <Bell size={17} color="#D97706" />
          {/* Red unread count badge */}
          <span style={{
            position: 'absolute',
            bottom: '-4px',
            fontSize: '0.65rem',
            fontWeight: 800,
            color: '#DC2626',
            lineHeight: 1
          }}>
            {unreadCount || 2}
          </span>
        </button>

        {/* 2. Dark Mode / Contrast Toggle Button */}
        {toggleTheme && (
          <button
            type="button"
            onClick={toggleTheme}
            title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '38px',
              height: '38px',
              borderRadius: '10px',
              backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
              border: `1px solid ${isDark ? '#334155' : '#E2E8F0'}`,
              color: isDark ? '#FBBF24' : '#0F172A',
              cursor: 'pointer',
              transition: 'all 0.15s ease'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = '#2563EB';
              e.currentTarget.style.transform = 'scale(1.05)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = isDark ? '#334155' : '#E2E8F0';
              e.currentTarget.style.transform = 'none';
            }}
          >
            {isDark ? (
              <Sun size={17} color="#FBBF24" />
            ) : (
              /* Half moon / contrast icon matching mockup */
              <div style={{
                width: '16px',
                height: '16px',
                borderRadius: '50%',
                border: '1.5px solid #0F172A',
                background: 'linear-gradient(90deg, #0F172A 50%, transparent 50%)',
                boxSizing: 'border-box'
              }} />
            )}
          </button>
        )}

        {/* 3. User Profile Pill Button */}
        <div
          onClick={() => navigate('/profile')}
          title="My Profile"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
            border: `1.5px solid ${isDark ? '#334155' : '#E2E8F0'}`,
            borderRadius: '24px',
            padding: '4px 14px 4px 5px',
            cursor: 'pointer',
            transition: 'all 0.15s ease'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = '#2563EB';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = isDark ? '#334155' : '#E2E8F0';
          }}
        >
          {/* Avatar Circle with initials */}
          <div style={{
            width: '26px',
            height: '26px',
            borderRadius: '50%',
            backgroundColor: '#2563EB',
            color: '#FFFFFF',
            fontSize: '0.72rem',
            fontWeight: 800,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0
          }}>
            {userInitials}
          </div>

          {/* User Name */}
          <span style={{
            fontSize: '0.84rem',
            fontWeight: 700,
            color: isDark ? '#F8FAFC' : '#0F172A'
          }}>
            {displayName}
          </span>
        </div>

      </div>
    </header>
  );
}
