import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Briefcase, Bell, User } from 'lucide-react';
import { useNotifications } from '../../context/NotificationContext';

export default function MobileNavigation() {
  const { unreadCount } = useNotifications();

  return (
    <nav className="mobile-nav-bar" aria-label="Mobile Navigation">
      <div className="mobile-nav-items">
        <NavLink 
          to="/" 
          end 
          className={({ isActive }) => `mobile-nav-link ${isActive ? 'active' : ''}`}
        >
          <LayoutDashboard size={20} />
          <span>Dashboard</span>
        </NavLink>

        <NavLink 
          to="/jobs" 
          className={({ isActive }) => `mobile-nav-link ${isActive ? 'active' : ''}`}
        >
          <Briefcase size={20} />
          <span>My Jobs</span>
        </NavLink>

        <NavLink 
          to="/notifications" 
          className={({ isActive }) => `mobile-nav-link ${isActive ? 'active' : ''}`}
        >
          <Bell size={20} />
          <span>Alerts</span>
          {unreadCount > 0 && <span className="mobile-badge">{unreadCount}</span>}
        </NavLink>

        <NavLink 
          to="/profile" 
          className={({ isActive }) => `mobile-nav-link ${isActive ? 'active' : ''}`}
        >
          <User size={20} />
          <span>Profile</span>
        </NavLink>
      </div>
    </nav>
  );
}
