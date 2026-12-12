import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { LayoutDashboard, Briefcase, LogOut } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function Sidebar({ onLogoutClick }) {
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

  const getRoleTitle = () => {
    switch (user?.role) {
      case 'WATER_WORKER':
        return 'Water Supply Specialist';
      case 'ELECTRICITY_WORKER':
        return 'Power Supply Technician';
      case 'PLUMBER':
        return 'Licensed Plumber';
      case 'ELECTRICIAN':
        return 'Certified Electrician';
      case 'ADMIN':
        return 'Field Supervisor / Lead';
      default:
        return user?.roleTitle || 'Maintenance Technician';
    }
  };

  const navItems = [
    {
      label: 'Requests',
      path: '/',
      icon: LayoutDashboard,
      isActive: location.pathname === '/'
    }
  ];

  return (
    <aside className="app-sidebar" style={{
      width: '68px',
      minWidth: '68px',
      backgroundColor: '#FFFFFF',
      color: '#0F172A',
      height: '100vh',
      position: 'sticky',
      top: 0,
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      borderRight: '1px solid #DBEAFE',
      boxSizing: 'border-box',
      overflowY: 'auto',
      zIndex: 50,
      fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
    }}>
      {/* Top Part: Branding & Navigation */}
      <div>
        {/* Brand Header */}
        <button
          type="button"
          onClick={() => navigate('/')}
          aria-label="BEE Technician Portal"
          title="BEE Technician Portal"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '100%',
            padding: '18px 0',
            cursor: 'pointer',
            border: 'none',
            background: 'transparent'
          }}
        >
          {/* Blue 'B' Logo Box */}
          <div style={{
            width: '38px',
            height: '38px',
            borderRadius: '10px',
            backgroundColor: '#2563EB',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 2px 8px rgba(37, 99, 235, 0.3)',
            flexShrink: 0
          }}>
            <span style={{
              fontSize: '1.2rem',
              fontWeight: 900,
              color: '#FFFFFF',
              lineHeight: 1
            }}>
              B
            </span>
          </div>
        </button>

        <nav aria-label="Main navigation" style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '6px',
          marginTop: '8px'
        }}>
          {navItems.map(item => {
            const IconComponent = item.icon;
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => navigate(item.path)}
                aria-label={item.label}
                aria-current={item.isActive ? 'page' : undefined}
                title={item.label}
                style={{
                  width: '44px',
                  height: '44px',
                  borderRadius: '10px',
                  border: item.isActive ? '1px solid #BFDBFE' : '1px solid transparent',
                  color: item.isActive ? '#2563EB' : '#64748B',
                  backgroundColor: item.isActive ? '#EFF6FF' : 'transparent',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
                onMouseEnter={(e) => {
                  if (!item.isActive) {
                    e.currentTarget.style.backgroundColor = '#F5F9FF';
                    e.currentTarget.style.color = '#2563EB';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!item.isActive) {
                    e.currentTarget.style.backgroundColor = 'transparent';
                    e.currentTarget.style.color = '#64748B';
                  }
                }}
              >
                <IconComponent
                  size={18}
                  strokeWidth={1.5}
                  color={item.isActive ? '#2563EB' : 'currentColor'}
                />
              </button>
            );
          })}
        </nav>
      </div>

      {/* BOTTOM PART: Technician Profile & Log Out */}
      <div style={{
        padding: '14px 10px',
        borderTop: '1px solid #DBEAFE',
        backgroundColor: '#F8FAFC',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '10px'
      }}>
        {/* User Initials Avatar */}
        <div style={{
          width: '34px',
          height: '34px',
          borderRadius: '50%',
          backgroundColor: '#2563EB',
          color: '#FFFFFF',
          fontWeight: 800,
          fontSize: '0.8rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
          cursor: 'default',
          boxShadow: '0 2px 6px rgba(37, 99, 235, 0.25)'
        }} title={`${user?.name || 'Technician'} — ${getRoleTitle()}`}>
          {userInitials}
        </div>

        {/* Log Out Button */}
        <button
          type="button"
          onClick={onLogoutClick}
          aria-label="Log out"
          title="Log out"
          style={{
            width: '38px',
            height: '38px',
            backgroundColor: '#FFFFFF',
            color: '#DC2626',
            border: '1px solid #FECACA',
            borderRadius: '10px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'all 0.15s ease'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = '#FEF2F2';
            e.currentTarget.style.borderColor = '#DC2626';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = '#FFFFFF';
            e.currentTarget.style.borderColor = '#FECACA';
          }}>
          <LogOut size={16} strokeWidth={1.5} />
        </button>
      </div>
    </aside>
  );
}
