import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  PauseCircle,
  PlayCircle,
  AlertTriangle,
  MapPin,
  User,
  Phone,
  Search,
  ArrowRight,
  X,
  FileText,
  Check,
  ZoomIn,
  ChevronLeft,
  ChevronRight,
  Package,
  Wrench,
  Maximize2,
  Eye,
  KeyRound,
  CalendarClock,
  ShieldCheck
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Workservice } from '../services/Workservice';
import LoadingState from '../components/common/LoadingState';

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [allWorks, setAllWorks] = useState([]);
  const [works, setWorks] = useState([]);
  const [loading, setLoading] = useState(true);
  const initialParamStatus = searchParams.get('status');
  const [statusFilter, setStatusFilter] = useState(
    initialParamStatus && initialParamStatus !== 'ALL' ? initialParamStatus : 'ASSIGNED'
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [toast, setToast] = useState(null);

  // Lightbox Preview State
  const [previewImage, setPreviewImage] = useState(null);

  // Filter scroll ref for left-to-right scrolling
  const filterScrollRef = useRef(null);

  // Handle horizontal mouse wheel scroll on filter bar
  useEffect(() => {
    const el = filterScrollRef.current;
    if (!el) return;
    const onWheel = (e) => {
      if (e.deltaY !== 0) {
        e.preventDefault();
        el.scrollLeft += e.deltaY;
      }
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, []);

  const scrollFilter = (direction) => {
    if (filterScrollRef.current) {
      const scrollAmount = direction === 'left' ? -220 : 220;
      filterScrollRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  const loadInFlightRef = useRef(false);
  const statusFilterRef = useRef(statusFilter);
  statusFilterRef.current = statusFilter;

  const applyStatusFilter = (baseList, activeStatus) => {
    if (activeStatus === 'ALL') return baseList;
    return baseList.filter((j) => {
      if (activeStatus === 'PENDING' || activeStatus === 'ASSIGNED') {
        return j.status === 'ASSIGNED' || j.status === 'PENDING';
      }
      if (activeStatus === 'COMPLETED') {
        return j.status === 'COMPLETED' || j.status === 'VERIFIED';
      }
      if (activeStatus === 'CLOSED') {
        return j.status === 'CLOSED';
      }
      return j.status === activeStatus;
    });
  };

  const loadRequests = async (silent = false) => {
    if (silent && loadInFlightRef.current) return;
    loadInFlightRef.current = true;
    try {
      if (!silent) setLoading(true);
      const baseList = await Workservice.getAssignedWorks({ search: searchQuery });
      setAllWorks(baseList);
      setWorks(applyStatusFilter(baseList, statusFilterRef.current));
    } catch (err) {
      console.error('Failed to load:', err);
    } finally {
      loadInFlightRef.current = false;
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    setWorks(applyStatusFilter(allWorks, statusFilter));
  }, [allWorks, statusFilter]);

  useEffect(() => {
    loadRequests();
  }, [searchQuery, user?.role, user?.id, user?.name]);

  useEffect(() => {
    const handleFocus = () => loadRequests(true);
    window.addEventListener('focus', handleFocus);
    const interval = setInterval(() => {
      if (typeof document === 'undefined' || !document.hidden) {
        loadRequests(true);
      }
    }, 15000);
    return () => {
      window.removeEventListener('focus', handleFocus);
      clearInterval(interval);
    };
  }, [searchQuery, user?.role, user?.id, user?.name]);

  // Helper to get image for card
  const getCardImage = (job) => {
    if (job.beforePhotos && job.beforePhotos.length > 0 && job.beforePhotos[0].fileUrl) {
      return job.beforePhotos[0].fileUrl;
    }
    if (job.afterPhotos && job.afterPhotos.length > 0 && job.afterPhotos[0].fileUrl) {
      return job.afterPhotos[0].fileUrl;
    }
    if (job.attachments && job.attachments.length > 0 && job.attachments[0].fileUrl) {
      return job.attachments[0].fileUrl;
    }
    if (job.role === 'PLUMBER' || job.serviceCategory === 'Plumbing') {
      return 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=600&q=80';
    }
    if (job.role === 'ELECTRICIAN' || job.serviceCategory === 'Electrical') {
      return 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=600&q=80';
    }
    if (job.role === 'WATER_WORKER' || job.serviceCategory === 'Water Supply') {
      return 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=600&q=80';
    }
    return 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80';
  };

  // Counts
  const assignedCount = allWorks.filter(j => j.status === 'ASSIGNED' || j.status === 'PENDING').length;
  const inProgressCount = allWorks.filter(j => j.status === 'IN_PROGRESS').length;
  const onHoldCount = allWorks.filter(j => j.status === 'ON_HOLD').length;
  const completedCount = allWorks.filter(j => j.status === 'COMPLETED' || j.status === 'VERIFIED').length;
  const closedCount = allWorks.filter(j => j.status === 'CLOSED').length;

  return (
    <div style={{ maxWidth: '980px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '12px' }}>

      {/* 1. CLEAN SEARCH BAR (Full Width, No Squeeze) */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        backgroundColor: '#FFFFFF',
        border: '1.5px solid #DBEAFE',
        borderRadius: '10px',
        padding: '8px 14px',
        boxShadow: '0 2px 6px rgba(37, 99, 235, 0.03)'
      }}>
        <Search size={16} strokeWidth={1.5} color="#2563EB" style={{ flexShrink: 0 }} />
        <input
          type="text"
          placeholder="Search requests by ticket #, flat unit, resident..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          style={{
            width: '100%',
            border: 'none',
            outline: 'none',
            fontSize: '0.84rem',
            backgroundColor: 'transparent',
            color: '#0F172A'
          }}
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            style={{ border: 'none', background: 'none', cursor: 'pointer', padding: 0, color: '#94A3B8' }}
          >
            <X size={14} strokeWidth={1.5} />
          </button>
        )}
      </div>

      {/* 2. HORIZONTAL SCROLLABLE FILTER BAR (Left-to-Right Controls & Swipe) */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
        position: 'relative',
        width: '100%'
      }}>
        {/* Scroll Left Button */}
        <button
          type="button"
          onClick={() => scrollFilter('left')}
          aria-label="Scroll filter left"
          title="Scroll filter left"
          style={{
            width: '36px',
            minWidth: '36px',
            maxWidth: '36px',
            height: '36px',
            minHeight: '36px',
            maxHeight: '36px',
            padding: 0,
            margin: 0,
            gap: 0,
            borderRadius: '50%',
            backgroundColor: '#EFF6FF',
            border: '2px solid #2563EB',
            color: '#2563EB',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            boxShadow: '0 2px 6px rgba(37, 99, 235, 0.2)',
            flexShrink: 0,
            lineHeight: 1,
            boxSizing: 'border-box',
            outline: 'none',
            transition: 'all 0.15s ease'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = '#2563EB';
            e.currentTarget.style.color = '#FFFFFF';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = '#EFF6FF';
            e.currentTarget.style.color = '#2563EB';
          }}
        >
          <ChevronLeft size={22} strokeWidth={3.5} style={{ display: 'block', flexShrink: 0 }} />
        </button>

        {/* Scrollable Container (Left to Right) */}
        <div
          ref={filterScrollRef}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            overflowX: 'auto',
            whiteSpace: 'nowrap',
            scrollBehavior: 'smooth',
            padding: '4px 2px',
            flex: 1,
            WebkitOverflowScrolling: 'touch',
            scrollbarWidth: 'none',
            msOverflowStyle: 'none'
          }}
        >
          {[
            { key: 'ASSIGNED', label: 'Pending', count: assignedCount, icon: Clock },
            { key: 'IN_PROGRESS', label: 'In-Progress', count: inProgressCount, icon: PlayCircle },
            { key: 'ON_HOLD', label: 'On Hold', count: onHoldCount, icon: PauseCircle },
            { key: 'COMPLETED', label: 'Completed', count: completedCount, icon: CheckCircle2 },
            { key: 'CLOSED', label: 'Closed', count: closedCount, icon: ShieldCheck }
          ].map(tab => {
            const active = statusFilter === tab.key;
            const Icon = tab.icon;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => {
                  setStatusFilter(tab.key);
                  setSearchParams({ status: tab.key });
                }}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '8px 16px',
                  borderRadius: '20px',
                  border: active ? '1.5px solid #2563EB' : '1px solid #DBEAFE',
                  backgroundColor: active ? '#2563EB' : '#FFFFFF',
                  color: active ? '#FFFFFF' : '#1E40AF',
                  fontSize: '0.78rem',
                  fontWeight: active ? 700 : 600,
                  cursor: 'pointer',
                  boxShadow: active ? '0 2px 8px rgba(37, 99, 235, 0.25)' : '0 1px 3px rgba(0,0,0,0.02)',
                  flexShrink: 0,
                  whiteSpace: 'nowrap',
                  transition: 'all 0.12s ease'
                }}
              >
                <Icon size={14} strokeWidth={1.5} color={active ? '#FFFFFF' : '#2563EB'} />
                <span>{tab.label}</span>
                <span style={{
                  fontSize: '0.7rem',
                  fontWeight: 800,
                  padding: '2px 7px',
                  borderRadius: '10px',
                  backgroundColor: active ? '#FFFFFF' : '#EFF6FF',
                  color: active ? '#2563EB' : '#1D4ED8'
                }}>
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Scroll Right Button */}
        <button
          type="button"
          onClick={() => scrollFilter('right')}
          aria-label="Scroll filter right"
          title="Scroll filter right"
          style={{
            width: '36px',
            minWidth: '36px',
            maxWidth: '36px',
            height: '36px',
            minHeight: '36px',
            maxHeight: '36px',
            padding: 0,
            margin: 0,
            gap: 0,
            borderRadius: '50%',
            backgroundColor: '#EFF6FF',
            border: '2px solid #2563EB',
            color: '#2563EB',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            boxShadow: '0 2px 6px rgba(37, 99, 235, 0.2)',
            flexShrink: 0,
            lineHeight: 1,
            boxSizing: 'border-box',
            outline: 'none',
            transition: 'all 0.15s ease'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = '#2563EB';
            e.currentTarget.style.color = '#FFFFFF';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = '#EFF6FF';
            e.currentTarget.style.color = '#2563EB';
          }}
        >
          <ChevronRight size={22} strokeWidth={3.5} style={{ display: 'block', flexShrink: 0 }} />
        </button>
      </div>

      {/* TOAST MESSAGE */}
      {toast && (
        <div style={{
          backgroundColor: '#FFFFFF',
          border: '1.5px solid #2563EB',
          borderRadius: '8px',
          padding: '8px 14px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          fontSize: '0.8rem',
          fontWeight: 700,
          color: '#1D4ED8',
          boxShadow: '0 4px 12px rgba(37, 99, 235, 0.12)'
        }}>
          <Check size={14} strokeWidth={1.5} color="#2563EB" />
          <span>{toast}</span>
        </div>
      )}

      {/* CLASSIFIED SERVICE REQUEST CARDS (Clean view: No status buttons on card!) */}
      {loading ? (
        <LoadingState variant="cards" count={4} />
      ) : works.length === 0 ? (
        <div style={{
          padding: '40px 20px',
          textAlign: 'center',
          backgroundColor: '#FFFFFF',
          borderRadius: '12px',
          border: '1px solid #DBEAFE'
        }}>
          <FileText size={26} strokeWidth={1.5} color="#2563EB" style={{ marginBottom: '8px' }} />
          <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#64748B' }}>
            No service requests found
          </div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {works.map((job) => {
            const isInProgress = job.status === 'IN_PROGRESS';
            const isOnHold = job.status === 'ON_HOLD';
            const isClosed = job.status === 'CLOSED';
            const isCompleted = job.status === 'COMPLETED' || job.status === 'VERIFIED';
            const isAssigned = job.status === 'ASSIGNED' || job.status === 'PENDING';
            const imageUrl = getCardImage(job);

            return (
              <div
                key={job.id}
                onClick={() => navigate(`/Works/${job.id}`)}
                style={{
                  backgroundColor: '#FFFFFF',
                  borderRadius: '12px',
                  border: `1.5px solid ${isInProgress ? '#2563EB' : (isOnHold ? '#F59E0B' : '#BFDBFE')}`,
                  borderLeft: `5px solid ${isInProgress ? '#2563EB' : (isOnHold ? '#D97706' : (isClosed ? '#475569' : (isCompleted ? '#059669' : '#3B82F6')))}`,
                  padding: '16px 18px',
                  boxShadow: isInProgress ? '0 6px 20px rgba(37, 99, 235, 0.12)' : '0 2px 8px rgba(37, 99, 235, 0.05)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px',
                  cursor: 'pointer',
                  transition: 'all 0.18s ease'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = '#2563EB';
                  e.currentTarget.style.borderLeftColor = isInProgress ? '#1D4ED8' : '#2563EB';
                  e.currentTarget.style.boxShadow = '0 6px 20px rgba(37, 99, 235, 0.14)';
                  e.currentTarget.style.transform = 'translateY(-1px)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = isInProgress ? '#2563EB' : (isOnHold ? '#F59E0B' : '#BFDBFE');
                  e.currentTarget.style.borderLeftColor = isInProgress ? '#2563EB' : (isOnHold ? '#D97706' : (isClosed ? '#475569' : (isCompleted ? '#059669' : '#3B82F6')));
                  e.currentTarget.style.boxShadow = isInProgress ? '0 6px 20px rgba(37, 99, 235, 0.12)' : '0 2px 8px rgba(37, 99, 235, 0.05)';
                  e.currentTarget.style.transform = 'translateY(0)';
                }}
              >
                {/* 1. TOP CLASSIFIED META STRIP */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '6px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                    {/* Docket ID */}
                    <span style={{
                      fontFamily: 'monospace',
                      fontSize: '0.78rem',
                      fontWeight: 800,
                      padding: '2px 8px',
                      borderRadius: '5px',
                      backgroundColor: '#EFF6FF',
                      color: '#2563EB',
                      border: '1px solid #BFDBFE'
                    }}>
                      {job.displayId || job.id}
                    </span>

                    {/* Gate Entry OTP */}
                    <span style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                      fontSize: '0.72rem',
                      fontWeight: 800,
                      fontFamily: 'monospace',
                      padding: '2px 8px',
                      borderRadius: '5px',
                      backgroundColor: '#EFF6FF',
                      border: '1px solid #BFDBFE',
                      color: '#1D4ED8'
                    }} title="Show OTP to Security Guard at gate">
                      <KeyRound size={11} strokeWidth={1.5} color="#2563EB" />
                      <span>OTP: {job.gateEntryOtp || '4892'}</span>
                    </span>

                    {/* Priority - Only Urgent */}
                    {job.priority === 'URGENT' && (
                      <span style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '3px',
                        fontSize: '0.68rem',
                        fontWeight: 700,
                        padding: '2px 7px',
                        borderRadius: '5px',
                        backgroundColor: '#FEE2E2',
                        color: '#DC2626',
                        border: '1px solid #FECACA'
                      }}>
                        <AlertTriangle size={10} strokeWidth={1.5} />
                        <span>Urgent</span>
                      </span>
                    )}
                  </div>

                  {/* Status Pill */}
                  <div>
                    {isAssigned && (
                      <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#2563EB', display: 'inline-flex', alignItems: 'center', gap: '4px', backgroundColor: '#EFF6FF', padding: '3px 9px', borderRadius: '12px', border: '1px solid #BFDBFE' }}>
                        <Clock size={11} strokeWidth={1.5} />
                        <span>Pending</span>
                      </span>
                    )}
                    {isInProgress && (
                      <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#FFFFFF', display: 'inline-flex', alignItems: 'center', gap: '4px', backgroundColor: '#2563EB', padding: '3px 10px', borderRadius: '12px', boxShadow: '0 2px 6px rgba(37,99,235,0.3)' }}>
                        <PlayCircle size={11} strokeWidth={1.5} color="#FFFFFF" />
                        <span>● In-Progress</span>
                      </span>
                    )}
                    {isOnHold && (
                      <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#B45309', display: 'inline-flex', alignItems: 'center', gap: '4px', backgroundColor: '#FEF3C7', padding: '3px 9px', borderRadius: '12px', border: '1px solid #FCD34D' }}>
                        <PauseCircle size={11} strokeWidth={1.5} />
                        <span>On Hold</span>
                      </span>
                    )}
                    {isCompleted && (
                      <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#059669', display: 'inline-flex', alignItems: 'center', gap: '4px', backgroundColor: '#D1FAE5', padding: '3px 9px', borderRadius: '12px', border: '1px solid #A7F3D0' }}>
                        <CheckCircle2 size={11} strokeWidth={1.5} />
                        <span>Completed</span>
                      </span>
                    )}
                    {isClosed && (
                      <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#334155', display: 'inline-flex', alignItems: 'center', gap: '4px', backgroundColor: '#F1F5F9', padding: '3px 9px', borderRadius: '12px', border: '1px solid #CBD5E1' }}>
                        <ShieldCheck size={11} strokeWidth={1.75} />
                        <span>Closed</span>
                      </span>
                    )}
                  </div>
                </div>

                {/* 2. MAIN SECTION: IMAGE + MAIN POINT + FLAT & APARTMENT CLEAR + WHEN TO GO DATE & TIME */}
                <div style={{ display: 'flex', gap: '14px', alignItems: 'center', flexWrap: 'wrap' }}>

                  {/* 1. THE ONLY IMAGE (Prominent Preview Frame) */}
                  <div
                    onClick={(e) => {
                      e.stopPropagation();
                      setPreviewImage({ url: imageUrl, title: job.complaintTitle, id: job.displayId || job.id });
                    }}
                    style={{
                      position: 'relative',
                      width: '165px',
                      minWidth: '165px',
                      height: '115px',
                      borderRadius: '10px',
                      overflow: 'hidden',
                      border: '1.5px solid #DBEAFE',
                      backgroundColor: '#F8FAFC',
                      flexShrink: 0,
                      cursor: 'pointer'
                    }}
                    title="Click to expand high-resolution preview"
                  >
                    <img
                      src={imageUrl}
                      alt={job.complaintTitle}
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        transition: 'transform 0.2s ease'
                      }}
                      onMouseEnter={(e) => { e.currentTarget.style.transform = 'scale(1.04)'; }}
                      onMouseLeave={(e) => { e.currentTarget.style.transform = 'scale(1)'; }}
                    />
                    
                    {/* Floating Zoom Badge */}
                    <div style={{
                      position: 'absolute',
                      bottom: '4px',
                      right: '4px',
                      backgroundColor: 'rgba(15, 23, 42, 0.78)',
                      backdropFilter: 'blur(4px)',
                      color: '#FFFFFF',
                      borderRadius: '6px',
                      padding: '2px 6px',
                      fontSize: '0.66rem',
                      fontWeight: 700,
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                      boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
                    }}>
                      <Maximize2 size={10} strokeWidth={1.5} />
                      <span>Zoom</span>
                    </div>
                  </div>

                  {/* 2. CORE DETAILS: FLAT & APARTMENT CLEAR + MAIN POINT + WHEN TO GO */}
                  <div style={{ flex: 1, minWidth: '220px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    
                    {/* FLAT & APARTMENT NAME (CLEAR & PROMINENT) */}
                    <div style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      fontSize: '0.86rem',
                      fontWeight: 800,
                      color: '#1E40AF',
                      backgroundColor: '#EFF6FF',
                      padding: '4px 10px',
                      borderRadius: '6px',
                      border: '1px solid #BFDBFE',
                      width: 'fit-content'
                    }}>
                      <MapPin size={14} strokeWidth={2} color="#2563EB" />
                      <span>{job.property?.unit || 'Flat Unit'} · {job.property?.name || 'Apartment Name'}</span>
                    </div>

                    {/* MAIN POINT (COMPLAINT TITLE) */}
                    <h3 style={{
                      fontSize: '1.02rem',
                      fontWeight: 800,
                      margin: 0,
                      color: '#0F172A',
                      lineHeight: 1.35
                    }}>
                      {job.complaintTitle}
                    </h3>

                    {/* WHEN TO GO DATE AND TIME (CLEAR) */}
                    <div style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      fontSize: '0.8rem',
                      fontWeight: 800,
                      color: '#166534',
                      backgroundColor: '#F0FDF4',
                      padding: '4px 10px',
                      borderRadius: '6px',
                      border: '1px solid #BBF7D0',
                      width: 'fit-content'
                    }}>
                      <CalendarClock size={14} strokeWidth={2} color="#16A34A" />
                      <span>When to Go: {job.whenToGo || 'Today, Oct 21 · 10:30 AM'}</span>
                    </div>

                  </div>
                </div>

                {/* 3. BOTTOM ACTION STRIP (WITH HIGH-VISIBILITY BOLD ARROW) */}
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  borderTop: '1px solid #EFF6FF',
                  paddingTop: '10px',
                  gap: '8px',
                  flexWrap: 'wrap'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                    <span style={{ fontSize: '0.72rem', color: '#64748B', fontWeight: 600 }}>
                      Official Docket #{job.displayId || job.id}
                    </span>
                    {isCompleted && (
                      <span style={{ fontSize: '0.68rem', fontWeight: 700, color: '#047857', backgroundColor: '#ECFDF5', border: '1px solid #A7F3D0', padding: '2px 7px', borderRadius: '6px' }}>
                        Awaiting Requester Closure
                      </span>
                    )}
                    {isClosed && (
                      <span style={{ fontSize: '0.68rem', fontWeight: 700, color: '#334155', backgroundColor: '#F1F5F9', border: '1px solid #CBD5E1', padding: '2px 7px', borderRadius: '6px' }}>
                        Verified &amp; Closed by Requester
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate(`/Works/${job.id}`);
                    }}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '7px 16px',
                      borderRadius: '8px',
                      backgroundColor: '#2563EB',
                      color: '#FFFFFF',
                      border: 'none',
                      fontSize: '0.8rem',
                      fontWeight: 800,
                      cursor: 'pointer',
                      boxShadow: '0 2px 8px rgba(37, 99, 235, 0.3)',
                      transition: 'all 0.15s ease'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = '#1D4ED8';
                      e.currentTarget.style.boxShadow = '0 4px 14px rgba(37, 99, 235, 0.42)';
                      e.currentTarget.style.transform = 'translateX(2px)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = '#2563EB';
                      e.currentTarget.style.boxShadow = '0 2px 8px rgba(37, 99, 235, 0.3)';
                      e.currentTarget.style.transform = 'translateX(0)';
                    }}
                  >
                    <span>View Details & Status</span>
                    <ArrowRight size={16} strokeWidth={2.5} color="#FFFFFF" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* FULLSIZE IMAGE MODAL */}
      {previewImage && (
        <div
          onClick={() => setPreviewImage(null)}
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(10, 18, 36, 0.75)',
            backdropFilter: 'blur(3px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 110,
            padding: '20px'
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '12px',
              maxWidth: '540px',
              width: '100%',
              overflow: 'hidden',
              boxShadow: '0 20px 40px rgba(0,0,0,0.3)',
              border: '1px solid #DBEAFE'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 14px', borderBottom: '1px solid #DBEAFE' }}>
              <span style={{ fontSize: '0.82rem', fontWeight: 800, color: '#0F172A' }}>
                {previewImage.id} · Issue Photo
              </span>
              <button
                type="button"
                onClick={() => setPreviewImage(null)}
                style={{ border: 'none', background: 'none', cursor: 'pointer', color: '#64748B' }}
              >
                <X size={16} strokeWidth={1.5} />
              </button>
            </div>
            <img
              src={previewImage.url}
              alt={previewImage.title}
              style={{ width: '100%', maxHeight: '400px', objectFit: 'contain', backgroundColor: '#F8FAFC' }}
            />
            <div style={{ padding: '8px 14px', fontSize: '0.78rem', color: '#475569' }}>
              {previewImage.title}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
