import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  MapPin,
  User,
  Phone,
  Camera,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Save,
  Trash2,
  PlayCircle,
  PauseCircle,
  Check,
  ChevronDown,
  Package,
  Plus,
  Maximize2,
  Wrench,
  X,
  Eye,
  KeyRound,
  Copy,
  CalendarClock
} from 'lucide-react';
import { Workservice } from '../services/Workservice';
import { useAuth } from '../context/AuthContext';
import LoadingState from '../components/common/LoadingState';

export default function JobDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Status & Note State
  const [currentStatus, setCurrentStatus] = useState('ASSIGNED');
  const [selectedDropdownStatus, setSelectedDropdownStatus] = useState('ASSIGNED');
  const [note, setNote] = useState('');
  const [holdReason, setHoldReason] = useState('Parts unavailable');
  const [beforePhotoUrl, setBeforePhotoUrl] = useState('');
  const [afterPhotoUrl, setAfterPhotoUrl] = useState('');
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);
  const [previewImage, setPreviewImage] = useState(null);

  // Needed Items State
  const [neededItems, setNeededItems] = useState([]);
  const [newItemName, setNewItemName] = useState('');
  const [newItemQty, setNewItemQty] = useState('1');

  useEffect(() => {
    async function fetchJob() {
      try {
        setLoading(true);
        setError(null);
        const data = await Workservice.getJobById(id);
        setJob(data);
        setCurrentStatus(data.status || 'ASSIGNED');
        setSelectedDropdownStatus(data.status || 'ASSIGNED');
        setNote(data.technicianNote || '');
        setNeededItems(data.neededItems || []);
        if (data.holdInfo?.reason) {
          setHoldReason(data.holdInfo.reason);
        }
        if (data.beforePhotos && data.beforePhotos.length > 0) {
          setBeforePhotoUrl(data.beforePhotos[0].fileUrl);
        }
        if (data.afterPhotos && data.afterPhotos.length > 0) {
          setAfterPhotoUrl(data.afterPhotos[0].fileUrl);
        }
      } catch (err) {
        setError(err.message || 'Request not found');
      } finally {
        setLoading(false);
      }
    }
    fetchJob();
  }, [id]);

  // Handle status update from dropdown
  const handleDropdownStatusChange = async (newStatus, overrideReason) => {
    setSelectedDropdownStatus(newStatus);
    try {
      setSaving(true);
      const reason = newStatus === 'ON_HOLD' ? (overrideReason || holdReason) : '';
      const result = await Workservice.setStatus(id, newStatus, { reason, note });
      const updated = result?.updatedJob || result;
      const pausedJob = result?.pausedJob;

      setJob(updated);
      setCurrentStatus(newStatus);

      if (newStatus === 'IN_PROGRESS' && pausedJob) {
        setToast(`Status: In-Progress (Previous active job ${pausedJob.displayId || pausedJob.id} auto-paused).`);
      } else {
        const labels = {
          IN_PROGRESS: 'In-Progress',
          ON_HOLD: 'On Hold',
          COMPLETED: 'Completed',
          ASSIGNED: 'Pending'
        };
        setToast(`Status updated to ${labels[newStatus] || newStatus}`);
      }
      setTimeout(() => setToast(null), 3500);
    } catch (err) {
      alert(err.message || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  // Needed items handlers
  const handleAddItem = async (presetName) => {
    const nameToAdd = (presetName || newItemName).trim();
    if (!nameToAdd) return;
    const qtyToAdd = parseInt(newItemQty, 10) || 1;
    const item = {
      id: `itm-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      name: nameToAdd,
      qty: qtyToAdd,
      status: 'NEEDED'
    };
    const updated = [...neededItems, item];
    setNeededItems(updated);
    setNewItemName('');
    setNewItemQty('1');
    try {
      await Workservice.updateNeededItems(id, updated);
      setToast(`Added item: ${item.name} (Qty ${item.qty})`);
      setTimeout(() => setToast(null), 3000);
    } catch (err) {
      alert(err.message || 'Failed to add item');
    }
  };

  const handleToggleItemStatus = async (itemId) => {
    const updated = neededItems.map(item => {
      if (item.id === itemId) {
        return {
          ...item,
          status: item.status === 'RECEIVED' ? 'NEEDED' : 'RECEIVED'
        };
      }
      return item;
    });
    setNeededItems(updated);
    try {
      await Workservice.updateNeededItems(id, updated);
    } catch (err) {
      alert(err.message || 'Failed to update item');
    }
  };

  const handleRemoveItem = async (itemId) => {
    const updated = neededItems.filter(item => item.id !== itemId);
    setNeededItems(updated);
    try {
      await Workservice.updateNeededItems(id, updated);
      setToast('Item removed');
      setTimeout(() => setToast(null), 2500);
    } catch (err) {
      alert(err.message || 'Failed to remove item');
    }
  };

  const getTradePresets = () => {
    const role = job?.role || user?.role || '';
    const cat = job?.serviceCategory || '';
    if (role === 'PLUMBER' || cat === 'Plumbing') {
      return ['35mm Cartridge', 'Teflon Tape', 'PVC Pipe 1"', 'Rubber Washers', 'Angle Valve 1/2"'];
    }
    if (role === 'ELECTRICIAN' || cat === 'Electrical') {
      return ['16A MCB', '2.5mm Wire', '6A Switch', 'Insulation Tape', 'LED Driver'];
    }
    if (role === 'WATER_WORKER' || cat === 'Water Supply') {
      return ['Pipe Clamp 3"', 'Pressure Gauge', 'Sluice Valve', 'Rubber Gasket'];
    }
    if (role === 'ELECTRICITY_WORKER' || cat === 'Electricity') {
      return ['Busbar Lug', 'Weather Gasket', '63A Contactor', 'Phase Meter'];
    }
    return ['Spare Part', 'Replacement Fuse', 'Sealant Tape', 'Mounting Bracket'];
  };

  const handleSaveNotes = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const beforePhotos = beforePhotoUrl ? [
        { id: `bp-${Date.now()}`, fileName: 'before.jpg', fileUrl: beforePhotoUrl }
      ] : [];
      const afterPhotos = afterPhotoUrl ? [
        { id: `ap-${Date.now()}`, fileName: 'after.jpg', fileUrl: afterPhotoUrl }
      ] : [];

      const updated = await Workservice.updateComplaint(id, {
        status: currentStatus,
        note,
        beforePhotos,
        afterPhotos,
        neededItems
      });
      setJob(updated);
      setToast('Notes saved successfully');
      setTimeout(() => setToast(null), 3000);
    } catch (err) {
      alert(err.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const handlePhotoUpload = (e, type) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (type === 'before') setBeforePhotoUrl(event.target.result);
        else setAfterPhotoUrl(event.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  if (loading) return <LoadingState message="Loading..." />;

  if (error || !job) {
    return (
      <div style={{
        maxWidth: '400px',
        margin: '40px auto',
        padding: '24px',
        textAlign: 'center',
        backgroundColor: '#FFFFFF',
        borderRadius: '12px',
        border: '1px solid #DBEAFE'
      }}>
        <div style={{ fontSize: '0.88rem', color: '#DC2626', marginBottom: '14px', fontWeight: 600 }}>{error}</div>
        <button
          type="button"
          onClick={() => navigate('/')}
          style={{ padding: '6px 16px', borderRadius: '6px', backgroundColor: '#2563EB', color: '#FFFFFF', border: 'none', fontWeight: 700, cursor: 'pointer', fontSize: '0.78rem' }}
        >
          Back
        </button>
      </div>
    );
  }

  const isInProgress = currentStatus === 'IN_PROGRESS';
  const isOnHold = currentStatus === 'ON_HOLD';
  const isCompleted = currentStatus === 'COMPLETED' || currentStatus === 'VERIFIED';
  const isAssigned = currentStatus === 'ASSIGNED' || currentStatus === 'PENDING';
  const issuePhoto = beforePhotoUrl || job.beforePhotos?.[0]?.fileUrl;

  return (
    <div style={{ maxWidth: '780px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '12px' }}>

      {/* TOP BAR: Back & Classified Meta */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
        <button
          type="button"
          onClick={() => navigate('/')}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            backgroundColor: '#FFFFFF',
            border: '1.5px solid #BFDBFE',
            padding: '7px 16px',
            borderRadius: '6px',
            fontSize: '0.8rem',
            fontWeight: 800,
            color: '#2563EB',
            cursor: 'pointer',
            transition: 'all 0.15s ease'
          }}
          onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#EFF6FF'; }}
          onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = '#FFFFFF'; }}
        >
          <ArrowLeft size={16} strokeWidth={2.5} color="#2563EB" />
          <span>Back to Requests</span>
        </button>

        {/* Chips */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span style={{
            fontFamily: 'monospace',
            fontSize: '0.78rem',
            fontWeight: 800,
            padding: '3px 8px',
            borderRadius: '5px',
            backgroundColor: '#EFF6FF',
            color: '#2563EB',
            border: '1px solid #BFDBFE'
          }}>
            {job.displayId || job.id}
          </span>

          {/* Gate Entry OTP Chip */}
          <span style={{
            fontFamily: 'monospace',
            fontSize: '0.74rem',
            fontWeight: 800,
            padding: '3px 8px',
            borderRadius: '5px',
            backgroundColor: '#EFF6FF',
            color: '#1D4ED8',
            border: '1px solid #BFDBFE',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px'
          }} title="Gate Entry OTP">
            <KeyRound size={11} strokeWidth={1.5} color="#2563EB" />
            <span>OTP: {job.gateEntryOtp || '4892'}</span>
          </span>

          {/* Only Urgent Priority (High, Medium, Low removed) */}
          {job.priority === 'URGENT' && (
            <span style={{
              fontSize: '0.68rem',
              fontWeight: 700,
              padding: '3px 8px',
              borderRadius: '5px',
              backgroundColor: '#FEE2E2',
              color: '#DC2626',
              border: '1px solid #FECACA',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '3px'
            }}>
              <AlertTriangle size={10} strokeWidth={1.5} />
              <span>Urgent</span>
            </span>
          )}

          <span style={{
            fontSize: '0.72rem',
            fontWeight: 700,
            padding: '3px 9px',
            borderRadius: '5px',
            backgroundColor: isCompleted ? '#D1FAE5' : isInProgress ? '#2563EB' : isOnHold ? '#FEF3C7' : '#EFF6FF',
            color: isCompleted ? '#059669' : isInProgress ? '#FFFFFF' : isOnHold ? '#B45309' : '#2563EB',
            border: `1px solid ${isCompleted ? '#A7F3D0' : isInProgress ? '#1D4ED8' : isOnHold ? '#FDE68A' : '#BFDBFE'}`
          }}>
            {isAssigned ? 'Pending' : isInProgress ? 'In-Progress' : isOnHold ? 'On Hold' : 'Completed'}
          </span>
        </div>
      </div>

      {/* TOAST FEEDBACK */}
      {toast && (
        <div style={{
          backgroundColor: '#FFFFFF',
          border: '1.5px solid #2563EB',
          borderRadius: '6px',
          padding: '6px 12px',
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          fontSize: '0.78rem',
          fontWeight: 700,
          color: '#1D4ED8',
          boxShadow: '0 2px 8px rgba(37, 99, 235, 0.12)'
        }}>
          <Check size={13} strokeWidth={1.5} color="#2563EB" />
          <span>{toast}</span>
        </div>
      )}

      {/* CLASSIFIED PANEL 1: PROMINENT IMAGE PREVIEW & INTEL */}
      <div style={{
        backgroundColor: '#FFFFFF',
        borderRadius: '12px',
        border: '1px solid #DBEAFE',
        padding: '16px',
        display: 'flex',
        flexDirection: 'column',
        gap: '14px',
        boxShadow: '0 2px 8px rgba(37, 99, 235, 0.04)'
      }}>
        {/* Prominent High-Definition Image Preview ("per image we want view image preview more") */}
        {issuePhoto && (
          <div
            onClick={() => setPreviewImage({ url: issuePhoto, title: job.complaintTitle, id: job.displayId || job.id })}
            style={{
              position: 'relative',
              width: '100%',
              height: '220px',
              borderRadius: '10px',
              overflow: 'hidden',
              border: '1.5px solid #DBEAFE',
              backgroundColor: '#F8FAFC',
              cursor: 'pointer'
            }}
            title="Click to view full high-resolution image"
          >
            <img
              src={issuePhoto}
              alt="Issue Photo"
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                transition: 'transform 0.25s ease'
              }}
              onMouseEnter={(e) => { e.currentTarget.style.transform = 'scale(1.02)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.transform = 'scale(1)'; }}
            />
            {/* Floating Zoom Action Badge */}
            <div style={{
              position: 'absolute',
              bottom: '10px',
              right: '10px',
              backgroundColor: 'rgba(15, 23, 42, 0.82)',
              backdropFilter: 'blur(6px)',
              color: '#FFFFFF',
              borderRadius: '6px',
              padding: '5px 12px',
              fontSize: '0.74rem',
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.3)'
            }}>
              <Maximize2 size={12} strokeWidth={1.5} />
              <span>Click to Zoom Photo (HD)</span>
            </div>
          </div>
        )}

        {/* Concise Complaint Headline */}
        <div>
          <h2 style={{
            fontSize: '1.1rem',
            fontWeight: 800,
            color: '#0F172A',
            margin: '0 0 4px 0',
            lineHeight: 1.3
          }}>
            {job.complaintTitle}
          </h2>
        </div>

        {/* GATE ENTRY OTP PASS BANNER */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          backgroundColor: '#EFF6FF',
          border: '1.5px solid #BFDBFE',
          borderRadius: '8px',
          padding: '10px 14px',
          flexWrap: 'wrap',
          gap: '8px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{
              width: '34px',
              height: '34px',
              borderRadius: '50%',
              backgroundColor: '#2563EB',
              color: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0
            }}>
              <KeyRound size={17} strokeWidth={1.5} />
            </div>
            <div>
              <div style={{ fontSize: '0.68rem', fontWeight: 700, color: '#2563EB', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Gate Entry OTP (Show to Security)
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '1px' }}>
                <span style={{
                  fontFamily: 'monospace',
                  fontSize: '1.25rem',
                  fontWeight: 900,
                  color: '#0F172A',
                  letterSpacing: '0.12em'
                }}>
                  {job.gateEntryOtp || '4892'}
                </span>
                <span style={{
                  fontSize: '0.66rem',
                  fontWeight: 700,
                  color: '#059669',
                  backgroundColor: '#D1FAE5',
                  padding: '2px 7px',
                  borderRadius: '4px',
                  border: '1px solid #A7F3D0'
                }}>
                  ● Authorized Pass
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              if (navigator.clipboard) {
                navigator.clipboard.writeText(job.gateEntryOtp || '4892');
              }
              setToast(`Gate Entry OTP ${job.gateEntryOtp || '4892'} copied!`);
              setTimeout(() => setToast(null), 2500);
            }}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              padding: '6px 12px',
              borderRadius: '6px',
              backgroundColor: '#FFFFFF',
              border: '1px solid #BFDBFE',
              color: '#2563EB',
              fontSize: '0.74rem',
              fontWeight: 700,
              cursor: 'pointer',
              transition: 'all 0.15s ease'
            }}
            onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#2563EB'; e.currentTarget.style.color = '#FFFFFF'; }}
            onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = '#FFFFFF'; e.currentTarget.style.color = '#2563EB'; }}
          >
            <Copy size={12} strokeWidth={1.5} />
            <span>Copy OTP</span>
          </button>
        </div>

        {/* Classified 4-Specification Grid (Flat, Apartment, When to Go, Resident) */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '10px',
          backgroundColor: '#F8FAFC',
          borderRadius: '8px',
          padding: '12px',
          border: '1px solid #DBEAFE'
        }}>
          {/* Flat & Apartment Name (Very Clear & Prominent) */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', backgroundColor: '#EFF6FF', padding: '6px 10px', borderRadius: '6px', border: '1px solid #BFDBFE' }}>
            <MapPin size={15} strokeWidth={2} color="#2563EB" />
            <div>
              <div style={{ fontSize: '0.66rem', fontWeight: 700, color: '#2563EB', textTransform: 'uppercase' }}>Flat & Apartment</div>
              <div style={{ fontSize: '0.84rem', fontWeight: 800, color: '#1E3A8A' }}>
                {job.property?.unit || 'Unit'} · {job.property?.name || 'Property'}
              </div>
            </div>
          </div>

          {/* When to Go Date and Time (Very Clear) */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', backgroundColor: '#F0FDF4', padding: '6px 10px', borderRadius: '6px', border: '1px solid #BBF7D0' }}>
            <CalendarClock size={15} strokeWidth={2} color="#16A34A" />
            <div>
              <div style={{ fontSize: '0.66rem', fontWeight: 700, color: '#16A34A', textTransform: 'uppercase' }}>When to Go Date & Time</div>
              <div style={{ fontSize: '0.84rem', fontWeight: 800, color: '#166534' }}>
                {job.whenToGo || 'Today, Oct 21 · 10:30 AM'}
              </div>
            </div>
          </div>

          {/* Resident Contact */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '6px 10px', backgroundColor: '#FFFFFF', borderRadius: '6px', border: '1px solid #DBEAFE' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.78rem', color: '#0F172A', fontWeight: 600 }}>
              <User size={14} strokeWidth={1.5} color="#2563EB" />
              <span>{job.resident?.name}</span>
            </div>
            {job.resident?.contactNumber && (
              <a
                href={`tel:${job.resident.contactNumber}`}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '3px',
                  backgroundColor: '#2563EB',
                  color: '#FFFFFF',
                  textDecoration: 'none',
                  fontSize: '0.68rem',
                  fontWeight: 700,
                  padding: '2px 8px',
                  borderRadius: '4px'
                }}
              >
                <Phone size={9} strokeWidth={1.5} />
                <span>Call</span>
              </a>
            )}
          </div>

          {/* Trade / Category */}
          {(job.serviceCategory || job.role) && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '6px 10px', backgroundColor: '#FFFFFF', borderRadius: '6px', border: '1px solid #DBEAFE' }}>
              <Wrench size={13} strokeWidth={1.5} color="#2563EB" />
              <div style={{ fontSize: '0.76rem', fontWeight: 700, color: '#2563EB' }}>
                {job.serviceCategory || job.role?.replace('_', ' ')}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* CLASSIFIED PANEL 2: CHANGE STATUS */}
      <div style={{
        backgroundColor: '#FFFFFF',
        borderRadius: '10px',
        border: '1px solid #DBEAFE',
        padding: '16px',
        boxShadow: '0 2px 6px rgba(37, 99, 235, 0.03)'
      }}>
        <div style={{ fontSize: '0.74rem', fontWeight: 700, color: '#2563EB', textTransform: 'uppercase', marginBottom: '8px' }}>
          Change Status
        </div>

        {/* Clear Dropdown Select Box */}
        <div style={{ position: 'relative', maxWidth: '300px' }}>
          <select
            value={currentStatus}
            disabled={saving}
            onChange={(e) => handleDropdownStatusChange(e.target.value)}
            style={{
              width: '100%',
              padding: '9px 32px 9px 12px',
              borderRadius: '8px',
              border: `1.5px solid ${isInProgress ? '#2563EB' : (isOnHold ? '#F59E0B' : (isCompleted ? '#10B981' : '#DBEAFE'))}`,
              backgroundColor: '#FFFFFF',
              color: '#0F172A',
              fontSize: '0.84rem',
              fontWeight: 700,
              cursor: saving ? 'wait' : 'pointer',
              outline: 'none',
              appearance: 'none',
              WebkitAppearance: 'none'
            }}
          >
            <option value="ASSIGNED">Pending</option>
            <option value="IN_PROGRESS">In-Progress</option>
            <option value="ON_HOLD">On Hold</option>
            <option value="COMPLETED">Completed</option>
          </select>

          {/* Custom Dropdown Arrow */}
          <div style={{
            position: 'absolute',
            right: '12px',
            top: '50%',
            transform: 'translateY(-50%)',
            pointerEvents: 'none',
            color: '#2563EB',
            display: 'flex',
            alignItems: 'center'
          }}>
            <ChevronDown size={18} strokeWidth={2.5} color="#2563EB" />
          </div>
        </div>
      </div>

      {/* CLASSIFIED PANEL 3: NEEDED ITEMS / SPARE PARTS */}
      <div style={{
        backgroundColor: '#FFFFFF',
        borderRadius: '10px',
        border: '1px solid #DBEAFE',
        padding: '16px',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
        boxShadow: '0 2px 6px rgba(37, 99, 235, 0.03)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Package size={14} strokeWidth={1.5} color="#2563EB" />
            <span style={{ fontSize: '0.74rem', fontWeight: 700, color: '#2563EB', textTransform: 'uppercase' }}>
              Needed Items & Spare Parts
            </span>
          </div>
          <span style={{
            fontSize: '0.7rem',
            fontWeight: 700,
            padding: '2px 8px',
            borderRadius: '12px',
            backgroundColor: neededItems.length > 0 ? '#EFF6FF' : '#F8FAFC',
            color: neededItems.length > 0 ? '#2563EB' : '#94A3B8',
            border: `1px solid ${neededItems.length > 0 ? '#BFDBFE' : '#E2E8F0'}`
          }}>
            {neededItems.length} {neededItems.length === 1 ? 'item' : 'items'}
          </span>
        </div>

        {/* Input Form Row */}
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
          <input
            type="text"
            placeholder="Item name (e.g. 35mm Cartridge, PVC pipe...)"
            value={newItemName}
            onChange={(e) => setNewItemName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleAddItem();
              }
            }}
            style={{
              flex: 1,
              minWidth: '180px',
              padding: '7px 10px',
              borderRadius: '6px',
              border: '1px solid #DBEAFE',
              fontSize: '0.78rem',
              backgroundColor: '#F8FAFC',
              color: '#0F172A',
              outline: 'none'
            }}
          />
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <span style={{ fontSize: '0.72rem', color: '#64748B', fontWeight: 600 }}>Qty:</span>
            <input
              type="number"
              min="1"
              max="99"
              value={newItemQty}
              onChange={(e) => setNewItemQty(e.target.value)}
              style={{
                width: '50px',
                padding: '7px 8px',
                borderRadius: '6px',
                border: '1px solid #DBEAFE',
                fontSize: '0.78rem',
                backgroundColor: '#F8FAFC',
                color: '#0F172A',
                outline: 'none',
                textAlign: 'center'
              }}
            />
          </div>
          <button
            type="button"
            onClick={() => handleAddItem()}
            disabled={!newItemName.trim()}
            style={{
              padding: '7px 14px',
              borderRadius: '6px',
              backgroundColor: newItemName.trim() ? '#2563EB' : '#93C5FD',
              color: '#FFFFFF',
              border: 'none',
              fontSize: '0.76rem',
              fontWeight: 700,
              cursor: newItemName.trim() ? 'pointer' : 'not-allowed',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px'
            }}
          >
            <Plus size={12} strokeWidth={1.5} />
            <span>Add Item</span>
          </button>
        </div>

        {/* Quick-tap Presets */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '0.68rem', color: '#64748B', fontWeight: 600 }}>Quick Add:</span>
          {getTradePresets().map(preset => (
            <button
              key={preset}
              type="button"
              onClick={() => handleAddItem(preset)}
              style={{
                padding: '3px 8px',
                borderRadius: '5px',
                border: '1px solid #DBEAFE',
                backgroundColor: '#F8FAFC',
                color: '#2563EB',
                fontSize: '0.7rem',
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'all 0.15s ease'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#EFF6FF';
                e.currentTarget.style.borderColor = '#2563EB';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = '#F8FAFC';
                e.currentTarget.style.borderColor = '#DBEAFE';
              }}
            >
              + {preset}
            </button>
          ))}
        </div>

        {/* List of Needed Items */}
        {neededItems.length === 0 ? (
          <div style={{
            padding: '12px',
            textAlign: 'center',
            backgroundColor: '#F8FAFC',
            borderRadius: '6px',
            border: '1px dashed #BFDBFE',
            fontSize: '0.76rem',
            color: '#64748B'
          }}>
            No items required yet. Type an item name above or tap a quick preset.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {neededItems.map((item) => {
              const isReceived = item.status === 'RECEIVED';
              return (
                <div
                  key={item.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '8px 12px',
                    borderRadius: '6px',
                    border: `1px solid ${isReceived ? '#A7F3D0' : '#DBEAFE'}`,
                    backgroundColor: isReceived ? '#F0FDF4' : '#F8FAFC',
                    gap: '8px'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1, minWidth: 0 }}>
                    {/* Status Pill Toggle */}
                    <button
                      type="button"
                      onClick={() => handleToggleItemStatus(item.id)}
                      title="Click to toggle status"
                      style={{
                        padding: '3px 8px',
                        borderRadius: '12px',
                        border: `1px solid ${isReceived ? '#10B981' : '#F59E0B'}`,
                        backgroundColor: isReceived ? '#D1FAE5' : '#FEF3C7',
                        color: isReceived ? '#065F46' : '#92400E',
                        fontSize: '0.68rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '3px'
                      }}
                    >
                      {isReceived ? (
                        <>
                          <Check size={10} strokeWidth={2} />
                          <span>Received</span>
                        </>
                      ) : (
                        <>
                          <Clock size={10} strokeWidth={1.5} />
                          <span>Needed</span>
                        </>
                      )}
                    </button>

                    {/* Name */}
                    <span style={{
                      fontSize: '0.8rem',
                      fontWeight: 600,
                      color: isReceived ? '#065F46' : '#0F172A',
                      textDecoration: isReceived ? 'line-through' : 'none',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap'
                    }}>
                      {item.name}
                    </span>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {/* Qty */}
                    <span style={{
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      padding: '2px 7px',
                      borderRadius: '4px',
                      backgroundColor: '#FFFFFF',
                      border: '1px solid #DBEAFE',
                      color: '#2563EB'
                    }}>
                      Qty: {item.qty || 1}
                    </span>

                    {/* Remove button */}
                    <button
                      type="button"
                      onClick={() => handleRemoveItem(item.id)}
                      title="Remove item"
                      style={{
                        border: 'none',
                        background: 'none',
                        padding: '3px',
                        cursor: 'pointer',
                        color: '#94A3B8',
                        display: 'flex',
                        alignItems: 'center',
                        borderRadius: '4px'
                      }}
                      onMouseEnter={(e) => { e.currentTarget.style.color = '#DC2626'; }}
                      onMouseLeave={(e) => { e.currentTarget.style.color = '#94A3B8'; }}
                    >
                      <Trash2 size={13} strokeWidth={1.5} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* CLASSIFIED PANEL 4: QUICK NOTE & MEDIA */}
      <form onSubmit={handleSaveNotes} style={{
        backgroundColor: '#FFFFFF',
        borderRadius: '10px',
        border: '1px solid #DBEAFE',
        padding: '16px',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
        boxShadow: '0 2px 6px rgba(37, 99, 235, 0.03)'
      }}>
        <div style={{ fontSize: '0.74rem', fontWeight: 700, color: '#2563EB', textTransform: 'uppercase' }}>
          Technician Notes & Proof (Optional)
        </div>

        <textarea
          rows={2}
          placeholder="Brief repair note..."
          value={note}
          onChange={(e) => setNote(e.target.value)}
          style={{
            width: '100%',
            boxSizing: 'border-box',
            padding: '8px 10px',
            borderRadius: '6px',
            border: '1px solid #DBEAFE',
            fontSize: '0.8rem',
            backgroundColor: '#F8FAFC',
            color: '#0F172A',
            outline: 'none',
            fontFamily: 'inherit',
            resize: 'none'
          }}
        />

        {/* 2 Photo Preview / Upload Boxes */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
          {/* Before */}
          <div style={{
            border: '1px dashed #BFDBFE',
            borderRadius: '8px',
            padding: '8px',
            textAlign: 'center',
            backgroundColor: '#F8FAFC'
          }}>
            {beforePhotoUrl ? (
              <div style={{ position: 'relative' }}>
                <img
                  src={beforePhotoUrl}
                  alt="Before"
                  onClick={() => setPreviewImage({ url: beforePhotoUrl, title: 'Before Repair Photo', id: job.displayId || job.id })}
                  style={{ width: '100%', height: '90px', objectFit: 'cover', borderRadius: '6px', cursor: 'pointer' }}
                  title="Click to view full photo"
                />
                <button
                  type="button"
                  onClick={() => setBeforePhotoUrl('')}
                  style={{ position: 'absolute', top: '4px', right: '4px', backgroundColor: '#DC2626', color: '#FFFFFF', border: 'none', borderRadius: '50%', width: '20px', height: '20px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                  title="Remove photo"
                >
                  <Trash2 size={11} strokeWidth={1.5} />
                </button>
                <div style={{ fontSize: '0.68rem', color: '#2563EB', fontWeight: 700, marginTop: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '3px' }}>
                  <Maximize2 size={10} strokeWidth={1.5} />
                  <span>Before Photo (Zoom)</span>
                </div>
              </div>
            ) : (
              <label style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '3px', padding: '14px 0' }}>
                <Camera size={18} strokeWidth={1.5} color="#2563EB" />
                <span style={{ fontSize: '0.72rem', color: '#2563EB', fontWeight: 700 }}>+ Before Photo</span>
                <input type="file" accept="image/*" style={{ display: 'none' }} onChange={(e) => handlePhotoUpload(e, 'before')} />
              </label>
            )}
          </div>

          {/* After */}
          <div style={{
            border: '1px dashed #BFDBFE',
            borderRadius: '8px',
            padding: '8px',
            textAlign: 'center',
            backgroundColor: '#F8FAFC'
          }}>
            {afterPhotoUrl ? (
              <div style={{ position: 'relative' }}>
                <img
                  src={afterPhotoUrl}
                  alt="After"
                  onClick={() => setPreviewImage({ url: afterPhotoUrl, title: 'After Repair Photo (Proof)', id: job.displayId || job.id })}
                  style={{ width: '100%', height: '90px', objectFit: 'cover', borderRadius: '6px', cursor: 'pointer' }}
                  title="Click to view full photo"
                />
                <button
                  type="button"
                  onClick={() => setAfterPhotoUrl('')}
                  style={{ position: 'absolute', top: '4px', right: '4px', backgroundColor: '#DC2626', color: '#FFFFFF', border: 'none', borderRadius: '50%', width: '20px', height: '20px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                  title="Remove photo"
                >
                  <Trash2 size={11} strokeWidth={1.5} />
                </button>
                <div style={{ fontSize: '0.68rem', color: '#059669', fontWeight: 700, marginTop: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '3px' }}>
                  <CheckCircle2 size={10} strokeWidth={1.5} color="#059669" />
                  <span>After Photo (Proof)</span>
                </div>
              </div>
            ) : (
              <label style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '3px', padding: '14px 0' }}>
                <CheckCircle2 size={18} strokeWidth={1.5} color="#2563EB" />
                <span style={{ fontSize: '0.72rem', color: '#2563EB', fontWeight: 700 }}>+ After Photo</span>
                <input type="file" accept="image/*" style={{ display: 'none' }} onChange={(e) => handlePhotoUpload(e, 'after')} />
              </label>
            )}
          </div>
        </div>

        {/* Save Trigger */}
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button
            type="submit"
            disabled={saving}
            style={{
              padding: '6px 16px',
              borderRadius: '6px',
              backgroundColor: '#2563EB',
              color: '#FFFFFF',
              border: 'none',
              fontSize: '0.75rem',
              fontWeight: 700,
              cursor: saving ? 'wait' : 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              boxShadow: '0 2px 6px rgba(37, 99, 235, 0.25)'
            }}
          >
            <Save size={12} strokeWidth={1.5} />
            <span>Save Notes</span>
          </button>
        </div>
      </form>

      {/* FULLSIZE HIGH-RES IMAGE MODAL LIGHTBOX */}
      {previewImage && (
        <div
          onClick={() => setPreviewImage(null)}
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(10, 18, 36, 0.8)',
            backdropFilter: 'blur(5px)',
            WebkitBackdropFilter: 'blur(5px)',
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
              maxWidth: '620px',
              width: '100%',
              overflow: 'hidden',
              boxShadow: '0 25px 50px rgba(0,0,0,0.35)',
              border: '1.5px solid #DBEAFE'
            }}
          >
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '12px 16px',
              borderBottom: '1px solid #DBEAFE',
              backgroundColor: '#EFF6FF'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{
                  fontFamily: 'monospace',
                  fontSize: '0.78rem',
                  fontWeight: 800,
                  padding: '2px 7px',
                  borderRadius: '4px',
                  backgroundColor: '#FFFFFF',
                  color: '#2563EB',
                  border: '1px solid #BFDBFE'
                }}>
                  {previewImage.id}
                </span>
                <span style={{ fontSize: '0.82rem', fontWeight: 800, color: '#0F172A' }}>
                  {previewImage.title}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setPreviewImage(null)}
                style={{
                  border: 'none',
                  background: 'none',
                  cursor: 'pointer',
                  color: '#64748B',
                  display: 'flex',
                  alignItems: 'center',
                  padding: '4px'
                }}
              >
                <X size={18} strokeWidth={1.5} />
              </button>
            </div>
            <div style={{ backgroundColor: '#0F172A', textAlign: 'center', padding: '4px' }}>
              <img
                src={previewImage.url}
                alt={previewImage.title}
                style={{
                  width: '100%',
                  maxHeight: '480px',
                  objectFit: 'contain',
                  borderRadius: '4px'
                }}
              />
            </div>
            <div style={{
              padding: '10px 16px',
              fontSize: '0.74rem',
              color: '#475569',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              backgroundColor: '#F8FAFC'
            }}>
              <span>High-Resolution Photo Evidence</span>
              <button
                type="button"
                onClick={() => setPreviewImage(null)}
                style={{
                  backgroundColor: '#2563EB',
                  color: '#FFFFFF',
                  border: 'none',
                  padding: '4px 12px',
                  borderRadius: '5px',
                  fontWeight: 700,
                  fontSize: '0.72rem',
                  cursor: 'pointer'
                }}
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
