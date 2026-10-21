import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { LayoutDashboard, Briefcase } from 'lucide-react';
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

  const displayName = user?.name || 'Raju Kumar';
  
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

  // Only Dashboard and Jobs as requested by the user
  const navItems = [
    {
      label: 'Dashboard',
      path: '/',
      icon: LayoutDashboard,
      isActive: location.pathname === '/'
    },
    {
      label: 'Jobs',
      path: '/jobs',
      icon: Briefcase,
      isActive: location.pathname === '/jobs' || location.pathname.startsWith('/jobs')
    }
  ];

  return (
    <aside style={{
      width: '240px',
      minWidth: '240px',
      backgroundColor: '#0A1938',
      color: '#FFFFFF',
      height: '100vh',
      position: 'sticky',
      top: 0,
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      borderRight: '1px solid rgba(255, 255, 255, 0.06)',
      boxSizing: 'border-box',
      overflowY: 'auto',
      zIndex: 50,
      fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
    }}>
      {/* Top Part: Branding & Navigation */}
      <div>
        {/* Brand Header */}
        <div 
          onClick={() => navigate('/')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            padding: '24px 20px 20px 20px',
            cursor: 'pointer'
          }}
        >
          {/* Blue 'B' Logo Box */}
          <div style={{
            width: '36px',
            height: '36px',
            borderRadius: '9px',
            backgroundColor: '#2563EB',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 2px 8px rgba(37, 99, 235, 0.4)',
            flexShrink: 0
          }}>
            <span style={{
              fontSize: '1.25rem',
              fontWeight: 900,
              color: '#FFFFFF',
              lineHeight: 1
            }}>
              B
            </span>
          </div>

          <div>
            <div style={{
              fontSize: '1.05rem',
              fontWeight: 800,
              color: '#FFFFFF',
              letterSpacing: '0.04em',
              lineHeight: 1.1
            }}>
              BEE
            </div>
            <div style={{
              fontSize: '0.66rem',
              fontWeight: 700,
              color: 'rgba(255, 255, 255, 0.55)',
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              marginTop: '3px'
            }}>
              TECHNICIAN PORTAL
            </div>
          </div>
        </div>

        {/* CORE Section Header */}
        <div style={{ marginTop: '12px' }}>
          <div style={{
            fontSize: '0.68rem',
            fontWeight: 800,
            letterSpacing: '0.08em',
            color: 'rgba(255, 255, 255, 0.45)',
            textTransform: 'uppercase',
            padding: '0 20px 10px 20px'
          }}>
            CORE
          </div>

          {/* Navigation Items (Dashboard & Jobs only) */}
          <nav style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            {navItems.map(item => {
              const IconComponent = item.icon;
              return (
                <div
                  key={item.label}
                  onClick={() => navigate(item.path)}
                  style={{
                    margin: '1px 12px',
                    padding: '10px 14px',
                    borderRadius: '8px',
                    fontSize: '0.88rem',
                    fontWeight: item.isActive ? 700 : 500,
                    color: item.isActive ? '#FFFFFF' : 'rgba(255, 255, 255, 0.72)',
                    backgroundColor: item.isActive ? '#172E60' : 'transparent',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                    userSelect: 'none',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px'
                  }}
                  onMouseEnter={(e) => {
                    if (!item.isActive) {
                      e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.08)';
                      e.currentTarget.style.color = '#FFFFFF';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!item.isActive) {
                      e.currentTarget.style.backgroundColor = 'transparent';
                      e.currentTarget.style.color = 'rgba(255, 255, 255, 0.72)';
                    }
                  }}
                >
                  <IconComponent 
                    size={18} 
                    color={item.isActive ? '#3B82F6' : 'rgba(255, 255, 255, 0.65)'} 
                  />
                  <span>{item.label}</span>
                </div>
              );
            })}
          </nav>
        </div>
      </div>

      {/* BOTTOM PART: Technician Profile & Red Log Out Button */}
      <div style={{
        padding: '16px 16px 20px 16px',
        borderTop: '1px solid rgba(255, 255, 255, 0.08)',
        backgroundColor: '#091632'
      }}>
        {/* User Profile Info */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          marginBottom: '12px'
        }}>
          {/* Circular Avatar */}
          <div style={{
            width: '36px',
            height: '36px',
            borderRadius: '50%',
            backgroundColor: '#2563EB',
            color: '#FFFFFF',
            fontWeight: 800,
            fontSize: '0.82rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            boxShadow: '0 2px 6px rgba(0, 0, 0, 0.2)'
          }}>
            {userInitials}
          </div>

          {/* Name & Role with On Duty Badge */}
          <div style={{ overflow: 'hidden' }}>
            <div style={{
              fontSize: '0.88rem',
              fontWeight: 700,
              color: '#FFFFFF',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis'
            }}>
              {displayName}
            </div>
            <div style={{
              fontSize: '0.72rem',
              color: '#10B981',
              fontWeight: 600,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              marginTop: '1px'
            }}>
              <span style={{
                width: '6px',
                height: '6px',
                borderRadius: '50%',
                backgroundColor: '#10B981',
                display: 'inline-block'
              }} />
              <span>{getRoleTitle()}</span>
            </div>
          </div>
        </div>

        {/* Prominent Red Log Out Button */}
        <button
          type="button"
          onClick={onLogoutClick}
          style={{
            width: '100%',
            backgroundColor: '#DC2626',
            color: '#FFFFFF',
            border: 'none',
            borderRadius: '9px',
            padding: '10px 0',
            fontSize: '0.88rem',
            fontWeight: 700,
            cursor: 'pointer',
            textAlign: 'center',
            boxShadow: '0 2px 8px rgba(220, 38, 38, 0.35)',
            transition: 'all 0.15s ease'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = '#B91C1C';
            e.currentTarget.style.transform = 'translateY(-1px)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = '#DC2626';
            e.currentTarget.style.transform = 'none';
          }}
        >
          Log out
        </button>
      </div>
    </aside>
  );
}
