import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Bell, 
  CheckCheck, 
  Briefcase, 
  ShieldCheck, 
  ShieldAlert, 
  MessageSquare, 
  Clock, 
  AlertTriangle 
} from 'lucide-react';
import { notificationService } from '../services/notificationService';
import { useNotifications } from '../context/NotificationContext';
import LoadingState from '../components/common/LoadingState';
import EmptyState from '../components/common/EmptyState';

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [filterType, setFilterType] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const { refreshCount } = useNotifications();
  const navigate = useNavigate();

  const loadNotifications = async () => {
    try {
      setLoading(true);
      const list = await notificationService.getNotifications(filterType);
      setNotifications(list);
    } catch (err) {
      console.error('Failed to load notifications', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotifications();
  }, [filterType]);

  const handleMarkAsRead = async (id, e) => {
    e.stopPropagation();
    await notificationService.markAsRead(id);
    await refreshCount();
    await loadNotifications();
  };

  const handleMarkAllRead = async () => {
    await notificationService.markAllAsRead();
    await refreshCount();
    await loadNotifications();
  };

  const handleNotificationClick = async (notif) => {
    if (!notif.read) {
      await notificationService.markAsRead(notif.id);
      await refreshCount();
    }
    if (notif.jobId) {
      navigate(`/jobs/${notif.jobId}`);
    }
  };

  const getIcon = (type) => {
    switch (type) {
      case 'JOB_ASSIGNED':
        return <Briefcase size={18} style={{ color: 'var(--color-primary)' }} />;
      case 'GATE_PASS_ISSUED':
        return <ShieldCheck size={18} style={{ color: 'var(--color-primary)' }} />;
      case 'GATE_PASS_REVOKED':
        return <ShieldAlert size={18} style={{ color: 'var(--color-error)' }} />;
      case 'SUPERVISOR_REPLY':
        return <MessageSquare size={18} style={{ color: '#0284C7' }} />;
      case 'VERIFICATION_RESULT':
        return <CheckCheck size={18} style={{ color: 'var(--color-success)' }} />;
      case 'DEADLINE_ALERT':
        return <Clock size={18} style={{ color: 'var(--color-warning)' }} />;
      default:
        return <Bell size={18} style={{ color: 'var(--color-primary)' }} />;
    }
  };

  return (
    <div style={{ maxWidth: '850px', margin: '0 auto' }}>
      <div className="page-header">
        <div className="page-title-group">
          <h1>Notifications & Alerts</h1>
          <p>Real-time updates regarding new allocations, gate passes, and supervisor communications.</p>
        </div>
        <div className="page-actions">
          <button 
            type="button" 
            className="btn-outline btn-sm" 
            onClick={handleMarkAllRead}
          >
            <CheckCheck size={14} />
            <span>Mark All as Read</span>
          </button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: 'var(--space-4)', overflowX: 'auto', paddingBottom: '4px' }}>
        {[
          { label: 'All Alerts', value: 'ALL' },
          { label: 'Job Assignments', value: 'JOB_ASSIGNED' },
          { label: 'Gate Passes', value: 'GATE_PASS_ISSUED' },
          { label: 'Supervisor Messages', value: 'SUPERVISOR_REPLY' },
          { label: 'Verifications', value: 'VERIFICATION_RESULT' }
        ].map(tab => (
          <button
            key={tab.value}
            type="button"
            className={filterType === tab.value ? 'btn-primary btn-sm' : 'btn-outline btn-sm'}
            onClick={() => setFilterType(tab.value)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Notification List */}
      {loading ? (
        <LoadingState message="Fetching notifications..." />
      ) : notifications.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="No notifications in this category"
          message="You are caught up on all technician alerts and work allocations."
        />
      ) : (
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          {notifications.map((notif, index) => (
            <div
              key={notif.id}
              onClick={() => handleNotificationClick(notif)}
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '14px',
                padding: '14px 16px',
                borderBottom: index < notifications.length - 1 ? '1px solid var(--color-border-subtle)' : 'none',
                background: notif.read ? 'var(--color-bg-card)' : 'var(--color-bg-surface)',
                cursor: 'pointer',
                transition: 'background var(--transition-fast)'
              }}
              onMouseEnter={(e) => { e.currentTarget.style.background = notif.read ? 'var(--color-bg-alt)' : '#E0EDFE'; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = notif.read ? 'var(--color-bg-card)' : 'var(--color-bg-surface)'; }}
            >
              <div style={{ marginTop: '2px', flexShrink: 0 }}>
                {getIcon(notif.type)}
              </div>

              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                  <h4 style={{ 
                    fontSize: 'var(--font-size-sm)', 
                    fontWeight: notif.read ? 600 : 700, 
                    color: 'var(--color-text-primary)' 
                  }}>
                    {notif.title}
                  </h4>
                  <span style={{ fontSize: '0.7rem', color: 'var(--color-text-muted)', whiteSpace: 'nowrap', marginLeft: '8px' }}>
                    {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', month: 'short', day: 'numeric' })}
                  </span>
                </div>

                <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)', margin: '4px 0 6px', lineHeight: 1.4 }}>
                  {notif.message}
                </p>

                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  {notif.jobId && (
                    <span style={{ fontSize: '0.72rem', color: 'var(--color-primary)', fontWeight: 600 }}>
                      Open {notif.jobId} →
                    </span>
                  )}
                  {!notif.read && (
                    <button
                      type="button"
                      className="btn-outline btn-sm"
                      style={{ padding: '1px 6px', fontSize: '0.68rem', marginLeft: 'auto' }}
                      onClick={(e) => handleMarkAsRead(notif.id, e)}
                    >
                      Mark read
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
