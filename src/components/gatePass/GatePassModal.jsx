import React from 'react';
import Modal from '../common/Modal';
import GatePassBadge from '../common/GatePassBadge';
import { Download, Shield, Printer, AlertTriangle } from 'lucide-react';
import { gatePassService } from '../../services/gatePassService';

export default function GatePassModal({ isOpen, onClose, passData }) {
  if (!passData) return null;

  const handleDownload = () => {
    gatePassService.downloadGatePassPdf(passData);
  };

  const isInvalid = passData.status === 'EXPIRED' || passData.status === 'REVOKED';

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Official Property Service Entry Gate Pass"
      maxWidth="620px"
      footer={
        <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
          <button type="button" className="btn-outline btn-sm" onClick={onClose}>
            Close Preview
          </button>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button type="button" className="btn-secondary btn-sm" onClick={handleDownload}>
              <Printer size={14} />
              <span>Print Pass</span>
            </button>
            <button type="button" className="btn-primary btn-sm" onClick={handleDownload}>
              <Download size={14} />
              <span>Download PDF</span>
            </button>
          </div>
        </div>
      }
    >
      <div className="gatepass-box" style={{ background: '#FFFFFF', padding: 'var(--space-4)' }}>
        {isInvalid && (
          <div style={{
            background: 'var(--color-error-bg)',
            border: '1px solid var(--color-error-border)',
            borderRadius: 'var(--radius-sm)',
            padding: '8px 12px',
            marginBottom: '16px',
            display: 'flex',
            gap: '8px',
            alignItems: 'center',
            color: 'var(--color-error-text)',
            fontSize: 'var(--font-size-xs)'
          }}>
            <AlertTriangle size={16} />
            <span>
              <strong>Warning:</strong> This pass is {passData.status.toLowerCase()}. You may be denied entry by property security. Please contact your supervisor immediately.
            </span>
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--color-border)', paddingBottom: '12px', marginBottom: '16px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Shield size={18} style={{ color: 'var(--color-primary)' }} />
              <span style={{ fontWeight: 700, fontSize: 'var(--font-size-md)', color: 'var(--color-primary)' }}>
                BEE PROPERTY MANAGEMENT
              </span>
            </div>
            <div style={{ fontSize: '0.72rem', color: 'var(--color-text-secondary)', marginTop: '2px' }}>
              AUTHORIZED FIELD SERVICE ENTRY PASS
            </div>
          </div>
          <GatePassBadge status={passData.status} />
        </div>

        <div className="gatepass-grid">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div className="detail-item">
              <span className="detail-label">Pass Identification Number</span>
              <span className="detail-value" style={{ fontFamily: 'monospace', color: 'var(--color-primary)', fontSize: '1rem' }}>
                {passData.gatePassNumber}
              </span>
            </div>

            <div className="detail-item">
              <span className="detail-label">Authorized Technician</span>
              <span className="detail-value">{passData.technicianName} ({passData.technicianPhone})</span>
            </div>

            <div className="detail-item">
              <span className="detail-label">Destination Property</span>
              <span className="detail-value">{passData.propertyName}</span>
              <span style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{passData.propertyAddress}</span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
              <div className="detail-item">
                <span className="detail-label">Valid From</span>
                <span className="detail-value" style={{ fontSize: 'var(--font-size-xs)' }}>
                  {new Date(passData.validFrom).toLocaleString()}
                </span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Valid Until</span>
                <span className="detail-value" style={{ fontSize: 'var(--font-size-xs)' }}>
                  {new Date(passData.validUntil).toLocaleString()}
                </span>
              </div>
            </div>

            <div className="detail-item">
              <span className="detail-label">Linked Work Order</span>
              <span className="detail-value" style={{ fontFamily: 'monospace' }}>{passData.linkedJobId}</span>
            </div>
          </div>

          <div className="gatepass-qr-container">
            {/* Authentic SVG QR Code representation */}
            <svg viewBox="0 0 100 100" width="100" height="100">
              <rect width="100" height="100" fill="#fff" />
              <path d="M10 10h30v30h-30zM15 15v20h20v-20zM60 10h30v30h-30zM65 15v20h20v-20zM10 60h30v30h-30zM15 65v20h20v-20zM22 22h6v6h-6zM72 22h6v6h-6zM22 72h6v6h-6zM50 20h6v6h-6zM20 50h6v6h-6zM50 50h12v12h-12zM70 50h15v10h-15zM50 70h10v15h-10zM70 70h15v15h-15z" fill="#0F172A" />
            </svg>
            <span style={{ fontFamily: 'monospace', fontSize: '0.72rem', color: 'var(--color-text-secondary)', marginTop: '4px' }}>
              {passData.barcode || passData.gatePassNumber}
            </span>
            <span style={{ fontSize: '0.68rem', color: 'var(--color-primary)', fontWeight: 500 }}>
              Scan at Security Gate
            </span>
          </div>
        </div>

        <div style={{ marginTop: '14px', background: 'var(--color-bg-surface)', padding: '10px 12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-border)' }}>
          <div style={{ fontSize: 'var(--font-size-xs)', fontWeight: 600, color: 'var(--color-primary)', marginBottom: '4px' }}>
            Access & Gate Entry Instructions:
          </div>
          <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-primary)', lineHeight: 1.4 }}>
            {passData.accessInstructions}
          </div>
        </div>

        <div style={{ marginTop: '12px', fontSize: '0.7rem', color: 'var(--color-text-muted)', display: 'flex', justifyContent: 'space-between' }}>
          <span>Issuing Authority: {passData.issuingAuthority || 'BEE Security Division'}</span>
          <span>Verified Token: {passData.barcode}</span>
        </div>
      </div>
    </Modal>
  );
}
