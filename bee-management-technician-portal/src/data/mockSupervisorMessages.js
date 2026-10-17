// Development Mock Supervisor Messages
// Facilitates technician requesting assistance without canceling the assignment

export const MOCK_SUPERVISOR_MESSAGES = [
  {
    id: 'msg-thread-1',
    jobId: 'JOB-100236',
    reason: 'Tools or parts unavailable',
    initialMessage: 'The kitchen distribution board breaker has suffered an internal mechanical latch breakdown. Needs a specialized 32A Type C RCBO breaker (Schneider Acti9). Not currently stocked in our truck kit. Requesting priority warehouse requisition.',
    status: 'RESPONDED', // SENT, UNDER_REVIEW, RESPONDED, RESOLVED
    createdAt: '2026-10-16T12:35:00.000Z',
    technicianName: 'Raju Kumar',
    supervisorName: 'David Vance',
    nextAvailableDate: '2026-10-18T09:00:00.000Z',
    messages: [
      {
        id: 'm-1',
        senderRole: 'TECHNICIAN',
        senderName: 'Raju Kumar',
        text: 'The kitchen distribution board breaker has suffered an internal mechanical latch breakdown. Needs a specialized 32A Type C RCBO breaker (Schneider Acti9). Not currently stocked in our truck kit. Requesting priority warehouse requisition.',
        timestamp: '2026-10-16T12:35:00.000Z'
      },
      {
        id: 'm-2',
        senderRole: 'SUPERVISOR',
        senderName: 'David Vance',
        text: 'Requisition approved. Stock order PO-8821 dispatched from Central Hub. The part should reach Oakwood security gate by tomorrow morning. I will also renew your gate pass.',
        timestamp: '2026-10-16T15:45:00.000Z'
      }
    ]
  }
];
