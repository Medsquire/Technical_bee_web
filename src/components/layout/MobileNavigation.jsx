import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, User } from 'lucide-react';

export default function MobileNavigation() {
  return (
    <nav className="mobile-nav-bar" aria-label="Mobile Navigation">
      <div className="mobile-nav-items" style={{ display: 'flex', justifyContent: 'space-around' }}>
        <NavLink
          to="/"
          end
          className={({ isActive }) => `mobile-nav-link ${isActive ? 'active' : ''}`}
        >
          <LayoutDashboard size={18} strokeWidth={1.5} />
          <span>Requests</span>
        </NavLink>

        <NavLink
          to="/profile"
          className={({ isActive }) => `mobile-nav-link ${isActive ? 'active' : ''}`}
        >
          <User size={18} strokeWidth={1.5} />
          <span>Profile</span>
        </NavLink>
      </div>
    </nav>
  );
}
