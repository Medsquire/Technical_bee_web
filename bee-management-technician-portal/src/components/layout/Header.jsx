import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, Bell, Server, CheckCircle2, ChevronRight, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';

export default function Header({ onMenuToggle }) {
  const { user, backendOnline } = useAuth();
  const { unreadCount } = useNotifications();
  const location = useLocation();
  const navigate = useNavigate();

  // Helper to construct dynamic breadcrumbs
  const getBreadcrumbs = () => {
    const path = location.pathname;
    if (path === '/') return [{ label: 'Dashboard', path: '/' }];
    if (path === '/jobs') return [{ label: 'Dashboard', path: '/' }, { label: 'My Jobs', path: '/jobs' }];
    if (path.startsWith('/jobs/')) {
      const parts = path.split('/');
      const jobId = parts[2];
      const subAction = parts[3];

      const crumbs = [
        { label: 'Dashboard', path: '/' },
        { label: 'My Jobs', path: '/jobs' },
        { label: jobId, path: `/jobs/${jobId}` }
      ];

      if (subAction === 'start-work') crumbs.push({ label: 'Start Work & Inspection', path });
      if (subAction === 'work-updates') crumbs.push({ label: 'Work Updates', path });
      if (subAction === 'hold') crumbs.push({ label: 'Report Issue / Hold', path });
      if (subAction === 'message-supervisor') crumbs.push({ label: 'Message Supervisor', path });
      if (subAction === 'complete') crumbs.push({ label: 'Complete Job', path });
      if (subAction === 'verification') crumbs.push({ label: 'Verification Status', path });

      return crumbs;
    }
    if (path === '/notifications') return [{ label: 'Dashboard', path: '/' }, { label: 'Notifications', path: '/notifications' }];
    if (path === '/history') return [{ label: 'Dashboard', path: '/' }, { label: 'Job History', path: '/history' }];
    if (path === '/profile') return [{ label: 'Dashboard', path: '/' }, { label: 'My Profile', path: '/profile' }];

    return [{ label: 'Dashboard', path: '/' }];
  };

  const breadcrumbs = getBreadcrumbs();

  return (
    <header className="app-header">
      <div className="header-left">
        <button 
          className="header-action-btn menu-toggle-btn"
          onClick={onMenuToggle}
          aria-label="Toggle navigation menu"
        >
          <Menu size={18} />
        </button>

        <nav className="header-breadcrumbs" aria-label="Breadcrumb">
          {breadcrumbs.map((crumb, idx) => (
            <React.Fragment key={crumb.path + idx}>
              {idx > 0 && <ChevronRight size={12} />}
              {idx === breadcrumbs.length - 1 ? (
                <span className="current">{crumb.label}</span>
              ) : (
                <Link to={crumb.path}>{crumb.label}</Link>
              )}
            </React.Fragment>
          ))}
        </nav>
      </div>

      <div className="header-right">
        {/* Backend Synchronization Indicator */}
        <div 
          className={`backend-indicator-badge ${backendOnline ? 'connected' : 'mock'}`}
          title={backendOnline ? 'Connected to Zivion/Bee Backend' : 'Running with local development synchronization'}
        >
          {backendOnline ? (
            <>
              <CheckCircle2 size={12} />
              <span>Backend Synced</span>
            </>
          ) : (
            <>
              <Server size={12} />
              <span>Dev Sync Mode</span>
            </>
          )}
        </div>

        {/* Notifications Icon with unread badge */}
        <button 
          className="header-action-btn"
          onClick={() => navigate('/notifications')}
          aria-label="View notifications"
          title={`Notifications ${unreadCount > 0 ? `(${unreadCount} unread)` : ''}`}
          style={{ position: 'relative' }}
        >
          <Bell size={18} />
          {unreadCount > 0 && (
            <span 
              style={{
                position: 'absolute',
                top: '-4px',
                right: '-4px',
                backgroundColor: 'var(--color-error)',
                color: '#fff',
                fontSize: '0.65rem',
                fontWeight: 700,
                minWidth: '16px',
                height: '16px',
                borderRadius: '8px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '0 4px',
                boxShadow: '0 1px 2px rgba(0,0,0,0.2)'
              }}
            >
              {unreadCount}
            </span>
          )}
        </button>

        {/* Profile Icon / Menu */}
        <div 
          className="header-user-menu" 
          onClick={() => navigate('/profile')} 
          title="My Profile & Settings"
          role="button"
          tabIndex={0}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') navigate('/profile'); }}
          style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}
        >
          <div className="user-avatar" style={{ width: 30, height: 30, fontSize: '0.72rem' }}>
            {user?.name ? user.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() : 'TC'}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: 'var(--font-size-xs)', fontWeight: 'var(--font-weight-semibold)', color: 'var(--color-text-primary)', lineHeight: 1.2 }}>
              {user?.name?.split(' ')[0] || 'Technician'}
            </span>
            <span style={{ fontSize: '0.65rem', color: 'var(--color-text-secondary)', lineHeight: 1 }}>
              Profile
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
