// Gate Pass Service
// Fetches issued gate passes from the live REST API and generates printable pass PDFs

import { api } from './apiClient';

function normalizeGatePass(raw, fallbackJobId = '') {
  if (!raw) return null;
  const pass = raw.gatePass || raw.issuedPass || raw;
  const rawStatus = String(pass.status || 'UNAVAILABLE').toUpperCase();
  const status = rawStatus === 'ACTIVE' ? 'VALID' : rawStatus;

  return {
    id: pass.publicId || pass.id || pass._id || '',
    gatePassNumber: pass.publicId || pass.gatePassNumber || pass.id || '',
    linkedJobId: pass.assignmentPublicId || pass.assignmentId || pass.jobId || pass.linkedJobId || pass.workOrderId || fallbackJobId,
    propertyName: pass.propertyName || pass.property?.apartmentName || pass.property?.name || 'Assigned Property',
    propertyAddress: pass.propertyAddress || pass.property?.address || '',
    technicianName: pass.technicianName || pass.visitor?.name || api.getUser()?.name || 'Assigned Technician',
    technicianPhone: pass.technicianPhone || pass.visitor?.phone || api.getUser()?.phone || '',
    purpose: pass.purpose || pass.visitor?.purpose || 'Scheduled Field Service Entry',
    validFrom: pass.validFrom || pass.createdAt || new Date().toISOString(),
    validUntil: pass.validUntil || new Date().toISOString(),
    accessGate: pass.accessGate || pass.gateId || 'Service Entry Gate',
    accessInstructions: pass.accessInstructions || 'Present gate pass QR token or OTP to security personnel at entry.',
    issuingAuthority: pass.issuingAuthority || 'BEE Property Security Operations',
    status,
    rawStatus,
    otp: pass.otp || '',
    barcode: pass.token || pass.barcode || pass.publicId || '',
    qrPayload: pass.qrPayload || pass.token || pass.publicId || ''
  };
}

