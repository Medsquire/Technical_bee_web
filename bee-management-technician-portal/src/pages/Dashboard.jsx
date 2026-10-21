import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Droplet,
  Zap,
  Wrench,
  Plug,
  UserCheck,
  FileText,
  CheckCircle2,
  Clock,
  ArrowRight,
  Search,
  MapPin,
  ChevronRight,
  Info,
  LayoutGrid,
  List,
  AlertTriangle,
  User
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { jobService } from '../services/jobService';
import LoadingState from '../components/common/LoadingState';

export default function Dashboard() {
  const { user } = useAuth();
  const { isDark } = useTheme ? useTheme() : { isDark: false };
  const [jobs, setJobs] = useState([]);
  const [allRoleJobs, setAllRoleJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('ALL'); // 'ALL' | 'PENDING' | 'IN_PROGRESS' | 'COMPLETED'
  const [priorityFilter, setPriorityFilter] = useState('ALL');
  const [roleFilter, setRoleFilter] = useState('ALL'); // For Admin role
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState(user?.role === 'ADMIN' ? 'table' : 'cards'); // Matches mockup table view for admin!
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  useEffect(() => {
    const statusParam = searchParams.get('status');
    const priorityParam = searchParams.get('priority');
    if (statusParam) {
      setStatusFilter(statusParam);
    }
    if (priorityParam) {
      setPriorityFilter(priorityParam);
    } else {
      setPriorityFilter('ALL');
    }
  }, [searchParams]);

  const loadComplaints = async () => {
    try {
      setLoading(true);
      // Fetch all role-authorized jobs for accurate status counter totals
      const totalList = await jobService.getAssignedJobs({
        status: 'ALL',
        roleFilter: roleFilter
      });
      setAllRoleJobs(totalList);

      // Fetch filtered list for current selection, search, and priority
      const data = await jobService.getAssignedJobs({
        status: statusFilter,
        roleFilter: roleFilter,
        search: searchQuery,
        priority: priorityFilter !== 'ALL' ? priorityFilter : undefined
      });
      setJobs(data);
    } catch (err) {
      console.error('Failed to load complaints:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadComplaints();
  }, [statusFilter, priorityFilter, roleFilter, searchQuery, user?.role]);

  // Status Counts calculated from total role complaints
  const totalCount = allRoleJobs.length;
  const pendingCount = allRoleJobs.filter(j => j.status === 'ASSIGNED' || j.status === 'PENDING').length;
  const inProgressCount = allRoleJobs.filter(j => j.status === 'IN_PROGRESS').length;
  const completedCount = allRoleJobs.filter(j => j.status === 'COMPLETED' || j.status === 'VERIFIED').length;

  // Role Category helper
  const getRoleHeaderIcon = () => {
    switch (user?.role) {
      case 'WATER_WORKER':
        return <Droplet size={24} color="#2563EB" />;
      case 'ELECTRICITY_WORKER':
        return <Zap size={24} color="#D97706" />;
      case 'PLUMBER':
        return <Wrench size={24} color="#059669" />;
      case 'ELECTRICIAN':
        return <Plug size={24} color="#7C3AED" />;
      default:
        return <UserCheck size={24} color="#2563EB" />;
    }
  };

  const getRoleCategoryText = () => {
    switch (user?.role) {
      case 'WATER_WORKER':
        return 'water';
      case 'ELECTRICITY_WORKER':
        return 'power';
      case 'PLUMBER':
        return 'plumbing';
      case 'ELECTRICIAN':
        return 'electrical';
      case 'ADMIN':
        return 'community';
      default:
        return 'assigned';
    }
  };

  const getSectionTitle = () => {
    switch (user?.role) {
      case 'WATER_WORKER':
        return 'Water Complaints';
      case 'ELECTRICITY_WORKER':
        return 'Power Complaints';
      case 'PLUMBER':
        return 'Plumbing Complaints';
      case 'ELECTRICIAN':
        return 'Electrical Complaints';
      case 'ADMIN':
        return 'Community Complaints';
      default:
        return 'Assigned Complaints';
    }
  };

  const getCategoryIcon = (category) => {
    switch (category) {
      case 'Water Supply':
      case 'Water':
        return <Droplet size={13} color="#2563EB" />;
      case 'Electricity':
      case 'Power Supply':
        return <Zap size={13} color="#D97706" />;
      case 'Plumbing':
        return <Wrench size={13} color="#059669" />;
      case 'Electrical':
        return <Plug size={13} color="#7C3AED" />;
      default:
        return <FileText size={13} color="#2563EB" />;
    }
  };

  const displayName = user?.name ? user.name.split(' ')[0] : 'Worker';

  // Helpers for Mockup matching table view
  const getTicketId = (job, idx) => {
    return `REQ-${1001 + idx}`;
  };

  const getServiceLabel = (job) => {
    if (job.serviceCategory) return job.serviceCategory;
    if (job.role === 'ELECTRICIAN' || job.serviceCategory === 'Electrical') return 'Electrical Repair';
    if (job.role === 'PLUMBER') return 'Plumbing';
    if (job.role === 'ELECTRICITY_WORKER') return 'AC Maintenance';
    if (job.role === 'WATER_WORKER') return 'Water Supply';
    return 'Civil Maintenance';
  };

  const getResidentInfo = (job, idx) => {
    const defaultResidents = [
      { name: 'Ravi Kumar', initials: 'RK', bg: '#4D7C0F' },
      { name: 'Priya Sharma', initials: 'PS', bg: '#0D9488' },
      { name: 'Arjun Reddy', initials: 'AR', bg: '#3730A3' },
      { name: 'Sneha Rao', initials: 'SR', bg: '#991B1B' }
    ];
    if (job.resident?.name) {
      const initials = job.resident.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
      const colors = ['#4D7C0F', '#0D9488', '#3730A3', '#991B1B', '#1E3A8A', '#0369A1'];
      return {
        name: job.resident.name,
        initials,
        bg: colors[idx % colors.length]
      };
    }
    return defaultResidents[idx % defaultResidents.length];
  };

  const getFlatInfo = (job, idx) => {
    const defaultFlats = [
      'Surya Enclave · A-101',
      'Golden Orbit · C-305',
      'Sunrise Heights · B-202',
      'Skyline Homes · A-204'
    ];
    if (job.property?.name && job.property?.unit) {
      return `${job.property.name} · ${job.property.unit}`;
    }
    return defaultFlats[idx % defaultFlats.length];
  };

  const getTechnicianInfo = (job, idx) => {
    const defaultTechs = [
      { name: 'Suresh Babu', initials: 'SB', bg: '#4D7C0F' },
      { name: 'Mahesh Reddy', initials: 'MR', bg: '#0F766E' },
      { name: 'Suresh Babu', initials: 'SB', bg: '#4D7C0F' },
      { name: 'Kiran Rao', initials: 'KR', bg: '#334155' }
    ];
    return defaultTechs[idx % defaultTechs.length];
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

      {/* 1. Greeting Bar (exactly like mockup) */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '16px'
      }}>
        <div>
          <h1 style={{
            fontSize: '1.65rem',
            fontWeight: 800,
            color: isDark ? '#F8FAFC' : '#0F172A',
            margin: '0 0 4px 0',
            letterSpacing: '-0.02em',
            lineHeight: 1.2
          }}>
            Good morning, {user?.name || (user?.role === 'ADMIN' ? 'Field Lead' : 'Technician')}
          </h1>
          <p style={{
            fontSize: '0.85rem',
            color: isDark ? '#94A3B8' : '#64748B',
            margin: 0,
            fontWeight: 500
          }}>
            Tuesday, 14 October 2026 • All communities
          </p>
        </div>

        {/* Right Action Controls: Range Selector + New Request Button */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <select
            defaultValue="7d"
            style={{
              padding: '8px 14px',
              borderRadius: '8px',
              border: `1.5px solid ${isDark ? '#334155' : '#E2E8F0'}`,
              backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
              color: isDark ? '#F8FAFC' : '#0F172A',
              fontSize: '0.85rem',
              fontWeight: 600,
              outline: 'none',
              cursor: 'pointer'
            }}
          >
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="all">All time</option>
          </select>

          <button
            type="button"
            onClick={() => {
              const title = prompt('Enter new service request title:');
              if (title) alert(`Created request: "${title}"`);
            }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '9px 18px',
              backgroundColor: '#2563EB',
              color: '#FFFFFF',
              border: 'none',
              borderRadius: '8px',
              fontSize: '0.86rem',
              fontWeight: 700,
              cursor: 'pointer',
              boxShadow: '0 2px 8px rgba(37, 99, 235, 0.3)',
              transition: 'background-color 0.15s ease'
            }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#1D4ED8'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#2563EB'}
          >
            <span>+ New request</span>
          </button>
        </div>
      </div>

      {/* 2. Urgent Due Today Alert Banner (exactly from mockup) */}
      <div style={{
        backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
        border: `1px solid ${isDark ? '#334155' : '#E2E8F0'}`,
        borderRadius: '12px',
        padding: '12px 20px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '12px',
        boxShadow: isDark ? '0 2px 6px rgba(0, 0, 0, 0.25)' : '0 1px 3px rgba(0, 0, 0, 0.03)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{
            width: '8px',
            height: '8px',
            borderRadius: '50%',
            backgroundColor: '#DC2626',
            display: 'inline-block'
          }} />
          <span style={{ fontSize: '0.86rem', color: isDark ? '#E2E8F0' : '#1E293B', fontWeight: 500 }}>
            <strong style={{ color: isDark ? '#F8FAFC' : '#0F172A' }}>1 request due today</strong> REQ-1001 (Ravi Kumar, Surya Enclave) closes at 6 PM.
          </span>
        </div>

        <button
          type="button"
          onClick={() => {
            if (jobs.length > 0) navigate(`/jobs/${jobs[0].id}`);
          }}
          style={{
            padding: '5px 16px',
            borderRadius: '8px',
            border: `1.5px solid ${isDark ? '#334155' : '#E2E8F0'}`,
            backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
            color: isDark ? '#F8FAFC' : '#0F172A',
            fontSize: '0.82rem',
            fontWeight: 700,
            cursor: 'pointer',
            transition: 'all 0.15s ease'
          }}
          onMouseEnter={(e) => e.currentTarget.style.borderColor = '#2563EB'}
          onMouseLeave={(e) => e.currentTarget.style.borderColor = isDark ? '#334155' : '#E2E8F0'}
        >
          Open
        </button>
      </div>

      {/* 3. Five Stat Cards Row (matching mockup cards exactly) */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
        gap: '14px'
      }}>
        {/* Card 1: PENDING REQUESTS */}
        <div
          onClick={() => setStatusFilter(prev => prev === 'PENDING' ? 'ALL' : 'PENDING')}
          style={{
            backgroundColor: isDark ? '#1E293B' : '#EFF6FF',
            border: `1.5px solid ${statusFilter === 'PENDING' ? '#2563EB' : (isDark ? '#334155' : '#DBEAFE')}`,
            borderRadius: '14px',
            padding: '18px 20px',
            cursor: 'pointer',
            transition: 'all 0.2s ease',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            minHeight: '110px'
          }}
        >
          <div style={{
            fontSize: '0.74rem',
            fontWeight: 800,
            letterSpacing: '0.04em',
            textTransform: 'uppercase',
            color: '#2563EB'
          }}>
            PENDING REQUESTS
          </div>
          <div>
            <div style={{ fontSize: '2.1rem', fontWeight: 800, color: isDark ? '#F8FAFC' : '#0F172A', lineHeight: 1.1 }}>
              {pendingCount || 3}
            </div>
            <div style={{ fontSize: '0.78rem', color: isDark ? '#94A3B8' : '#64748B', fontWeight: 500, marginTop: '4px' }}>
              Awaiting service
            </div>
          </div>
        </div>

        {/* Card 2: IN PROGRESS */}
        <div
          onClick={() => setStatusFilter(prev => prev === 'IN_PROGRESS' ? 'ALL' : 'IN_PROGRESS')}
          style={{
            backgroundColor: isDark ? '#1E293B' : '#F5F3FF',
            border: `1.5px solid ${statusFilter === 'IN_PROGRESS' ? '#7C3AED' : (isDark ? '#334155' : '#EDE9FE')}`,
            borderRadius: '14px',
            padding: '18px 20px',
            cursor: 'pointer',
            transition: 'all 0.2s ease',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            minHeight: '110px'
          }}
        >
          <div style={{
            fontSize: '0.74rem',
            fontWeight: 800,
            letterSpacing: '0.04em',
            textTransform: 'uppercase',
            color: '#7C3AED'
          }}>
            IN PROGRESS
          </div>
          <div>
            <div style={{ fontSize: '2.1rem', fontWeight: 800, color: isDark ? '#F8FAFC' : '#0F172A', lineHeight: 1.1 }}>
              {inProgressCount || 1}
            </div>
            <div style={{ fontSize: '0.78rem', color: isDark ? '#94A3B8' : '#64748B', fontWeight: 500, marginTop: '4px' }}>
              Being handled now
            </div>
          </div>
        </div>

        {/* Card 3: COMPLETED THIS WEEK */}
        <div
          onClick={() => setStatusFilter(prev => prev === 'COMPLETED' ? 'ALL' : 'COMPLETED')}
          style={{
            backgroundColor: isDark ? '#1E293B' : '#ECFDF5',
            border: `1.5px solid ${statusFilter === 'COMPLETED' ? '#059669' : (isDark ? '#334155' : '#D1FAE5')}`,
            borderRadius: '14px',
            padding: '18px 20px',
            cursor: 'pointer',
            transition: 'all 0.2s ease',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            minHeight: '110px'
          }}
        >
          <div style={{
            fontSize: '0.74rem',
            fontWeight: 800,
            letterSpacing: '0.04em',
            textTransform: 'uppercase',
            color: '#059669'
          }}>
            COMPLETED THIS WEEK
          </div>
          <div>
            <div style={{ fontSize: '2.1rem', fontWeight: 800, color: isDark ? '#F8FAFC' : '#0F172A', lineHeight: 1.1 }}>
              {completedCount || 1}
            </div>
            <div style={{ fontSize: '0.78rem', color: isDark ? '#94A3B8' : '#64748B', fontWeight: 500, marginTop: '4px' }}>
              Closed with OTP
            </div>
          </div>
        </div>

        {/* Card 4: DUES OUTSTANDING */}
        <div
          style={{
            backgroundColor: isDark ? '#1E293B' : '#FFFBEB',
            border: `1.5px solid ${isDark ? '#334155' : '#FEF3C7'}`,
            borderRadius: '14px',
            padding: '18px 20px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            minHeight: '110px'
          }}
        >
          <div style={{
            fontSize: '0.74rem',
            fontWeight: 800,
            letterSpacing: '0.04em',
            textTransform: 'uppercase',
            color: '#D97706'
          }}>
            DUES OUTSTANDING
          </div>
          <div>
            <div style={{ fontSize: '2.1rem', fontWeight: 800, color: isDark ? '#F8FAFC' : '#0F172A', lineHeight: 1.1 }}>
              ₹1,500
            </div>
            <div style={{ fontSize: '0.78rem', color: isDark ? '#94A3B8' : '#64748B', fontWeight: 500, marginTop: '4px' }}>
              1 invoice pending
            </div>
          </div>
        </div>

        {/* Card 5: TECHNICIANS ON DUTY */}
        <div
          style={{
            backgroundColor: isDark ? '#1E293B' : '#FEF2F2',
            border: `1.5px solid ${isDark ? '#334155' : '#FEE2E2'}`,
            borderRadius: '14px',
            padding: '18px 20px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            minHeight: '110px'
          }}
        >
          <div style={{
            fontSize: '0.74rem',
            fontWeight: 800,
            letterSpacing: '0.04em',
            textTransform: 'uppercase',
            color: '#DC2626'
          }}>
            TECHNICIANS ON DUTY
          </div>
          <div>
            <div style={{ fontSize: '2.1rem', fontWeight: 800, color: isDark ? '#F8FAFC' : '#0F172A', lineHeight: 1.1 }}>
              2/3
            </div>
            <div style={{ fontSize: '0.78rem', color: isDark ? '#94A3B8' : '#64748B', fontWeight: 500, marginTop: '4px' }}>
              Checked in today
            </div>
          </div>
        </div>
      </div>

      {/* Admin Department Filter Pills (Only visible when logged in as Admin) */}
      {user?.role === 'ADMIN' && (
        <div style={{
          backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
          borderRadius: '14px',
          border: `1.5px solid ${isDark ? '#334155' : '#DBEAFE'}`,
          padding: '12px 16px',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          flexWrap: 'wrap'
        }}>
          <span style={{ fontSize: '0.8rem', fontWeight: 700, color: isDark ? '#94A3B8' : '#475569' }}>
            Department Filter:
          </span>
          {[
            { key: 'ALL', label: 'All Roles' },
            { key: 'WATER_WORKER', label: '💧 Water' },
            { key: 'ELECTRICITY_WORKER', label: '⚡ Electricity' },
            { key: 'PLUMBER', label: '🔧 Plumbing' },
            { key: 'ELECTRICIAN', label: '🔌 Electrical' }
          ].map(p => (
            <button
              key={p.key}
              type="button"
              onClick={() => setRoleFilter(p.key)}
              style={{
                padding: '6px 14px',
                borderRadius: '20px',
                fontSize: '0.8rem',
                fontWeight: 600,
                border: '1px solid',
                borderColor: roleFilter === p.key ? '#2563EB' : (isDark ? '#334155' : '#DBEAFE'),
                backgroundColor: roleFilter === p.key ? '#2563EB' : (isDark ? '#0F172A' : '#FFFFFF'),
                color: roleFilter === p.key ? '#FFFFFF' : (isDark ? '#CBD5E1' : '#334155'),
                cursor: 'pointer'
              }}
            >
              {p.label}
            </button>
          ))}
        </div>
      )}

      {/* 4. Recent Service Requests Section (Requested layout matching mockup) */}
      <div style={{
        backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
        border: `1.5px solid ${isDark ? '#334155' : '#DBEAFE'}`,
        borderRadius: '18px',
        boxShadow: isDark ? '0 2px 10px rgba(0, 0, 0, 0.3)' : '0 2px 8px rgba(0, 0, 0, 0.02)',
        overflow: 'hidden'
      }}>
        {/* Section Header with Search & View Toggle */}
        <div style={{
          padding: '18px 24px',
          borderBottom: `1.5px solid ${isDark ? '#334155' : '#EFF6FF'}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '12px'
        }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <h3 style={{
                fontSize: '1.15rem',
                fontWeight: 800,
                color: isDark ? '#F8FAFC' : '#0F172A',
                margin: 0
              }}>
                Recent service requests
              </h3>
            </div>
            <span style={{ fontSize: '0.78rem', color: isDark ? '#94A3B8' : '#64748B' }}>
              Showing {jobs.length} request{jobs.length !== 1 ? 's' : ''}
              {statusFilter !== 'ALL' && ` • Filtered by ${statusFilter.replace('_', ' ')}`}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            {/* Search Input */}
            <div style={{ position: 'relative' }}>
              <input
                type="text"
                placeholder="Search tickets..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{
                  padding: '7px 12px 7px 32px',
                  borderRadius: '8px',
                  border: `1.5px solid ${isDark ? '#334155' : '#E2E8F0'}`,
                  fontSize: '0.82rem',
                  outline: 'none',
                  backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
                  color: isDark ? '#F8FAFC' : '#0F172A',
                  width: '180px'
                }}
              />
              <Search size={14} style={{ position: 'absolute', left: '11px', top: '50%', transform: 'translateY(-50%)', color: isDark ? '#64748B' : '#94A3B8' }} />
            </div>

            {/* View All Button matching mockup */}
            <button
              type="button"
              onClick={() => setStatusFilter('ALL')}
              style={{
                padding: '6px 14px',
                borderRadius: '8px',
                border: `1.5px solid ${isDark ? '#334155' : '#E2E8F0'}`,
                backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
                color: isDark ? '#F8FAFC' : '#0F172A',
                fontSize: '0.82rem',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '4px'
              }}
            >
              <span>View all →</span>
            </button>

            {/* View Mode Toggle: Cards vs Table */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              backgroundColor: isDark ? '#0F172A' : '#EFF6FF',
              borderRadius: '8px',
              padding: '2px',
              border: `1px solid ${isDark ? '#334155' : '#DBEAFE'}`
            }}>
              <button
                type="button"
                onClick={() => setViewMode('cards')}
                title="Cards View"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  padding: '5px 11px',
                  borderRadius: '6px',
                  border: 'none',
                  backgroundColor: viewMode === 'cards' ? '#2563EB' : 'transparent',
                  color: viewMode === 'cards' ? '#FFFFFF' : (isDark ? '#94A3B8' : '#475569'),
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  transition: 'all 0.15s ease'
                }}
              >
                <LayoutGrid size={14} />
                <span>Cards</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('table')}
                title="Table View"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  padding: '5px 11px',
                  borderRadius: '6px',
                  border: 'none',
                  backgroundColor: viewMode === 'table' ? '#2563EB' : 'transparent',
                  color: viewMode === 'table' ? '#FFFFFF' : (isDark ? '#94A3B8' : '#475569'),
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  transition: 'all 0.15s ease'
                }}
              >
                <List size={14} />
                <span>Table</span>
              </button>
            </div>
          </div>
        </div>


        {/* Quick Filter Bar */}
        <div style={{
          padding: '10px 20px',
          backgroundColor: isDark ? '#0F172A' : '#F8FAFC',
          borderBottom: `1px solid ${isDark ? '#334155' : '#EFF6FF'}`,
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          overflowX: 'auto'
        }}>
          <button
            type="button"
            onClick={() => setStatusFilter('ALL')}
            style={{
              padding: '6px 14px',
              borderRadius: '20px',
              border: '1px solid',
              borderColor: statusFilter === 'ALL' ? '#2563EB' : (isDark ? '#334155' : '#DBEAFE'),
              backgroundColor: statusFilter === 'ALL' ? '#2563EB' : (isDark ? '#1E293B' : '#FFFFFF'),
              color: statusFilter === 'ALL' ? '#FFFFFF' : (isDark ? '#CBD5E1' : '#334155'),
              fontSize: '0.8rem',
              fontWeight: 700,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              whiteSpace: 'nowrap',
              boxShadow: statusFilter === 'ALL' ? '0 2px 6px rgba(37,99,235,0.2)' : 'none',
              transition: 'all 0.15s ease'
            }}
          >
            <span>All Complaints</span>
            <span style={{
              backgroundColor: statusFilter === 'ALL' ? '#FFFFFF' : (isDark ? '#0F172A' : '#EFF6FF'),
              color: statusFilter === 'ALL' ? '#2563EB' : (isDark ? '#94A3B8' : '#64748B'),
              padding: '1px 7px',
              borderRadius: '10px',
              fontSize: '0.72rem',
              fontWeight: 800
            }}>{totalCount}</span>
          </button>

          <button
            type="button"
            onClick={() => setStatusFilter('PENDING')}
            style={{
              padding: '6px 14px',
              borderRadius: '20px',
              border: '1px solid',
              borderColor: statusFilter === 'PENDING' ? '#D97706' : (isDark ? '#78350F' : '#FEF3C7'),
              backgroundColor: statusFilter === 'PENDING' ? '#D97706' : (isDark ? '#1E293B' : '#FFFFFF'),
              color: statusFilter === 'PENDING' ? '#FFFFFF' : (isDark ? '#FBBF24' : '#92400E'),
              fontSize: '0.8rem',
              fontWeight: 700,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              whiteSpace: 'nowrap',
              boxShadow: statusFilter === 'PENDING' ? '0 2px 6px rgba(217,119,6,0.25)' : 'none',
              transition: 'all 0.15s ease'
            }}
          >
            <Clock size={13} />
            <span>Pending</span>
            <span style={{
              backgroundColor: statusFilter === 'PENDING' ? '#FFFFFF' : (isDark ? '#0F172A' : '#FEF3C7'),
              color: statusFilter === 'PENDING' ? '#D97706' : (isDark ? '#FBBF24' : '#92400E'),
              padding: '1px 7px',
              borderRadius: '10px',
              fontSize: '0.72rem',
              fontWeight: 800
            }}>{pendingCount}</span>
          </button>

          <button
            type="button"
            onClick={() => setStatusFilter('IN_PROGRESS')}
            style={{
              padding: '6px 14px',
              borderRadius: '20px',
              border: '1px solid',
              borderColor: statusFilter === 'IN_PROGRESS' ? '#2563EB' : (isDark ? '#1E3A8A' : '#DBEAFE'),
              backgroundColor: statusFilter === 'IN_PROGRESS' ? '#2563EB' : (isDark ? '#1E293B' : '#FFFFFF'),
              color: statusFilter === 'IN_PROGRESS' ? '#FFFFFF' : (isDark ? '#60A5FA' : '#1E40AF'),
              fontSize: '0.8rem',
              fontWeight: 700,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              whiteSpace: 'nowrap',
              boxShadow: statusFilter === 'IN_PROGRESS' ? '0 2px 6px rgba(37,99,235,0.25)' : 'none',
              transition: 'all 0.15s ease'
            }}
          >
            <span style={{ width: '7px', height: '7px', borderRadius: '50%', backgroundColor: statusFilter === 'IN_PROGRESS' ? '#FFFFFF' : '#2563EB' }} />
            <span>In Progress</span>
            <span style={{
              backgroundColor: statusFilter === 'IN_PROGRESS' ? '#FFFFFF' : (isDark ? '#0F172A' : '#DBEAFE'),
              color: statusFilter === 'IN_PROGRESS' ? '#2563EB' : (isDark ? '#60A5FA' : '#1D4ED8'),
              padding: '1px 7px',
              borderRadius: '10px',
              fontSize: '0.72rem',
              fontWeight: 800
            }}>{inProgressCount}</span>
          </button>

          <button
            type="button"
            onClick={() => setStatusFilter('COMPLETED')}
            style={{
              padding: '6px 14px',
              borderRadius: '20px',
              border: '1px solid',
              borderColor: statusFilter === 'COMPLETED' ? '#059669' : (isDark ? '#064E3B' : '#D1FAE5'),
              backgroundColor: statusFilter === 'COMPLETED' ? '#059669' : (isDark ? '#1E293B' : '#FFFFFF'),
              color: statusFilter === 'COMPLETED' ? '#FFFFFF' : (isDark ? '#34D399' : '#065F46'),
              fontSize: '0.8rem',
              fontWeight: 700,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              whiteSpace: 'nowrap',
              boxShadow: statusFilter === 'COMPLETED' ? '0 2px 6px rgba(5,150,105,0.25)' : 'none',
              transition: 'all 0.15s ease'
            }}
          >
            <CheckCircle2 size={13} />
            <span>Completed</span>
            <span style={{
              backgroundColor: statusFilter === 'COMPLETED' ? '#FFFFFF' : (isDark ? '#0F172A' : '#D1FAE5'),
              color: statusFilter === 'COMPLETED' ? '#059669' : (isDark ? '#34D399' : '#047857'),
              padding: '1px 7px',
              borderRadius: '10px',
              fontSize: '0.72rem',
              fontWeight: 800
            }}>{completedCount}</span>
          </button>
        </div>

        {/* Complaints Content: Cards View (Default) or Table View */}
        {loading ? (
          <div style={{ padding: '40px', textAlign: 'center' }}>
            <LoadingState message="Loading complaints..." />
          </div>
        ) : jobs.length === 0 ? (
          <div style={{ padding: '50px 20px', textAlign: 'center', color: '#64748B' }}>
            <div style={{ fontSize: '2rem', marginBottom: '8px' }}>✨</div>
            <div style={{ fontWeight: 700, fontSize: '1rem', color: '#0F172A' }}>No complaints found</div>
            <div style={{ fontSize: '0.82rem', marginTop: '4px' }}>
              {statusFilter !== 'ALL' ? 'No complaints match the selected filter.' : 'All assigned work is up to date!'}
            </div>
            {statusFilter !== 'ALL' && (
              <button
                type="button"
                onClick={() => setStatusFilter('ALL')}
                style={{
                  marginTop: '14px',
                  padding: '6px 16px',
                  borderRadius: '20px',
                  backgroundColor: '#2563EB',
                  color: '#FFFFFF',
                  border: 'none',
                  fontSize: '0.82rem',
                  fontWeight: 700,
                  cursor: 'pointer'
                }}
              >
                Show All Complaints
              </button>
            )}
          </div>
        ) : viewMode === 'cards' ? (
          /* ======================================================== */
          /* CARDS VIEW (Requested layout for easy worker navigation) */
          /* ======================================================== */
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(215px, 1fr))',
            gap: '14px',
            padding: '16px',
            backgroundColor: isDark ? '#0B0F19' : '#F8FAFC'
          }}>
            {jobs.map(job => {
              const isPending = job.status === 'ASSIGNED' || job.status === 'PENDING';
              const isInProgress = job.status === 'IN_PROGRESS';
              const isCompleted = job.status === 'COMPLETED' || job.status === 'VERIFIED';

              return (
                <div
                  key={job.id}
                  onClick={() => navigate(`/jobs/${job.id}`)}
                  style={{
                    backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
                    border: `1.5px solid ${isDark ? '#334155' : '#DBEAFE'}`,
                    borderRadius: '14px',
                    padding: '14px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    boxShadow: isDark ? '0 2px 6px rgba(0, 0, 0, 0.3)' : '0 2px 6px rgba(37, 99, 235, 0.04)',
                    transition: 'all 0.2s ease',
                    cursor: 'pointer',
                    position: 'relative'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-3px)';
                    e.currentTarget.style.boxShadow = isDark ? '0 10px 20px rgba(0, 0, 0, 0.45)' : '0 10px 20px rgba(37, 99, 235, 0.12)';
                    e.currentTarget.style.borderColor = isDark ? '#60A5FA' : '#93C5FD';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'none';
                    e.currentTarget.style.boxShadow = isDark ? '0 2px 6px rgba(0, 0, 0, 0.3)' : '0 2px 6px rgba(37, 99, 235, 0.04)';
                    e.currentTarget.style.borderColor = isDark ? '#334155' : '#DBEAFE';
                  }}
                >
                  <div>
                    {/* Top Row: Category Tag, ID Chip, and Status Pill */}
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      marginBottom: '8px',
                      gap: '4px'
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px', minWidth: 0 }}>
                        {/* ID Chip */}
                        <span style={{
                          fontFamily: 'monospace',
                          fontWeight: 800,
                          fontSize: '0.8rem',
                          color: isDark ? '#60A5FA' : '#2563EB',
                          backgroundColor: isDark ? '#0F172A' : '#EFF6FF',
                          padding: '2px 6px',
                          borderRadius: '6px',
                          border: `1px solid ${isDark ? '#334155' : '#DBEAFE'}`,
                          whiteSpace: 'nowrap'
                        }}>
                          {job.displayId || job.id}
                        </span>

                        {/* Category Icon */}
                        {job.serviceCategory && (
                          <span title={job.serviceCategory} style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            padding: '2px 5px',
                            borderRadius: '6px',
                            backgroundColor: isDark ? '#0F172A' : '#F1F5F9',
                            color: isDark ? '#94A3B8' : '#475569'
                          }}>
                            {getCategoryIcon(job.serviceCategory)}
                          </span>
                        )}
                      </div>

                      {/* Status Badge */}
                      {isPending && (
                        <span style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '3px',
                          padding: '2px 7px',
                          borderRadius: '16px',
                          backgroundColor: isDark ? 'rgba(217, 119, 6, 0.2)' : '#FEF3C7',
                          color: isDark ? '#FBBF24' : '#D97706',
                          fontWeight: 700,
                          fontSize: '0.7rem',
                          border: `1px solid ${isDark ? '#78350F' : '#FDE68A'}`,
                          whiteSpace: 'nowrap'
                        }}>
                          <Clock size={10} />
                          <span>Pending</span>
                        </span>
                      )}
                      {isInProgress && (
                        <span style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '3px',
                          padding: '2px 7px',
                          borderRadius: '16px',
                          backgroundColor: isDark ? 'rgba(37, 99, 235, 0.2)' : '#DBEAFE',
                          color: isDark ? '#60A5FA' : '#1D4ED8',
                          fontWeight: 700,
                          fontSize: '0.7rem',
                          border: `1px solid ${isDark ? '#1E3A8A' : '#BFDBFE'}`,
                          whiteSpace: 'nowrap'
                        }}>
                          <span style={{ width: '5px', height: '5px', borderRadius: '50%', backgroundColor: '#3B82F6', display: 'inline-block' }} />
                          <span>In Progress</span>
                        </span>
                      )}
                      {isCompleted && (
                        <span style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '3px',
                          padding: '2px 7px',
                          borderRadius: '16px',
                          backgroundColor: isDark ? 'rgba(5, 150, 105, 0.2)' : '#D1FAE5',
                          color: isDark ? '#34D399' : '#059669',
                          fontWeight: 700,
                          fontSize: '0.7rem',
                          border: `1px solid ${isDark ? '#064E3B' : '#A7F3D0'}`,
                          whiteSpace: 'nowrap'
                        }}>
                          <CheckCircle2 size={10} />
                          <span>Completed</span>
                        </span>
                      )}
                    </div>

                    {/* Priority Bar if Urgent or High */}
                    {job.priority && (
                      <div style={{ marginBottom: '6px' }}>
                        <span style={{
                          fontSize: '0.66rem',
                          fontWeight: 800,
                          padding: '1px 6px',
                          borderRadius: '10px',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '3px',
                          backgroundColor: job.priority === 'URGENT' 
                            ? (isDark ? 'rgba(220, 38, 38, 0.2)' : '#FEE2E2') 
                            : job.priority === 'HIGH' 
                              ? (isDark ? 'rgba(217, 119, 6, 0.2)' : '#FEF3C7') 
                              : (isDark ? '#0F172A' : '#F1F5F9'),
                          color: job.priority === 'URGENT' ? '#EF4444' : job.priority === 'HIGH' ? '#F59E0B' : (isDark ? '#94A3B8' : '#64748B')
                        }}>
                          {job.priority === 'URGENT' && <AlertTriangle size={10} />}
                          {job.priority === 'HIGH' && <AlertTriangle size={10} />}
                          <span>{job.priority} Priority</span>
                        </span>
                      </div>
                    )}

                    {/* Complaint Issue Title */}
                    <h4 style={{
                      fontSize: '0.9rem',
                      fontWeight: 700,
                      color: isDark ? '#F8FAFC' : '#0F172A',
                      margin: '0 0 8px 0',
                      lineHeight: 1.3,
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                      minHeight: '2.4em'
                    }}>
                      {job.complaintTitle}
                    </h4>

                    {/* Location Card Box */}
                    <div style={{
                      backgroundColor: isDark ? '#0F172A' : '#F8FAFC',
                      border: `1px solid ${isDark ? '#334155' : '#E2E8F0'}`,
                      borderRadius: '8px',
                      padding: '6px 8px',
                      marginBottom: '6px'
                    }}>
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '5px',
                        fontSize: '0.76rem',
                        color: isDark ? '#E2E8F0' : '#1E293B',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap'
                      }}>
                        <MapPin size={13} color="#3B82F6" style={{ flexShrink: 0 }} />
                        <span style={{ fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {job.property?.name || 'Property'}
                          {job.property?.unit && ` • ${job.property.unit}`}
                        </span>
                      </div>
                    </div>

                    {/* Resident Info Box */}
                    {job.resident?.name && (
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '5px',
                        fontSize: '0.72rem',
                        color: isDark ? '#94A3B8' : '#64748B',
                        marginBottom: '10px',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap'
                      }}>
                        <User size={12} color={isDark ? '#94A3B8' : '#64748B'} style={{ flexShrink: 0 }} />
                        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          Resident: <strong style={{ color: isDark ? '#CBD5E1' : '#334155' }}>{job.resident.name}</strong>
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Card Action Button */}
                  <div style={{
                    marginTop: 'auto',
                    paddingTop: '8px',
                    borderTop: `1px solid ${isDark ? '#334155' : '#EFF6FF'}`
                  }}>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/jobs/${job.id}`);
                      }}
                      style={{
                        width: '100%',
                        padding: '8px 0',
                        borderRadius: '16px',
                        backgroundColor: '#2563EB',
                        color: '#FFFFFF',
                        border: 'none',
                        fontSize: '0.8rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '6px',
                        boxShadow: '0 2px 6px rgba(37, 99, 235, 0.25)',
                        transition: 'all 0.15s ease'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = '#1D4ED8';
                        e.currentTarget.style.transform = 'translateY(-1px)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = '#2563EB';
                        e.currentTarget.style.transform = 'none';
                      }}
                    >
                      <span>View & Update</span>
                      <ChevronRight size={14} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* ======================================================== */
          /* TABLE VIEW (Exact layout matching mockup)                */
          /* ======================================================== */
          <div style={{ overflowX: 'auto', backgroundColor: isDark ? '#1E293B' : '#FFFFFF', padding: '8px 16px 16px 16px' }}>
            <table style={{
              width: '100%',
              borderCollapse: 'separate',
              borderSpacing: '0 6px',
              textAlign: 'left',
              fontSize: '0.88rem'
            }}>
              <thead>
                <tr style={{
                  backgroundColor: isDark ? '#0F172A' : '#EBF3FB',
                  color: isDark ? '#94A3B8' : '#64748B',
                  fontSize: '0.74rem',
                  fontWeight: 800,
                  letterSpacing: '0.06em',
                  textTransform: 'uppercase'
                }}>
                  <th style={{ padding: '14px 20px', borderTopLeftRadius: '8px', borderBottomLeftRadius: '8px' }}>ID</th>
                  <th style={{ padding: '14px 20px' }}>SERVICE</th>
                  <th style={{ padding: '14px 20px' }}>RESIDENT</th>
                  <th style={{ padding: '14px 20px' }}>FLAT</th>
                  <th style={{ padding: '14px 20px' }}>TECHNICIAN</th>
                  <th style={{ padding: '14px 20px', borderTopRightRadius: '8px', borderBottomRightRadius: '8px' }}>STATUS</th>
                </tr>
              </thead>
              <tbody>
                {jobs.map((job, idx) => {
                  const isPending = job.status === 'ASSIGNED' || job.status === 'PENDING';
                  const isInProgress = job.status === 'IN_PROGRESS';
                  const isCompleted = job.status === 'COMPLETED' || job.status === 'VERIFIED';
                  const resident = getResidentInfo(job, idx);
                  const technician = getTechnicianInfo(job, idx);

                  return (
                    <tr
                      key={job.id}
                      onClick={() => navigate(`/jobs/${job.id}`)}
                      style={{
                        backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
                        borderBottom: `1px solid ${isDark ? '#334155' : '#F1F5F9'}`,
                        cursor: 'pointer',
                        transition: 'all 0.15s ease'
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.backgroundColor = isDark ? '#1E293B' : '#F8FAFC'}
                      onMouseLeave={(e) => e.currentTarget.style.backgroundColor = isDark ? '#0F172A' : '#FFFFFF'}
                    >
                      {/* ID */}
                      <td style={{ padding: '14px 20px' }}>
                        <span style={{
                          display: 'inline-block',
                          padding: '3px 9px',
                          borderRadius: '6px',
                          border: `1.5px solid ${isDark ? '#475569' : '#CBD5E1'}`,
                          backgroundColor: isDark ? '#1E293B' : '#F8FAFC',
                          color: isDark ? '#E2E8F0' : '#475569',
                          fontFamily: 'monospace',
                          fontSize: '0.82rem',
                          fontWeight: 700
                        }}>
                          {getTicketId(job, idx)}
                        </span>
                      </td>

                      {/* SERVICE */}
                      <td style={{ padding: '14px 20px', color: isDark ? '#F8FAFC' : '#1E293B', fontWeight: 600 }}>
                        {getServiceLabel(job)}
                      </td>

                      {/* RESIDENT */}
                      <td style={{ padding: '14px 20px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <div style={{
                            width: '28px',
                            height: '28px',
                            borderRadius: '50%',
                            backgroundColor: resident.bg,
                            color: '#FFFFFF',
                            fontWeight: 800,
                            fontSize: '0.72rem',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0
                          }}>
                            {resident.initials}
                          </div>
                          <span style={{ fontWeight: 600, color: isDark ? '#F8FAFC' : '#1E293B', fontSize: '0.86rem' }}>
                            {resident.name}
                          </span>
                        </div>
                      </td>

                      {/* FLAT */}
                      <td style={{ padding: '14px 20px', color: isDark ? '#94A3B8' : '#475569', fontSize: '0.86rem', fontWeight: 500 }}>
                        {getFlatInfo(job, idx)}
                      </td>

                      {/* TECHNICIAN */}
                      <td style={{ padding: '14px 20px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <div style={{
                            width: '28px',
                            height: '28px',
                            borderRadius: '50%',
                            backgroundColor: technician.bg,
                            color: '#FFFFFF',
                            fontWeight: 800,
                            fontSize: '0.72rem',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0
                          }}>
                            {technician.initials}
                          </div>
                          <span style={{ fontWeight: 600, color: isDark ? '#F8FAFC' : '#1E293B', fontSize: '0.86rem' }}>
                            {technician.name}
                          </span>
                        </div>
                      </td>

                      {/* STATUS */}
                      <td style={{ padding: '14px 20px' }}>
                        {isPending && (
                          <span style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px',
                            padding: '4px 12px',
                            borderRadius: '20px',
                            backgroundColor: isDark ? 'rgba(217, 119, 6, 0.15)' : '#FFF7ED',
                            color: '#D97706',
                            fontWeight: 700,
                            fontSize: '0.78rem'
                          }}>
                            <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#D97706' }} />
                            <span>Pending</span>
                          </span>
                        )}
                        {isInProgress && (
                          <span style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px',
                            padding: '4px 12px',
                            borderRadius: '20px',
                            backgroundColor: isDark ? 'rgba(99, 102, 241, 0.15)' : '#F5F3FF',
                            color: '#6366F1',
                            fontWeight: 700,
                            fontSize: '0.78rem'
                          }}>
                            <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#6366F1' }} />
                            <span>In Progress</span>
                          </span>
                        )}
                        {isCompleted && (
                          <span style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px',
                            padding: '4px 12px',
                            borderRadius: '20px',
                            backgroundColor: isDark ? 'rgba(16, 185, 129, 0.15)' : '#F0FDF4',
                            color: '#16A34A',
                            fontWeight: 700,
                            fontSize: '0.78rem'
                          }}>
                            <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#16A34A' }} />
                            <span>Completed</span>
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
}
