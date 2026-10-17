// Development Mock Gate Passes Data
// Linked to actual job allocations

export const MOCK_GATE_PASSES = {
  'GP-2026-0891': {
    id: 'GP-2026-0891',
    gatePassNumber: 'GP-2026-0891',
    linkedJobId: 'JOB-100234',
    propertyName: 'Greenview Residences',
    propertyAddress: '100 Main Street, Cyber District, Austin, TX',
    technicianName: 'Raju Kumar',
    technicianPhone: '+1-555-0142',
    purpose: 'Urgent Plumbing Repair - Bathroom Drain Overflow (Unit 402)',
    validFrom: '2026-10-17T08:00:00.000Z',
    validUntil: '2026-10-17T20:00:00.000Z',
    accessGate: 'Gate 2 (Service Entrance)',
    accessInstructions: 'Authorized access via Gate 2 Service Entry. Heavy equipment inspection mandatory at guard booth. Vehicle parking permitted at Service Bay #4.',
    issuingAuthority: 'Greenview Security Operations & BEE Property Management',
    status: 'VALID', // VALID | EXPIRED | REVOKED | PENDING | UNAVAILABLE
    barcode: 'GP98127391823',
    qrPayload: 'https://bee-property.com/verify-pass?id=GP-2026-0891&token=sec_98127391823&valid=20261017'
  },
  'GP-2026-0892': {
    id: 'GP-2026-0892',
    gatePassNumber: 'GP-2026-0892',
    linkedJobId: 'JOB-100235',
    propertyName: 'Skyline Heights',
    propertyAddress: '450 North Boulevard, Downtown, Austin, TX',
    technicianName: 'Raju Kumar',
    technicianPhone: '+1-555-0142',
    purpose: 'HVAC Air Handler Compressor Malfunction Inspection (Unit 12B)',
    validFrom: '2026-10-17T09:00:00.000Z',
    validUntil: '2026-10-17T18:00:00.000Z',
    accessGate: 'Main Security Gate & Freight Elevator 3',
    accessInstructions: 'Show digital or printed pass to Desk Security for RFID key card activation.',
    issuingAuthority: 'Skyline Community Association Security Office',
    status: 'VALID',
    barcode: 'GP98127391824',
    qrPayload: 'https://bee-property.com/verify-pass?id=GP-2026-0892&token=sec_98127391824&valid=20261017'
  },
  'GP-2026-0880': {
    id: 'GP-2026-0880',
    gatePassNumber: 'GP-2026-0880',
    linkedJobId: 'JOB-100236',
    propertyName: 'Oakwood Gardens',
    propertyAddress: '78 Pine Road, Westside, Austin, TX',
    technicianName: 'Raju Kumar',
    technicianPhone: '+1-555-0142',
    purpose: 'Electrical Distribution Board Tripping Check (Unit 3A)',
    validFrom: '2026-10-16T08:00:00.000Z',
    validUntil: '2026-10-16T18:00:00.000Z',
    accessGate: 'Gate 1 Visitor Entrance',
    accessInstructions: 'Pass expired on October 16. Re-issuance required before entering property.',
    issuingAuthority: 'Oakwood Facility Directorate',
    status: 'EXPIRED',
    barcode: 'GP98127391820',
    qrPayload: 'https://bee-property.com/verify-pass?id=GP-2026-0880&token=sec_98127391820&expired=true'
  },
  'GP-2026-0875': {
    id: 'GP-2026-0875',
    gatePassNumber: 'GP-2026-0875',
    linkedJobId: 'JOB-100237',
    propertyName: 'Lakeside Villas',
    propertyAddress: '12 Shoreline Way, Lakeside, Austin, TX',
    technicianName: 'Raju Kumar',
    technicianPhone: '+1-555-0142',
    purpose: 'Water Heater Element Replacement (Villa 9)',
    validFrom: '2026-10-15T10:00:00.000Z',
    validUntil: '2026-10-15T18:00:00.000Z',
    accessGate: 'North Gate Security',
    accessInstructions: 'This pass has been revoked due to community electrical maintenance blackout.',
    issuingAuthority: 'Lakeside Community Management',
    status: 'REVOKED',
    barcode: 'GP98127391815',
    qrPayload: 'https://bee-property.com/verify-pass?id=GP-2026-0875&revoked=true'
  }
};