export const gatePassService = {
  async getGatePass(passId) {
    if (!passId) return null;

    try {
      const res = await api.get(`/gate-passes/${encodeURIComponent(passId)}`);
      if (res?.success && res?.data) {
        return normalizeGatePass(res.data);
      }
      return null;
    } catch (e) {
      if (e.message?.toLowerCase().includes('not found') || e.message?.includes('404')) {
        return null;
      }
      console.warn(`Failed to fetch gate pass ${passId}:`, e.message);
      return null;
    }
  },

  async getGatePassByJobId(jobId) {
    if (!jobId) return null;

    try {
      const res = await api.get(`/technician/jobs/${encodeURIComponent(jobId)}/gate-pass`);
      if (res?.success && res?.data) {
        return normalizeGatePass(res.data, jobId);
      }
      return null;
    } catch (e) {
      if (e.message?.toLowerCase().includes('not found') || e.message?.includes('404')) {
        return null;
      }
      console.warn(`Failed to fetch gate pass for job ${jobId}:`, e.message);
      return null;
    }
  },

  async downloadGatePassPdf(passData) {
    if (!passData) {
      throw new Error('No gate pass data available to download.');
    }

    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert('Pop-up blocked. Please allow pop-ups to download or print the Gate Pass PDF.');
      return;
    }

    const validFromStr = passData.validFrom ? new Date(passData.validFrom).toLocaleString() : 'N/A';
    const validUntilStr = passData.validUntil ? new Date(passData.validUntil).toLocaleString() : 'N/A';

    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>GATE PASS - ${passData.gatePassNumber}</title>
        <style>
          @page { size: A4 portrait; margin: 15mm; }
          body {
            font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
            color: #0F172A;
            background: #ffffff;
            margin: 0;
            padding: 20px;
          }
          .pass-container {
            border: 2px solid #2563EB;
            border-radius: 12px;
            padding: 30px;
            max-width: 650px;
            margin: 0 auto;
            position: relative;
            box-shadow: 0 4px 12px rgba(0,0,0,0.08);
          }
          .header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            border-bottom: 2px solid #DBEAFE;
            padding-bottom: 20px;
            margin-bottom: 20px;
          }
          .logo-text {
            font-size: 22px;
            font-weight: bold;
            color: #2563EB;
            letter-spacing: -0.5px;
          }
          .badge-status {
            padding: 6px 14px;
            border-radius: 6px;
            font-size: 13px;
            font-weight: bold;
            text-transform: uppercase;
            background: ${passData.status === 'VALID' ? '#DCFCE7' : passData.status === 'EXPIRED' ? '#FEF3C7' : '#FEE2E2'};
            color: ${passData.status === 'VALID' ? '#15803D' : passData.status === 'EXPIRED' ? '#B45309' : '#B91C1C'};
            border: 1px solid ${passData.status === 'VALID' ? '#BBF7D0' : passData.status === 'EXPIRED' ? '#FDE68A' : '#FECACA'};
          }
          .pass-id {
            font-size: 16px;
            font-weight: bold;
            color: #64748B;
            margin-top: 4px;
          }
          .grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 16px;
            margin-bottom: 20px;
          }
          .field {
            display: flex;
            flex-direction: column;
          }
          .label {
            font-size: 11px;
            color: #64748B;
            font-weight: 600;
            text-transform: uppercase;
            margin-bottom: 4px;
          }
          .value {
            font-size: 14px;
            color: #0F172A;
            font-weight: 500;
          }
          .notice-box {
            background: #EFF6FF;
            border: 1px solid #DBEAFE;
            border-radius: 8px;
            padding: 14px;
            margin-top: 15px;
            font-size: 12px;
            color: #1E40AF;
            line-height: 1.4;
          }
          .security-footer {
            margin-top: 30px;
            border-top: 1px dashed #CBD5E1;
            padding-top: 15px;
            display: flex;
            justify-content: space-between;
            align-items: center;
            font-size: 11px;
            color: #64748B;
          }
          .qr-placeholder {
            width: 90px;
            height: 90px;
            border: 1px solid #CBD5E1;
            display: flex;
            align-items: center;
            justify-content: center;
            background: #F8FAFC;
            font-size: 10px;
            text-align: center;
            padding: 4px;
          }
          @media print {
            body { padding: 0; }
            .no-print { display: none; }
          }
        </style>
      </head>
      <body>
        <div class="pass-container">
          <div class="header">
            <div>
              <div class="logo-text">BEE MANAGEMENT</div>
              <div class="pass-id">OFFICIAL SERVICE ENTRY GATE PASS</div>
            </div>
            <div class="badge-status">${passData.status}</div>
          </div>

          <div class="grid">
            <div class="field">
              <span class="label">Pass Number</span>
              <span class="value" style="font-family: monospace; font-size: 16px; font-weight: bold; color: #2563EB;">${passData.gatePassNumber}</span>
            </div>
            <div class="field">
              <span class="label">Linked Job ID</span>
              <span class="value" style="font-family: monospace;">${passData.linkedJobId || 'N/A'}</span>
            </div>
            <div class="field">
              <span class="label">Authorized Technician</span>
              <span class="value">${passData.technicianName}${passData.technicianPhone ? ` (${passData.technicianPhone})` : ''}</span>
            </div>
            <div class="field">
              <span class="label">Issuing Authority</span>
              <span class="value">${passData.issuingAuthority || 'Property Security Division'}</span>
            </div>
            <div class="field">
              <span class="label">Destination Property</span>
              <span class="value">${passData.propertyName}</span>
            </div>
            <div class="field">
              <span class="label">Authorized Access Gate</span>
              <span class="value">${passData.accessGate || 'Service Entry Gate'}</span>
            </div>
            <div class="field">
              <span class="label">Valid From</span>
              <span class="value">${validFromStr}</span>
            </div>
            <div class="field">
              <span class="label">Valid Until</span>
              <span class="value">${validUntilStr}</span>
            </div>
            ${passData.otp ? `
            <div class="field">
              <span class="label">Gate Entry OTP</span>
              <span class="value" style="font-family: monospace; font-size: 16px; font-weight: bold;">${passData.otp}</span>
            </div>` : ''}
          </div>

          <div class="field" style="margin-bottom: 15px;">
            <span class="label">Work Purpose</span>
            <span class="value">${passData.purpose}</span>
          </div>

          <div class="notice-box">
            <strong>Access Instructions:</strong><br />
            ${passData.accessInstructions}
          </div>

          <div class="security-footer">
            <div>
              <div>Security Verification Token: <code>${passData.barcode || passData.gatePassNumber}</code></div>
              <div style="margin-top: 4px;">Issued automatically via BEE Property Management Portal.</div>
            </div>
            <div class="qr-placeholder">
              <svg viewBox="0 0 100 100" width="80" height="80">
                <rect width="100" height="100" fill="#fff"/>
                <path d="M10 10h30v30h-30zM15 15v20h20v-20zM60 10h30v30h-30zM65 15v20h20v-20zM10 60h30v30h-30zM15 65v20h20v-20zM22 22h6v6h-6zM72 22h6v6h-6zM22 72h6v6h-6zM55 55h10v10h-10zM75 55h15v10h-15zM55 75h10v15h-10zM75 75h15v15h-15z" fill="#000"/>
              </svg>
            </div>
          </div>
        </div>
        <script>
          window.onload = function() {
            setTimeout(function() {
              window.print();
            }, 500);
          };
        </script>
      </body>
      </html>
    `;

    printWindow.document.open();
    printWindow.document.write(htmlContent);
    printWindow.document.close();
  }
};
