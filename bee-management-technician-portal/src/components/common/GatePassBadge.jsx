import React from 'react';
import { ShieldCheck, ShieldAlert, ShieldX, ShieldQuestion } from 'lucide-react';
import { MOCK_GATE_PASSES } from '../../data/mockGatePasses';

export default function GatePassBadge({ gatePassId, status = null }) {
  // If status is not directly supplied, look up from pass data
  let effectiveStatus = status;

  if (!effectiveStatus) {
    if (!gatePassId) {
      effectiveStatus = 'UNAVAILABLE';
    } else if (MOCK_GATE_PASSES[gatePassId]) {
      effectiveStatus = MOCK_GATE_PASSES[gatePassId].status;
    } else {
      effectiveStatus = 'AVAILABLE';
    }
  }

  const normalized = (effectiveStatus || 'UNAVAILABLE').toUpperCase();

  switch (normalized) {
    case 'VALID':
    case 'AVAILABLE':
      return (
        <span className="badge badge-gatepass-available" title="Valid gate pass is issued and linked">
          <ShieldCheck size={12} />
          <span>Pass Available</span>
        </span>
      );

    case 'EXPIRED':
      return (
        <span className="badge badge-gatepass-expired" title="Gate pass validity period has ended">
          <ShieldAlert size={12} />
          <span>Pass Expired</span>
        </span>
      );

    case 'REVOKED':
      return (
        <span className="badge badge-gatepass-revoked" title="Gate pass was revoked by security/agency">
          <ShieldX size={12} />
          <span>Pass Revoked</span>
        </span>
      );

    case 'NOT_AVAILABLE':
    case 'UNAVAILABLE':
    default:
      return (
        <span className="badge badge-gatepass-not-available" title="No gate pass currently linked to this job">
          <ShieldQuestion size={12} />
          <span>Pass Not Available</span>
        </span>
      );
  }
}
