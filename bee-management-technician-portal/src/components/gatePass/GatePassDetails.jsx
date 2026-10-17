import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ShieldCheck, 
  ShieldAlert, 
  ShieldX, 
  ShieldQuestion, 
  Eye, 
  Download, 
  MessageSquare, 
  Clock, 
  AlertTriangle 
} from 'lucide-react';
import GatePassBadge from '../common/GatePassBadge';
import GatePassModal from './GatePassModal';
import { gatePassService } from '../../services/gatePassService';

export default function GatePassDetails({ gatePassId, jobId }) {
  const [passData, setPassData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    async function loadPass() {
      setLoading(true);
      try {
        let pass = null;
        if (gatePassId) {
          pass = await gatePassService.getGatePass(gatePassId);
        } else if (jobId) {
          pass = await gatePassService.getGatePassByJobId(jobId);
        }
        setPassData(pass);
      } catch (err) {
        console.warn('Error fetching gate pass:', err);
      } finally {
        setLoading(false);
      }
    }
    loadPass();
  }, [gatePassId, jobId]);

  const handleDownloadPdf = () => {
    if (passData) {
      gatePassService.downloadGatePassPdf(passData);
    }
  };

  if (loading) {
    return (
      <div className="card" style={{ marginBottom: 'var(--space-4)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-xs)' }}>
          <div className="spinner" style={{ width: 16, height: 16, marginBottom: 0 }}></div>
          <span>Retrieving property access gate pass status...</span>
        </div>
      </div>
    );
  }

  // State: Pass Not Available
  if (!passData) {
    return (
      <div className="card" style={{ marginBottom: 'var(--space-4)', borderLeft: '4px solid var(--color-border)' }}>
        <div className="card-header" style={{ borderBottom: 'none', marginBottom: 0, paddingBottom: 0 }}>
          <div className="card-title">
            <ShieldQuestion size={18} style={{ color: 'var(--color-text-muted)' }} />
            <span>Section B — Gate Pass & Property Access</span>
          </div>
          <GatePassBadge status="UNAVAILABLE" />
        </div>
        <div style={{ padding: 'var(--space-3) 0 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-primary)', fontWeight: 500 }}>
              Gate Pass Not Available
            </p>
            <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)', marginTop: '2px' }}>
              No gate pass has been attached to this job allocation. If this property requires security clearance to enter, contact your supervisor.
            </p>
          </div>
          <button 
            type="button" 
            className="btn-secondary btn-sm"
            onClick={() => navigate(`/jobs/${jobId}/message-supervisor`)}
          >
            <MessageSquare size={14} />
            <span>Contact Supervisor</span>
          </button>
        </div>
      </div>
    );
  }

  const isExpired = passData.status === 'EXPIRED';
  const isRevoked = passData.status === 'REVOKED';
  const isValid = passData.status === 'VALID' || passData.status === 'AVAILABLE';

  return (
    <div 
      className="card gatepass-box" 
      style={{ 
        marginBottom: 'var(--space-4)',
        borderColor: isExpired ? 'var(--color-warning-border)' : isRevoked ? 'var(--color-error-border)' : 'var(--color-border)'
      }}
    >
      <div className="card-header">
        <div className="card-title">
          {isValid ? (
            <ShieldCheck size={18} style={{ color: 'var(--color-primary)' }} />
          ) : isExpired ? (
            <ShieldAlert size={18} style={{ color: 'var(--color-warning)' }} />
          ) : (
            <ShieldX size={18} style={{ color: 'var(--color-error)' }} />
          )}
          <span>Section B — Gate Pass & Property Access</span>
        </div>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <GatePassBadge status={passData.status} />
        </div>
      </div>

      {/* Warning Alert if Expired or Revoked */}
      {(isExpired || isRevoked) && (
        <div style={{
          background: isExpired ? 'var(--color-warning-bg)' : 'var(--color-error-bg)',
          border: `1px solid ${isExpired ? 'var(--color-warning-border)' : 'var(--color-error-border)'}`,
          borderRadius: 'var(--radius-sm)',
          padding: '8px 12px',
          marginBottom: '14px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '8px',
          flexWrap: 'wrap'
        }}>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <AlertTriangle size={16} style={{ color: isExpired ? 'var(--color-warning-text)' : 'var(--color-error-text)', flexShrink: 0 }} />
            <span style={{ fontSize: 'var(--font-size-xs)', color: isExpired ? 'var(--color-warning-text)' : 'var(--color-error-text)', fontWeight: 500 }}>
              {isExpired ? 'This gate pass expired. Contact supervisor to request immediate re-issuance.' : 'This pass was revoked by property authority. Do not attempt access.'}
            </span>
          </div>
          <button
            type="button"
            className="btn-outline btn-sm"
            style={{ fontSize: '0.72rem', padding: '2px 8px' }}
            onClick={() => navigate(`/jobs/${jobId}/message-supervisor`)}
          >
            <MessageSquare size={12} />
            <span>Message Supervisor</span>
          </button>
        </div>
      )}

      <div className="gatepass-grid">
        <div className="detail-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))' }}>
          <div className="detail-item">
            <span className="detail-label">Gate Pass Number</span>
            <span className="detail-value" style={{ fontFamily: 'monospace', color: 'var(--color-primary)' }}>
              {passData.gatePassNumber}
            </span>
          </div>

          <div className="detail-item">
            <span className="detail-label">Authorized Technician</span>
            <span className="detail-value">{passData.technicianName}</span>
          </div>

          <div className="detail-item">
            <span className="detail-label">Access Gate</span>
            <span className="detail-value">{passData.accessGate || 'Service Entry'}</span>
          </div>

          <div className="detail-item">
            <span className="detail-label">Valid Window</span>
            <span className="detail-value" style={{ fontSize: 'var(--font-size-xs)' }}>
              {new Date(passData.validFrom).toLocaleDateString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })} – {new Date(passData.validUntil).toLocaleDateString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>

          <div className="detail-item" style={{ gridColumn: '1 / -1' }}>
            <span className="detail-label">Pass Purpose</span>
            <span className="detail-value">{passData.purpose}</span>
          </div>

          <div className="detail-item" style={{ gridColumn: '1 / -1' }}>
            <span className="detail-label">Security & Access Instructions</span>
            <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)', margin: 0, lineHeight: 1.4 }}>
              {passData.accessInstructions}
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: 'var(--space-2)' }}>
          <div style={{ display: 'flex', gap: '8px', width: '100%' }}>
            <button
              type="button"
              className="btn-secondary btn-sm"
              style={{ flex: 1 }}
              onClick={() => setShowModal(true)}
            >
              <Eye size={14} />
              <span>View Pass</span>
            </button>
            <button
              type="button"
              className="btn-primary btn-sm"
              style={{ flex: 1 }}
              onClick={handleDownloadPdf}
            >
              <Download size={14} />
              <span>PDF</span>
            </button>
          </div>

          <span style={{ fontSize: '0.68rem', color: 'var(--color-text-muted)', textAlign: 'center' }}>
            Displaying pass does not guarantee entry. Property security verification required at gate.
          </span>
        </div>
      </div>

      <GatePassModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        passData={passData}
      />
    </div>
  );
}
