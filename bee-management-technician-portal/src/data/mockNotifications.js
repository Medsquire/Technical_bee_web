// Development Mock Notifications
// Linked to real job IDs and supervisor actions

export const MOCK_NOTIFICATIONS = [
  {
    id: 'notif-1',
    type: 'JOB_ASSIGNED', // JOB_ASSIGNED, GATE_PASS_ISSUED, GATE_PASS_REVOKED, SUPERVISOR_REPLY, VERIFICATION_RESULT, DEADLINE_ALERT, HOLD_UPDATE
    title: 'New Urgent Job Assignment',
    message: 'You have been assigned to JOB-100234: "Severe Bathroom Drain Blockage" at Greenview Residences Flat 402.',
    jobId: 'JOB-100234',
    read: false,
    createdAt: '2026-10-17T07:30:00.000Z'
  },
  {
    id: 'notif-2',
    type: 'GATE_PASS_ISSUED',
    title: 'Gate Pass Activated',
    message: 'Gate Pass GP-2026-0891 has been issued for JOB-100234 at Greenview Residences Gate 2.',
    jobId: 'JOB-100234',
    gatePassId: 'GP-2026-0891',
    read: false,
    createdAt: '2026-10-17T07:32:00.000Z'
  },
  {
    id: 'notif-3',
    type: 'SUPERVISOR_REPLY',
    title: 'Supervisor Response',
    message: 'Supervisor David Vance responded regarding JOB-100236: "32A RCBO part is approved and dispatched from warehouse."',
    jobId: 'JOB-100236',
    read: false,
    createdAt: '2026-10-16T15:45:00.000Z'
  },
  {
    id: 'notif-4',
    type: 'VERIFICATION_RESULT',
    title: 'Verification Rework Required',
    message: 'JOB-100239: Inspection found valve weeping resumed. Full cartridge replacement required.',
    jobId: 'JOB-100239',
    read: true,
    createdAt: '2026-10-12T16:05:00.000Z'
  },
  {
    id: 'notif-5',
    type: 'GATE_PASS_REVOKED',
    title: 'Gate Pass Revoked',
    message: 'Gate pass GP-2026-0875 for Lakeside Villas has been revoked due to community blackout.',
    jobId: 'JOB-100237',
    gatePassId: 'GP-2026-0875',
    read: true,
    createdAt: '2026-10-15T09:00:00.000Z'
  },
  {
    id: 'notif-6',
    type: 'DEADLINE_ALERT',
    title: 'Upcoming Deadline Warning',
    message: 'JOB-100235 at Skyline Heights has an SLA target deadline today at 6:00 PM.',
    jobId: 'JOB-100235',
    read: true,
    createdAt: '2026-10-17T08:00:00.000Z'
  }
];
