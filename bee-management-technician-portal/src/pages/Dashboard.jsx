import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Briefcase, 
  Clock, 
  ArrowRightCircle, 
  CheckCircle2, 
  AlertTriangle, 
  ShieldAlert, 
  Bell, 
  Calendar, 
  ArrowUpRight 
} from 'lucide-react';
import { jobService } from '../services/jobService';
import { notificationService } from '../services/notificationService';
import JobCard from '../components/jobs/JobCard';
import StatusBadge from '../components/common/StatusBadge';
import PriorityBadge from '../components/common/PriorityBadge';
import GatePassBadge from '../components/common/GatePassBadge';
import LoadingState from '../components/common/LoadingState';

export default function Dashboard() {
  const [jobs, setJobs] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    async function loadDashboardData() {
      try {
        setLoading(true);
        const [allJobs, notifs] = await Promise.all([
          jobService.getAssignedJobs(),
          notificationService.getNotifications()
        ]);
        setJobs(allJobs);
        setNotifications(notifs.slice(0, 4));
      } catch (err) {
        console.error('Failed to load dashboard data:', err);
      } finally {
        setLoading(false);
      }
    }
    loadDashboardData();
  }, []);

  if (loading) {
    return <LoadingState message="Loading technician assignments and daily schedule..." />;
  }

  // Calculate live statistics
  const now = new Date();
  const assignedJobs = jobs.filter(j => j.status === 'ASSIGNED');
  const inProgressJobs = jobs.filter(j => j.status === 'IN_PROGRESS');
  const completedJobs = jobs.filter(j => j.status === 'COMPLETED' || j.status === 'VERIFIED');
  const overdueJobs = jobs.filter(j => new Date(j.deadline) < now && j.status !== 'VERIFIED');
  const awaitingVerification = jobs.filter(j => j.verification?.status === 'AWAITING_VERIFICATION');
  const urgentHighJobs = jobs.filter(j => (j.priority === 'URGENT' || j.priority === 'HIGH') && j.status !== 'VERIFIED');
  const gatePassAlertJobs = jobs.filter(j => j.gatePassId && (j.status === 'ASSIGNED' || j.status === 'IN_PROGRESS'));

  return (
    <div>
      <div className="page-header">
        <div className="page-title-group">
          <h1>Technician Work Overview</h1>
          <p>Real-time view of your assigned service orders, access passes, and work deadlines.</p>
        </div>
        <div className="page-actions">
          <button className="btn-primary btn-sm" onClick={() => navigate('/jobs')}>
            <Briefcase size={14} />
            <span>View All My Jobs ({jobs.length})</span>
          </button>
        </div>
      </div>

      {/* Summary Stat Cards */}
      <div className="stats-grid">
        <div className="stat-card" onClick={() => navigate('/jobs')} style={{ cursor: 'pointer' }}>
          <div className="stat-icon-wrapper blue">
            <Briefcase size={22} />
          </div>
          <div className="stat-content">
            <span className="stat-value">{jobs.length}</span>
            <span className="stat-label">Assigned Jobs</span>
          </div>
        </div>

        <div className="stat-card" onClick={() => navigate('/jobs?status=ASSIGNED')} style={{ cursor: 'pointer' }}>
          <div className="stat-icon-wrapper amber">
            <Clock size={22} />
          </div>
          <div className="stat-content">
            <span className="stat-value">{assignedJobs.length}</span>
            <span className="stat-label">Pending Start</span>
          </div>
        </div>

        <div className="stat-card" onClick={() => navigate('/jobs?status=IN_PROGRESS')} style={{ cursor: 'pointer' }}>
          <div className="stat-icon-wrapper indigo">
            <ArrowRightCircle size={22} />
          </div>
          <div className="stat-content">
            <span className="stat-value">{inProgressJobs.length}</span>
            <span className="stat-label">In Progress</span>
          </div>
        </div>

        <div className="stat-card" onClick={() => navigate('/jobs?status=COMPLETED')} style={{ cursor: 'pointer' }}>
          <div className="stat-icon-wrapper emerald">
            <CheckCircle2 size={22} />
          </div>
          <div className="stat-content">
            <span className="stat-value">{completedJobs.length}</span>
            <span className="stat-label">Completed / Verified</span>
          </div>
        </div>

        <div className="stat-card" style={{ borderColor: overdueJobs.length > 0 ? 'var(--color-error-border)' : 'var(--color-border)' }}>
          <div className="stat-icon-wrapper rose">
            <AlertTriangle size={22} />
          </div>
          <div className="stat-content">
            <span className="stat-value" style={{ color: overdueJobs.length > 0 ? 'var(--color-error)' : 'inherit' }}>
              {overdueJobs.length}
            </span>
            <span className="stat-label">Overdue / Critical SLA</span>
          </div>
        </div>
      </div>

      {/* Main Grid: Priority Jobs and Side Panels */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 2fr) minmax(0, 1.2fr)', gap: 'var(--space-5)' }}>
        
        {/* Left Column: Urgent & In-Progress Jobs */}
        <div>
          {/* Urgent / High Priority Assignments */}
          <div className="card" style={{ marginBottom: 'var(--space-4)' }}>
            <div className="card-header">
              <div className="card-title">
                <AlertTriangle size={18} style={{ color: 'var(--color-warning)' }} />
                <span>Urgent & High-Priority Assignments</span>
              </div>
              <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)', fontWeight: 500 }}>
                {urgentHighJobs.length} Active
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {urgentHighJobs.slice(0, 3).map(job => (
                <div 
                  key={job.id} 
                  onClick={() => navigate(`/jobs/${job.id}`)}
                  style={{
                    padding: '12px',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--color-border)',
                    background: 'var(--color-bg-card)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '6px',
                    cursor: 'pointer',
                    transition: 'border-color 0.15s ease'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.borderColor = 'var(--color-primary)'}
                  onMouseLeave={(e) => e.currentTarget.style.borderColor = 'var(--color-border)'}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                      <span style={{ fontFamily: 'monospace', fontWeight: 600, color: 'var(--color-primary)', fontSize: '0.8rem' }}>
                        {job.id}
                      </span>
                      <PriorityBadge priority={job.priority} />
                    </div>
                    <StatusBadge status={job.status} />
                  </div>

                  <div style={{ fontWeight: 600, fontSize: 'var(--font-size-sm)', color: 'var(--color-text-primary)' }}>
                    {job.complaintTitle}
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.75rem', color: 'var(--color-text-secondary)', flexWrap: 'wrap', gap: '6px' }}>
                    <span>{job.property.name} ({job.property.unit})</span>
                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                      <GatePassBadge gatePassId={job.gatePassId} />
                      <span style={{ color: 'var(--color-warning)', fontWeight: 500 }}>
                        Target: {new Date(job.deadline).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Today's Schedule & In-Progress */}
          <div className="card">
            <div className="card-header">
              <div className="card-title">
                <Calendar size={18} style={{ color: 'var(--color-primary)' }} />
                <span>Active Work Pipeline</span>
              </div>
              <button className="btn-outline btn-sm" onClick={() => navigate('/jobs')}>
                <span>All Jobs</span>
                <ArrowUpRight size={14} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {jobs.slice(0, 4).map(job => (
                <div 
                  key={job.id}
                  onClick={() => navigate(`/jobs/${job.id}`)}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '8px 12px',
                    borderRadius: 'var(--radius-sm)',
                    background: 'var(--color-bg-alt)',
                    cursor: 'pointer',
                    fontSize: 'var(--font-size-xs)'
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600, color: 'var(--color-text-primary)' }}>
                      {job.id} — {job.complaintTitle}
                    </div>
                    <div style={{ color: 'var(--color-text-secondary)', marginTop: '2px' }}>
                      {job.property.name} • {job.property.unit}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <GatePassBadge gatePassId={job.gatePassId} />
                    <StatusBadge status={job.status} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Gate Passes, Verification, Notifications */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          
          {/* Gate Pass Alerts */}
          <div className="card">
            <div className="card-header">
              <div className="card-title">
                <ShieldAlert size={18} style={{ color: 'var(--color-primary)' }} />
                <span>Property Gate Passes</span>
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {gatePassAlertJobs.map(job => (
                <div 
                  key={job.id}
                  onClick={() => navigate(`/jobs/${job.id}`)}
                  style={{
                    padding: '8px 10px',
                    borderRadius: 'var(--radius-sm)',
                    background: 'var(--color-bg-surface)',
                    border: '1px solid var(--color-border)',
                    cursor: 'pointer'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontWeight: 600, fontSize: '0.75rem', color: 'var(--color-primary)' }}>
                      {job.property.name}
                    </span>
                    <GatePassBadge gatePassId={job.gatePassId} />
                  </div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--color-text-secondary)', marginTop: '2px' }}>
                    Linked to {job.id} ({job.property.unit})
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Jobs Awaiting Verification */}
          {awaitingVerification.length > 0 && (
            <div className="card" style={{ borderLeft: '4px solid var(--color-info)' }}>
              <div className="card-header">
                <div className="card-title">
                  <CheckCircle2 size={18} style={{ color: 'var(--color-info)' }} />
                  <span>Awaiting Verification</span>
                </div>
                <span className="badge badge-status-assigned">{awaitingVerification.length}</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {awaitingVerification.map(job => (
                  <div 
                    key={job.id}
                    onClick={() => navigate(`/jobs/${job.id}/verification`)}
                    style={{
                      padding: '8px',
                      borderRadius: 'var(--radius-sm)',
                      background: 'var(--color-bg-alt)',
                      cursor: 'pointer',
                      fontSize: 'var(--font-size-xs)'
                    }}
                  >
                    <div style={{ fontWeight: 600 }}>{job.id}</div>
                    <div style={{ color: 'var(--color-text-secondary)' }}>{job.complaintTitle}</div>
                    <div style={{ color: 'var(--color-info-text)', fontSize: '0.7rem', marginTop: '2px' }}>
                      Click to check verification review status & comments →
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Recent Notifications */}
          <div className="card">
            <div className="card-header">
              <div className="card-title">
                <Bell size={18} style={{ color: 'var(--color-primary)' }} />
                <span>Recent Alerts</span>
              </div>
              <button 
                className="btn-outline btn-sm" 
                style={{ fontSize: '0.72rem', padding: '2px 6px' }}
                onClick={() => navigate('/notifications')}
              >
                View All
              </button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {notifications.map(n => (
                <div 
                  key={n.id}
                  onClick={() => n.jobId ? navigate(`/jobs/${n.jobId}`) : navigate('/notifications')}
                  style={{
                    padding: '8px',
                    borderRadius: 'var(--radius-sm)',
                    background: n.read ? 'transparent' : 'var(--color-bg-surface)',
                    borderBottom: '1px solid var(--color-border-subtle)',
                    cursor: 'pointer'
                  }}
                >
                  <div style={{ fontWeight: n.read ? 500 : 600, fontSize: 'var(--font-size-xs)', color: 'var(--color-text-primary)' }}>
                    {n.title}
                  </div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--color-text-secondary)', marginTop: '2px' }}>
                    {n.message}
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
