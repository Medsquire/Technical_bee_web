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
  UploadCloud,
  ShieldAlert,
  Check
} from 'lucide-react';
import { jobService } from '../services/jobService';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import LoadingState from '../components/common/LoadingState';

export default function JobDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { isDark } = useTheme ? useTheme() : { isDark: false };

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Form State
  const [status, setStatus] = useState('ASSIGNED');
  const [note, setNote] = useState('');
  const [beforePhotoUrl, setBeforePhotoUrl] = useState('');
  const [afterPhotoUrl, setAfterPhotoUrl] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    async function fetchJob() {
      try {
        setLoading(true);
        setError(null);
        const data = await jobService.getJobById(id);
        setJob(data);
        setStatus(data.status || 'ASSIGNED');
        setNote(data.technicianNote || '');
        if (data.beforePhotos && data.beforePhotos.length > 0) {
          setBeforePhotoUrl(data.beforePhotos[0].fileUrl);
        }
        if (data.afterPhotos && data.afterPhotos.length > 0) {
          setAfterPhotoUrl(data.afterPhotos[0].fileUrl);
        }
      } catch (err) {
        setError(err.message || 'Complaint record not found.');
      } finally {
        setLoading(false);
      }
    }
    fetchJob();
  }, [id]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSaveSuccess(false);

    try {
      const beforePhotos = beforePhotoUrl ? [
        {
          id: `bp-${Date.now()}`,
          fileName: 'before_photo.jpg',
          fileUrl: beforePhotoUrl,
          caption: 'Before repair photo uploaded by worker'
        }
      ] : [];

      const afterPhotos = afterPhotoUrl ? [
        {
          id: `ap-${Date.now()}`,
          fileName: 'after_photo.jpg',
          fileUrl: afterPhotoUrl,
          caption: 'Resolved repair photo uploaded by worker'
        }
      ] : [];

      const updated = await jobService.updateComplaint(id, {
        status,
        note,
        beforePhotos,
        afterPhotos
      });

      setJob(updated);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 4000);
    } catch (err) {
      alert(err.message || 'Failed to update complaint.');
    } finally {
      setSaving(false);
    }
  };

  // Simple file reader for photo uploads
  const handlePhotoUpload = (e, type) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (type === 'before') {
          setBeforePhotoUrl(event.target.result);
        } else {
          setAfterPhotoUrl(event.target.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  if (loading) {
    return <LoadingState message="Loading complaint details..." />;
  }

  // Access Denied / Error State
  if (error || !job) {
    return (
      <div style={{
        maxWidth: '560px',
        margin: '60px auto',
        backgroundColor: '#FFFFFF',
        borderRadius: '18px',
        border: '1.5px solid #FECACA',
        padding: '36px 28px',
        textAlign: 'center',
        boxShadow: '0 4px 14px rgba(220, 38, 38, 0.08)'
      }}>
        <div style={{
          width: '56px',
          height: '56px',
          borderRadius: '50%',
          backgroundColor: '#FEF2F2',
          color: '#DC2626',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: '16px'
        }}>
          <ShieldAlert size={28} />
        </div>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0F172A', margin: '0 0 8px 0' }}>
          Access Restricted
        </h2>
        <p style={{ fontSize: '0.88rem', color: '#64748B', margin: '0 0 24px 0', lineHeight: 1.5 }}>
          {error}
        </p>
        <button
          type="button"
          onClick={() => navigate('/')}
          style={{
            padding: '10px 24px',
            borderRadius: '20px',
            backgroundColor: '#2563EB',
            color: '#FFFFFF',
            border: 'none',
            fontSize: '0.88rem',
            fontWeight: 700,
            cursor: 'pointer'
          }}
        >
          Return to My Dashboard
        </button>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '780px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '20px' }}>
      
      {/* 1. Back Button */}
      <div>
        <button
          type="button"
          onClick={() => navigate('/')}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
            border: `1.5px solid ${isDark ? '#334155' : '#DBEAFE'}`,
            padding: '8px 18px',
            borderRadius: '20px',
            fontSize: '0.85rem',
            fontWeight: 700,
            color: isDark ? '#60A5FA' : '#2563EB',
            cursor: 'pointer',
            transition: 'all 0.15s ease'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = isDark ? '#334155' : '#EFF6FF';
            e.currentTarget.style.borderColor = '#2563EB';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = isDark ? '#1E293B' : '#FFFFFF';
            e.currentTarget.style.borderColor = isDark ? '#334155' : '#DBEAFE';
          }}
        >
          <ArrowLeft size={16} />
          <span>Back to Complaints</span>
        </button>
      </div>

      {/* 2. Success Alert */}
      {saveSuccess && (
        <div style={{
          backgroundColor: isDark ? 'rgba(5, 150, 105, 0.2)' : '#ECFDF5',
          border: `1.5px solid ${isDark ? '#064E3B' : '#A7F3D0'}`,
          borderRadius: '14px',
          padding: '14px 20px',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          color: isDark ? '#34D399' : '#065F46',
          fontSize: '0.9rem',
          fontWeight: 700
        }}>
          <CheckCircle2 size={20} color="#10B981" />
          <span>Complaint status and notes saved successfully!</span>
        </div>
      )}

      {/* 3. Main Complaint Details Card */}
      <div style={{
        backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
        borderRadius: '18px',
        border: `1.5px solid ${isDark ? '#334155' : '#DBEAFE'}`,
        boxShadow: isDark ? '0 2px 10px rgba(0, 0, 0, 0.3)' : '0 2px 8px rgba(0, 0, 0, 0.02)',
        padding: '28px 24px'
      }}>
        
        {/* Top Meta Header: ID, Badges */}
        <div style={{
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '12px',
          marginBottom: '16px'
        }}>
          <div>
            <div style={{
              display: 'inline-block',
              padding: '3px 10px',
              borderRadius: '8px',
              backgroundColor: isDark ? '#0F172A' : '#EFF6FF',
              color: isDark ? '#60A5FA' : '#2563EB',
              fontSize: '0.85rem',
              fontWeight: 800,
              fontFamily: 'monospace',
              marginBottom: '6px',
              border: `1px solid ${isDark ? '#334155' : '#DBEAFE'}`
            }}>
              {job.displayId || job.id}
            </div>
            <h1 style={{
              fontSize: '1.35rem',
              fontWeight: 800,
              color: isDark ? '#F8FAFC' : '#0F172A',
              margin: 0,
              lineHeight: 1.3
            }}>
              {job.complaintTitle}
            </h1>
          </div>

          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            {/* Priority Badge */}
            <span style={{
              padding: '4px 10px',
              borderRadius: '20px',
              fontSize: '0.75rem',
              fontWeight: 800,
              backgroundColor: job.priority === 'URGENT' 
                ? (isDark ? 'rgba(220, 38, 38, 0.2)' : '#FEE2E2') 
                : (isDark ? 'rgba(217, 119, 6, 0.2)' : '#FEF3C7'),
              color: job.priority === 'URGENT' ? '#EF4444' : '#F59E0B'
            }}>
              {job.priority} Priority
            </span>

            {/* Current Status Badge */}
            <span style={{
              padding: '4px 12px',
              borderRadius: '20px',
              fontSize: '0.75rem',
              fontWeight: 800,
              backgroundColor: 
                job.status === 'COMPLETED' ? (isDark ? 'rgba(5, 150, 105, 0.2)' : '#D1FAE5') :
                job.status === 'IN_PROGRESS' ? (isDark ? 'rgba(37, 99, 235, 0.2)' : '#DBEAFE') : 
                (isDark ? 'rgba(217, 119, 6, 0.2)' : '#FEF3C7'),
              color: 
                job.status === 'COMPLETED' ? (isDark ? '#34D399' : '#059669') :
                job.status === 'IN_PROGRESS' ? (isDark ? '#60A5FA' : '#1D4ED8') : 
                (isDark ? '#FBBF24' : '#D97706')
            }}>
              {job.status === 'ASSIGNED' ? 'Pending' : job.status.replace('_', ' ')}
            </span>
          </div>
        </div>

        {/* Location & Property Information */}
        <div style={{
          backgroundColor: isDark ? '#0F172A' : '#F8FAFC',
          borderRadius: '12px',
          border: `1px solid ${isDark ? '#334155' : '#E2E8F0'}`,
          padding: '14px 18px',
          marginBottom: '20px',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '12px'
        }}>
          <div>
            <div style={{ fontSize: '0.75rem', color: isDark ? '#94A3B8' : '#64748B', fontWeight: 600 }}>Location</div>
            <div style={{ fontSize: '0.9rem', fontWeight: 700, color: isDark ? '#F8FAFC' : '#0F172A', marginTop: '2px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <MapPin size={15} color="#3B82F6" />
              <span>{job.property?.name}</span>
            </div>
            {job.property?.unit && (
              <div style={{ fontSize: '0.78rem', color: isDark ? '#94A3B8' : '#475569', marginTop: '2px' }}>
                Unit: {job.property.unit} {job.property.tower ? `(${job.property.tower})` : ''}
              </div>
            )}
          </div>

          <div>
            <div style={{ fontSize: '0.75rem', color: isDark ? '#94A3B8' : '#64748B', fontWeight: 600 }}>Resident Contact</div>
            <div style={{ fontSize: '0.9rem', fontWeight: 700, color: isDark ? '#F8FAFC' : '#0F172A', marginTop: '2px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <User size={15} color="#3B82F6" />
              <span>{job.resident?.name || 'Resident'}</span>
            </div>
            {job.resident?.contactNumber && (
              <div style={{ fontSize: '0.78rem', color: isDark ? '#94A3B8' : '#475569', marginTop: '2px' }}>
                {job.resident.contactNumber}
              </div>
            )}
          </div>
        </div>

        {/* Resident's Complaint Description */}
        <div style={{ marginBottom: '24px' }}>
          <div style={{ fontSize: '0.8rem', fontWeight: 700, color: isDark ? '#CBD5E1' : '#334155', marginBottom: '6px' }}>
            Resident's Description
          </div>
          <div style={{
            backgroundColor: isDark ? '#0F172A' : '#EFF6FF',
            border: `1px solid ${isDark ? '#334155' : '#DBEAFE'}`,
            borderRadius: '12px',
            padding: '14px 18px',
            fontSize: '0.9rem',
            color: isDark ? '#E2E8F0' : '#1E293B',
            lineHeight: 1.5
          }}>
            {job.originalDescription || 'No description provided by resident.'}
          </div>
        </div>

        {/* =================================================== */}
        {/* UPDATE FORM: Status, Short Note, Photos, Save Button */}
        {/* =================================================== */}
        <form onSubmit={handleSave} style={{ borderTop: `1.5px solid ${isDark ? '#334155' : '#EFF6FF'}`, paddingTop: '20px' }}>
          
          <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: isDark ? '#F8FAFC' : '#0F172A', margin: '0 0 16px 0' }}>
            Update Complaint Status & Notes
          </h3>

          {/* 1. Status Dropdown */}
          <div style={{ marginBottom: '18px' }}>
            <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: isDark ? '#CBD5E1' : '#334155', marginBottom: '6px' }}>
              Select Status
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              style={{
                width: '100%',
                maxWidth: '300px',
                padding: '10px 14px',
                borderRadius: '10px',
                border: `1.5px solid ${isDark ? '#334155' : '#DBEAFE'}`,
                fontSize: '0.9rem',
                fontWeight: 600,
                color: isDark ? '#F8FAFC' : '#0F172A',
                backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
                outline: 'none',
                cursor: 'pointer'
              }}
            >
              <option value="ASSIGNED">Pending (Assigned)</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="COMPLETED">Completed</option>
            </select>
          </div>

          {/* 2. Short Work Note */}
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: isDark ? '#CBD5E1' : '#334155', marginBottom: '6px' }}>
              Work Note (Short update about repair or inspection)
            </label>
            <textarea
              rows={3}
              placeholder="e.g. Cleared line blockage, verified water pressure, tightened inlet valve..."
              value={note}
              onChange={(e) => setNote(e.target.value)}
              style={{
                width: '100%',
                padding: '12px 14px',
                borderRadius: '10px',
                border: `1.5px solid ${isDark ? '#334155' : '#DBEAFE'}`,
                fontSize: '0.88rem',
                color: isDark ? '#F8FAFC' : '#0F172A',
                backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
                outline: 'none',
                resize: 'vertical',
                fontFamily: 'inherit',
                lineHeight: 1.4
              }}
            />
          </div>

          {/* 3. Optional Photos (Before & After) */}
          <div style={{ marginBottom: '24px' }}>
            <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#334155', marginBottom: '8px' }}>
              Work Photos (Optional Before & After Proof)
            </label>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '14px' }}>
              {/* Before Photo */}
              <div style={{
                border: `1.5px dashed ${isDark ? '#334155' : '#DBEAFE'}`,
                borderRadius: '12px',
                padding: '14px',
                backgroundColor: isDark ? '#0F172A' : '#F8FAFC',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                textAlign: 'center'
              }}>
                <span style={{ fontSize: '0.78rem', fontWeight: 700, color: isDark ? '#94A3B8' : '#475569', marginBottom: '8px' }}>
                  Before Work Photo
                </span>

                {beforePhotoUrl ? (
                  <div style={{ position: 'relative', width: '100%' }}>
                    <img
                      src={beforePhotoUrl}
                      alt="Before repair"
                      style={{
                        width: '100%',
                        height: '140px',
                        objectFit: 'cover',
                        borderRadius: '8px'
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => setBeforePhotoUrl('')}
                      style={{
                        position: 'absolute',
                        top: '6px',
                        right: '6px',
                        backgroundColor: 'rgba(220, 38, 38, 0.9)',
                        color: '#FFFFFF',
                        border: 'none',
                        borderRadius: '50%',
                        width: '24px',
                        height: '24px',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                      title="Remove photo"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                ) : (
                  <label style={{
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '16px 0',
                    width: '100%'
                  }}>
                    <Camera size={26} color={isDark ? '#94A3B8' : '#64748B'} />
                    <span style={{ fontSize: '0.78rem', color: '#3B82F6', fontWeight: 700 }}>
                      + Upload Before Photo
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      style={{ display: 'none' }}
                      onChange={(e) => handlePhotoUpload(e, 'before')}
                    />
                  </label>
                )}
              </div>

              {/* After Photo */}
              <div style={{
                border: `1.5px dashed ${isDark ? '#334155' : '#DBEAFE'}`,
                borderRadius: '12px',
                padding: '14px',
                backgroundColor: isDark ? '#0F172A' : '#F8FAFC',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                textAlign: 'center'
              }}>
                <span style={{ fontSize: '0.78rem', fontWeight: 700, color: isDark ? '#94A3B8' : '#475569', marginBottom: '8px' }}>
                  After Work Photo
                </span>

                {afterPhotoUrl ? (
                  <div style={{ position: 'relative', width: '100%' }}>
                    <img
                      src={afterPhotoUrl}
                      alt="After repair"
                      style={{
                        width: '100%',
                        height: '140px',
                        objectFit: 'cover',
                        borderRadius: '8px'
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => setAfterPhotoUrl('')}
                      style={{
                        position: 'absolute',
                        top: '6px',
                        right: '6px',
                        backgroundColor: 'rgba(220, 38, 38, 0.9)',
                        color: '#FFFFFF',
                        border: 'none',
                        borderRadius: '50%',
                        width: '24px',
                        height: '24px',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                      title="Remove photo"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                ) : (
                  <label style={{
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '16px 0',
                    width: '100%'
                  }}>
                    <CheckCircle2 size={26} color="#059669" />
                    <span style={{ fontSize: '0.78rem', color: '#059669', fontWeight: 700 }}>
                      + Upload After Photo
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      style={{ display: 'none' }}
                      onChange={(e) => handlePhotoUpload(e, 'after')}
                    />
                  </label>
                )}
              </div>
            </div>
          </div>

          {/* 4. Action Buttons */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: '10px' }}>
            <button
              type="submit"
              disabled={saving}
              style={{
                padding: '12px 28px',
                borderRadius: '20px',
                backgroundColor: '#2563EB',
                color: '#FFFFFF',
                border: 'none',
                fontSize: '0.92rem',
                fontWeight: 700,
                cursor: saving ? 'wait' : 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                boxShadow: '0 4px 12px rgba(37, 99, 235, 0.25)',
                transition: 'all 0.15s ease'
              }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#1D4ED8'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#2563EB'}
            >
              <Save size={16} />
              <span>{saving ? 'Saving...' : 'Save Update'}</span>
            </button>

            <button
              type="button"
              onClick={() => navigate('/')}
              style={{
                padding: '12px 22px',
                borderRadius: '20px',
                backgroundColor: '#F1F5F9',
                color: '#475569',
                border: '1px solid #CBD5E1',
                fontSize: '0.88rem',
                fontWeight: 600,
                cursor: 'pointer'
              }}
            >
              Cancel
            </button>
          </div>

        </form>

      </div>

    </div>
  );
}
