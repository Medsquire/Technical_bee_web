import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  User,
  Phone,
  Mail,
  Building,
  Wrench,
  MapPin,
  KeyRound,
  Save,
  X,
  LogOut,
  CheckCircle2,
  History,
  Bell,
  HelpCircle,
  DollarSign,
  ChevronRight,
  ShieldCheck
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import ConfirmationDialog from '../components/common/ConfirmationDialog';
import ThemeToggle from '../components/common/ThemeToggle';
import RequiredStar from '../components/common/RequiredStar';

export default function Profile() {
  const { user, updateProfile, logout } = useAuth();
  const navigate = useNavigate();

  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(user?.name || 'Ravi Kumar');
  const [phone, setPhone] = useState(user?.phone || '+1-555-0142');
  const [email, setEmail] = useState(user?.email || 'technician@zivion.com');

  const [saving, setSaving] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState('');
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  // Change Password Modal State
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pwError, setPwError] = useState('');

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFeedbackMsg('');

    try {
      await updateProfile({ name, phone, email });
      setFeedbackMsg('Profile information updated successfully.');
      setIsEditing(false);
    } catch (err) {
      alert('Failed to update profile: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordSubmit = (e) => {
    e.preventDefault();
    setPwError('');

    if (newPassword.length < 6) {
      setPwError('New password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwError('New password and confirmation do not match.');
      return;
    }

    setShowPasswordModal(false);
    setFeedbackMsg('Password updated successfully.');
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
  };

  const handleLogout = () => {
    setShowLogoutConfirm(false);
    logout();
    navigate('/login');
  };

  return (
    <div style={{ maxWidth: '820px', margin: '0 auto' }}>
      <div className="page-header">
        <div className="page-title-group">
          <h1>My Profile & Preferences</h1>
          <p>Official dispatch technician record registered with BEE / ZIVION Management.</p>
        </div>
        <div className="page-actions" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {/* Dark Mode toggle right beside profile actions */}
          <div title="Toggle Light / Dark Mode">
            <ThemeToggle showLabel={true} />
          </div>

          {!isEditing ? (
            <button
              type="button"
              className="btn-secondary btn-sm"
              onClick={() => setIsEditing(true)}
            >
              <span>Edit Info</span>
            </button>
          ) : (
            <button
              type="button"
              className="btn-outline btn-sm"
              onClick={() => setIsEditing(false)}
            >
              <X size={14} />
              <span>Cancel</span>
            </button>
          )}

          <button
            type="button"
            className="btn-danger btn-sm"
            onClick={() => setShowLogoutConfirm(true)}
          >
            <LogOut size={14} />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {feedbackMsg && (
        <div style={{
          background: 'var(--color-success-bg)',
          border: '1px solid var(--color-success-border)',
          borderRadius: 'var(--radius-sm)',
          padding: '10px 14px',
          marginBottom: 'var(--space-4)',
          color: 'var(--color-success-text)',
          fontSize: 'var(--font-size-xs)',
          display: 'flex',
          gap: '8px',
          alignItems: 'center'
        }}>
          <CheckCircle2 size={16} />
          <span>{feedbackMsg}</span>
        </div>
      )}

      {/* Main Profile Card (Matching Picture's Classic Profile View) */}
      <div className="card" style={{ marginBottom: 'var(--space-5)' }}>
        <div style={{ display: 'flex', gap: '20px', alignItems: 'center', marginBottom: 'var(--space-4)', flexWrap: 'wrap' }}>
          <div style={{
            width: '68px',
            height: '68px',
            borderRadius: 'var(--radius-full)',
            background: 'linear-gradient(135deg, var(--color-primary), #0284C7)',
            color: '#fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '1.5rem',
            fontWeight: 800,
            boxShadow: '0 4px 14px rgba(29, 78, 216, 0.3)'
          }}>
            {user?.name ? user.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() : 'RK'}
          </div>

          <div>
            <h2 style={{ fontSize: 'var(--font-size-lg)', fontWeight: 800, color: 'var(--color-text-primary)' }}>
              {user?.name || 'Ravi Kumar'}
            </h2>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginTop: '4px', flexWrap: 'wrap' }}>
              <span className="duty-toggle-pill on-duty" style={{ padding: '2px 10px', fontSize: '0.72rem' }}>
                <span className="duty-dot"></span> On Duty
              </span>
              <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)' }}>
                Emp ID: <strong>{user?.employeeNumber || 'EMP-101'}</strong>
              </span>
              <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-muted)' }}>•</span>
              <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)' }}>
                Maintenance Technician
              </span>
            </div>
          </div>
        </div>

        {/* Profile Information Form */}
        <form onSubmit={handleSaveProfile}>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="p-name">Full Name</label>
              <input
                id="p-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={!isEditing}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="p-phone">Registered Phone Number (Login)</label>
              <input
                id="p-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                disabled={!isEditing}
                required
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="p-email">Work Email</label>
              <input
                id="p-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={!isEditing}
                required
              />
            </div>

            <div className="form-group">
              <label>Agency Employer (Restricted)</label>
              <input
                type="text"
                value={user?.agencyName || 'Northstar Facilities Management'}
                disabled
                style={{ backgroundColor: 'var(--color-bg-alt)' }}
              />
            </div>
          </div>

          {isEditing && (
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', borderTop: '1px solid var(--color-border)', paddingTop: 'var(--space-3)' }}>
              <button type="button" className="btn-outline btn-sm" onClick={() => setIsEditing(false)}>
                Cancel
              </button>
              <button type="submit" className="btn-primary btn-sm" disabled={saving}>
                <Save size={14} />
                <span>{saving ? 'Saving...' : 'Save Changes'}</span>
              </button>
            </div>
          )}
        </form>
      </div>

      {/* Quick Navigation Cards List (from Picture Screen 3) */}
      <div className="card" style={{ marginBottom: 'var(--space-5)', padding: 'var(--space-3)' }}>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div
            onClick={() => navigate('/history')}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '12px 14px',
              borderRadius: 'var(--radius-sm)',
              cursor: 'pointer',
              borderBottom: '1px solid var(--color-border-subtle)',
              transition: 'background var(--transition-fast)'
            }}
            onMouseEnter={e => e.currentTarget.style.backgroundColor = 'var(--color-bg-surface)'}
            onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div className="category-icon-bubble blue" style={{ width: 36, height: 36 }}>
                <History size={18} />
              </div>
              <div>
                <span style={{ fontWeight: 600, fontSize: 'var(--font-size-sm)', color: 'var(--color-text-primary)' }}>
                  Work History
                </span>
                <p style={{ fontSize: '0.72rem', color: 'var(--color-text-secondary)', margin: 0 }}>
                  Review completed and verified service Works
                </p>
              </div>
            </div>
            <ChevronRight size={18} style={{ color: 'var(--color-text-muted)' }} />
          </div>

          <div
            onClick={() => navigate('/notifications')}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '12px 14px',
              borderRadius: 'var(--radius-sm)',
              cursor: 'pointer',
              borderBottom: '1px solid var(--color-border-subtle)',
              transition: 'background var(--transition-fast)'
            }}
            onMouseEnter={e => e.currentTarget.style.backgroundColor = 'var(--color-bg-surface)'}
            onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div className="category-icon-bubble cyan" style={{ width: 36, height: 36 }}>
                <Bell size={18} />
              </div>
              <div>
                <span style={{ fontWeight: 600, fontSize: 'var(--font-size-sm)', color: 'var(--color-text-primary)' }}>
                  Alerts & Dispatch Notices
                </span>
                <p style={{ fontSize: '0.72rem', color: 'var(--color-text-secondary)', margin: 0 }}>
                  Gate pass approvals and supervisor broadcasts
                </p>
              </div>
            </div>
            <ChevronRight size={18} style={{ color: 'var(--color-text-muted)' }} />
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '12px 14px',
              borderRadius: 'var(--radius-sm)',
              cursor: 'pointer',
              transition: 'background var(--transition-fast)'
            }}
            onMouseEnter={e => e.currentTarget.style.backgroundColor = 'var(--color-bg-surface)'}
            onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div className="category-icon-bubble emerald" style={{ width: 36, height: 36 }}>
                <DollarSign size={18} />
              </div>
              <div>
                <span style={{ fontWeight: 600, fontSize: 'var(--font-size-sm)', color: 'var(--color-text-primary)' }}>
                  Earnings & Performance
                </span>
                <p style={{ fontSize: '0.72rem', color: 'var(--color-text-secondary)', margin: 0 }}>
                  98% SLA compliance rating • 100% attendance
                </p>
              </div>
            </div>
            <span className="badge badge-status-completed">Active</span>
          </div>
        </div>
      </div>

      {/* Authorized Properties & Skills */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 'var(--space-4)', marginBottom: 'var(--space-5)' }}>
        <div className="card">
          <div className="card-header">
            <div className="card-title">
              <Wrench size={18} style={{ color: 'var(--color-primary)' }} />
              <span>Certified Technical Skills</span>
            </div>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
            {(user?.skills || ['Plumbing', 'Drainage', 'HVAC Diagnostics', 'Electrical Inspection']).map((skill, idx) => (
              <span key={idx} className="badge badge-priority-medium">
                {skill}
              </span>
            ))}
          </div>
          <span style={{ fontSize: '0.7rem', color: 'var(--color-text-muted)', display: 'block', marginTop: '10px' }}>
            Skill certifications are verified by agency operations.
          </span>
        </div>

        <div className="card">
          <div className="card-header">
            <div className="card-title">
              <MapPin size={18} style={{ color: 'var(--color-primary)' }} />
              <span>Assigned Service Properties</span>
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {(user?.assignedProperties || ['Greenview Residences', 'Skyline Heights', 'Oakwood Gardens', 'Lakeside Villas']).map((prop, idx) => (
              <div key={idx} style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-primary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span className="duty-dot" style={{ width: 6, height: 6 }}></span>
                <span>{prop}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Security & Password */}
      <div className="card">
        <div className="card-header">
          <div className="card-title">
            <KeyRound size={18} style={{ color: 'var(--color-primary)' }} />
            <span>Account Security</span>
          </div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
          <div>
            <div style={{ fontSize: 'var(--font-size-sm)', fontWeight: 600 }}>Password</div>
            <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)' }}>
              Keep your credentials secure. Never share technician passwords.
            </div>
          </div>
          <button
            type="button"
            className="btn-outline btn-sm"
            onClick={() => setShowPasswordModal(true)}
          >
            Change Password
          </button>
        </div>
      </div>

      {/* Change Password Modal */}
      {showPasswordModal && (
        <div className="modal-backdrop" onClick={() => setShowPasswordModal(false)}>
          <div className="modal-content" style={{ maxWidth: '420px' }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Update Password</h3>
              <button className="modal-close-btn" onClick={() => setShowPasswordModal(false)}>
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handlePasswordSubmit}>
              <div className="modal-body">
                {pwError && (
                  <div style={{
                    background: 'var(--color-error-bg)',
                    border: '1px solid var(--color-error-border)',
                    borderRadius: 'var(--radius-sm)',
                    padding: '8px',
                    color: 'var(--color-error-text)',
                    fontSize: 'var(--font-size-xs)',
                    marginBottom: '12px'
                  }}>
                    {pwError}
                  </div>
                )}
                <div className="form-group">
                  <label htmlFor="old-pw">Current Password <RequiredStar value={currentPassword} /></label>
                  <input
                    id="old-pw"
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="new-pw">New Password (Min 6 characters) <RequiredStar value={newPassword} /></label>
                  <input
                    id="new-pw"
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="conf-pw">Confirm New Password <RequiredStar value={confirmPassword} /></label>
                  <input
                    id="conf-pw"
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn-outline btn-sm" onClick={() => setShowPasswordModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary btn-sm">
                  Save New Password
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Logout Confirmation Dialog */}
      <ConfirmationDialog
        isOpen={showLogoutConfirm}
        onClose={() => setShowLogoutConfirm(false)}
        onConfirm={handleLogout}
        title="Sign Out of Technician Portal"
        message="Are you sure you want to log out? You will need to sign in with your registered phone number again."
        confirmLabel="Sign Out"
        isDanger={true}
      />
    </div>
  );
}
