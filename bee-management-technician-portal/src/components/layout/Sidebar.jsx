import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Briefcase, 
  History, 
  LogOut, 
  Shield, 
  X 
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function Sidebar({ isOpen, onClose, onLogoutClick }) {
  const { user } = useAuth();
  const navigate = useNavigate();

  return (
    <>
      {isOpen && (
        <div 
          className="app-sidebar-backdrop" 
          onClick={onClose} 
          aria-hidden="true" 
        />
      )}

      <aside className={`app-sidebar ${isOpen ? 'open' : ''}`}>
        <div className="sidebar-brand">
          <div className="brand-logo-icon">
            <Shield size={20} />
          </div>
          <div className="brand-text-container">
            <span className="brand-title">BEE Management</span>
            <span className="brand-subtitle">Technician Portal</span>
          </div>
          {isOpen && (
            <button 
              className="btn-outline btn-sm menu-toggle-btn" 
              style={{ marginLeft: 'auto', padding: '4px' }} 
              onClick={onClose}
              aria-label="Close menu"
            >
              <X size={16} />
            </button>
          )}
        </div>

        <nav className="sidebar-nav">
          <NavLink 
            to="/" 
            end 
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            onClick={onClose}
          >
            <LayoutDashboard size={18} />
            <span>Dashboard</span>
          </NavLink>

          <NavLink 
            to="/jobs" 
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            onClick={onClose}
          >
            <Briefcase size={18} />
            <span>My Jobs</span>
          </NavLink>

          <NavLink 
            to="/history" 
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            onClick={onClose}
          >
            <History size={18} />
            <span>Job History</span>
          </NavLink>

          <div style={{ marginTop: 'auto', paddingTop: 'var(--space-2)' }}>
            <button 
              type="button" 
              className="nav-item" 
              style={{ width: '100%', justifyContent: 'flex-start', color: 'var(--color-error)' }}
              onClick={onLogoutClick}
            >
              <LogOut size={18} />
              <span>Logout</span>
            </button>
          </div>
        </nav>

        <div className="sidebar-footer">
          <div 
            className="user-quick-profile"
            onClick={() => { onClose(); navigate('/profile'); }}
            style={{ cursor: 'pointer' }}
            title="Click to view full profile"
          >
            <div className="user-avatar">
              {user?.name ? user.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() : 'TC'}
            </div>
            <div className="user-info-text">
              <span className="user-name">{user?.name || 'Technician'}</span>
              <span className="user-role-badge">{user?.phone || 'Field Tech'} • Profile</span>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
