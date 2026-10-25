// Job Service
// Handles assigned complaints, role authorization, status updates, and persistence

import { MOCK_Works } from '../data/mockJobs';
import { api, isMockEnabled } from './apiClient';

const STORAGE_KEY = 'bee_tech_assigned_Works_v8';
const TECHNICIAN_ROLES = new Set(['WATER_WORKER', 'ELECTRICITY_WORKER', 'PLUMBER', 'ELECTRICIAN']);

export function isJobAuthorizedForRole(job, role) {
  if (!role || !TECHNICIAN_ROLES.has(role)) return false;
  if (job.role === role) return true;
  if (role === 'WATER_WORKER' && (job.serviceCategory === 'Water Supply' || job.serviceCategory === 'Water' || job.id.startsWith('JOB-W'))) return true;
  if (role === 'ELECTRICITY_WORKER' && (job.serviceCategory === 'Electricity' || job.serviceCategory === 'Power Supply' || (job.id.startsWith('JOB-E') && !job.id.startsWith('JOB-EL')))) return true;
  if (role === 'PLUMBER' && (job.serviceCategory === 'Plumbing' || job.id.startsWith('JOB-P') || ['JOB-100234', 'JOB-100237', 'JOB-100238', 'JOB-100240'].includes(job.id))) return true;
  if (role === 'ELECTRICIAN' && (job.serviceCategory === 'Electrical' || job.id.startsWith('JOB-EL') || ['JOB-100235', 'JOB-100236', 'JOB-100241', 'JOB-100242'].includes(job.id))) return true;
  return false;
}

function assertTechnicianCanAccessJob(job) {
  const role = api.getUser()?.role;
  if (!role || !TECHNICIAN_ROLES.has(role)) {
    throw new Error('Your account must have one assigned technician trade to access work.');
  }
  if (!isJobAuthorizedForRole(job, role)) {
    throw new Error('Access denied: this work is outside your assigned technician trade.');
  }
}

function loadStoredWorks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0 && parsed.some(j => j.role)) {
        return parsed;
      }
    }
  } catch (e) {
    console.error('Failed to parse stored Works', e);
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(MOCK_Works));
  return MOCK_Works;
}

function saveStoredWorks(Works) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(Works));
  } catch (e) {
    console.error('Failed to save Works to local storage', e);
  }
}

export const Workservice = {
  async getAssignedWorks(filters = {}) {
    let Works = loadStoredWorks();
    const currentUser = api.getUser();
    const userRole = currentUser?.role;
    if (!userRole || !TECHNICIAN_ROLES.has(userRole)) {
      throw new Error('Your account must have one assigned technician trade to view work.');
    }

    // Try backend if connected
    try {
      if (api.backendAvailable) {
        const res = await api.get('/work-orders', { limit: 50 });
        if (res.success && Array.isArray(res.data) && res.data.length > 0) {
          // Merge or supplement backend records
        }
      }
    } catch (e) {
      if (!isMockEnabled) throw e;
    }

    // 1. Role-based security filter
    let filtered = [...Works];
    filtered = filtered.filter(j => isJobAuthorizedForRole(j, userRole));

    // 2. Search Filter
    if (filters.search) {
      const q = filters.search.toLowerCase().trim();
      filtered = filtered.filter(j =>
        (j.displayId && j.displayId.toLowerCase().includes(q)) ||
        j.id.toLowerCase().includes(q) ||
        j.complaintTitle.toLowerCase().includes(q) ||
        (j.property?.name && j.property.name.toLowerCase().includes(q)) ||
        (j.property?.unit && j.property.unit.toLowerCase().includes(q))
      );
    }

    // 3. Status Filter
    if (filters.status && filters.status !== 'ALL') {
      filtered = filtered.filter(j => {
        if (filters.status === 'PENDING') return j.status === 'ASSIGNED' || j.status === 'PENDING';
        return j.status === filters.status;
      });
    }

    // 4. Priority Filter
    if (filters.priority && filters.priority !== 'ALL') {
      filtered = filtered.filter(j => j.priority === filters.priority);
    }

    // 5. Sorting
    filtered.sort((a, b) => new Date(b.assignedAt || b.reportedAt) - new Date(a.assignedAt || a.reportedAt));

    return filtered;
  },

  async getJobById(jobId) {
    const Works = loadStoredWorks();
    const job = Works.find(j => j.id === jobId || j.displayId === jobId || j.complaintId === jobId);

    if (!job) {
      throw new Error(`Complaint ${jobId} not found.`);
    }

    // Enforce role authorization
    assertTechnicianCanAccessJob(job);

    return { ...job };
  },

  // Streamlined update method for Screen 2 (Details & Update)
  async updateComplaint(jobId, { status, note, beforePhotos, afterPhotos, neededItems }) {
    const currentUser = api.getUser();
    const Works = loadStoredWorks();
    const index = Works.findIndex(j => j.id === jobId || j.displayId === jobId || j.complaintId === jobId);

    if (index === -1) throw new Error('Complaint not found.');

    const job = Works[index];
    assertTechnicianCanAccessJob(job);

    const now = new Date().toISOString();
    const updatedJob = {
      ...job,
      status: status || job.status,
      technicianNote: note !== undefined ? note : (job.technicianNote || ''),
      beforePhotos: beforePhotos !== undefined ? beforePhotos : (job.beforePhotos || []),
      afterPhotos: afterPhotos !== undefined ? afterPhotos : (job.afterPhotos || []),
      neededItems: neededItems !== undefined ? neededItems : (job.neededItems || []),
      updatedAt: now,
      timeline: [
        ...(job.timeline || []),
        {
          id: `evt-${Date.now()}`,
          title: `Status Updated to ${status}`,
          description: note ? `Note: "${note}"` : 'Status and items updated by worker.',
          timestamp: now,
          user: currentUser?.name || 'Worker'
        }
      ]
    };

    Works[index] = updatedJob;
    saveStoredWorks(Works);

    try {
      if (api.backendAvailable) {
        await api.put(`/work-orders/${job.workOrderId || jobId}`, {
          status: updatedJob.status,
          notes: updatedJob.technicianNote
        });
      }
    } catch (e) {
      console.warn('Backend update call skipped:', e.message);
    }

    return updatedJob;
  },

  async updateNeededItems(jobId, neededItems) {
    const currentUser = api.getUser();
    const Works = loadStoredWorks();
    const index = Works.findIndex(j => j.id === jobId || j.displayId === jobId || j.complaintId === jobId);

    if (index === -1) throw new Error('Service request not found.');

    const job = Works[index];
    assertTechnicianCanAccessJob(job);

    const now = new Date().toISOString();
    const updatedJob = {
      ...job,
      neededItems: neededItems || [],
      updatedAt: now,
      timeline: [
        ...(job.timeline || []),
        {
          id: `evt-${Date.now()}-items`,
          title: 'Needed Items Updated',
          description: `Required materials updated: ${(neededItems || []).map(i => `${i.name} (x${i.qty || 1})`).join(', ') || 'No items required'}`,
          timestamp: now,
          user: currentUser?.name || 'Technician'
        }
      ]
    };

    Works[index] = updatedJob;
    saveStoredWorks(Works);
    return updatedJob;
  },

  // Instant status toggle: 'IN_PROGRESS', 'ON_HOLD' (negative case), 'COMPLETED', 'ASSIGNED'
  async setStatus(jobId, newStatus, { reason = '', note = '' } = {}) {
    const currentUser = api.getUser();
    const Works = loadStoredWorks();
    const index = Works.findIndex(j => j.id === jobId || j.displayId === jobId || j.complaintId === jobId);

    if (index === -1) throw new Error('Service request not found.');

    const job = Works[index];
    assertTechnicianCanAccessJob(job);

    const now = new Date().toISOString();
    let pausedJob = null;

    // RULE: Strictly ONLY ONE job can be IN_PROGRESS at a time for this technician
    if (newStatus === 'IN_PROGRESS') {
      Works.forEach((otherJob, idx) => {
        if (idx !== index && isJobAuthorizedForRole(otherJob, currentUser?.role) && otherJob.status === 'IN_PROGRESS') {
          pausedJob = otherJob;
          Works[idx] = {
            ...otherJob,
            status: 'ON_HOLD',
            holdInfo: {
              reason: `Auto-paused: switched to active job ${job.displayId || job.id}`,
              reportedAt: now
            },
            updatedAt: now,
            timeline: [
              ...(otherJob.timeline || []),
              {
                id: `evt-${Date.now()}-pause`,
                title: 'Auto-paused (Only 1 Active Job Allowed)',
                description: `Automatically placed on hold because ${job.displayId || job.id} was started.`,
                timestamp: now,
                user: currentUser?.name || 'Technician'
              }
            ]
          };
        }
      });
    }

    const holdInfo = newStatus === 'ON_HOLD' ? {
      reason: reason || 'Blocked - waiting for spare parts or access',
      reportedAt: now
    } : (newStatus === 'IN_PROGRESS' ? null : job.holdInfo);

    const updatedJob = {
      ...job,
      status: newStatus,
      technicianNote: note || (reason ? `Hold Reason: ${reason}` : job.technicianNote || ''),
      holdInfo,
      updatedAt: now,
      timeline: [
        ...(job.timeline || []),
        {
          id: `evt-${Date.now()}`,
          title: `Status Changed to ${newStatus.replace('_', ' ')}`,
          description: reason ? `Reason: "${reason}"` : (note ? `Note: "${note}"` : `Status updated to ${newStatus.replace('_', ' ')}.`),
          timestamp: now,
          user: currentUser?.name || 'Technician'
        }
      ]
    };

    Works[index] = updatedJob;
    saveStoredWorks(Works);

    try {
      if (api.backendAvailable) {
        await api.put(`/work-orders/${job.workOrderId || jobId}`, {
          status: updatedJob.status,
          notes: updatedJob.technicianNote
        });
      }
    } catch (e) {
      console.warn('Backend status update skipped:', e.message);
    }

    return { updatedJob, pausedJob };
  },

  async startWork(jobId, inspectionData) {
    const Works = loadStoredWorks();
    const index = Works.findIndex(j => j.id === jobId);

    if (index === -1) throw new Error('Job not found');

    const now = new Date().toISOString();
    const job = Works[index];
    assertTechnicianCanAccessJob(job);

    try {
      if (api.backendAvailable) {
        await api.post(`/work-orders/${job.workOrderId || jobId}/start`, {});
      }
    } catch (e) {
      console.warn('Backend startWork call skipped or failed:', e.message);
    }

    const updatedJob = {
      ...job,
      status: 'IN_PROGRESS',
      beforePhotos: (inspectionData.beforePhotos && inspectionData.beforePhotos.length > 0)
        ? inspectionData.beforePhotos
        : job.beforePhotos || [],
      inspection: {
        startedAt: now,
        notes: inspectionData.notes,
        observedSymptoms: inspectionData.observedSymptoms,
        preliminaryDiagnosis: inspectionData.preliminaryDiagnosis,
        toolsRequired: inspectionData.toolsRequired,
        beforePhotos: inspectionData.beforePhotos || []
      },
      timeline: [
        ...job.timeline,
        {
          id: `evt-${Date.now()}`,
          title: 'Technician Started Work',
          description: `Work commenced. Diagnosis recorded: "${inspectionData.preliminaryDiagnosis || 'Initial inspection complete.'}"`,
          timestamp: now,
          user: job.technician.name
        }
      ]
    };

    Works[index] = updatedJob;
    saveStoredWorks(Works);
    return updatedJob;
  },

  async addWorkUpdate(jobId, updateData) {
    const Works = loadStoredWorks();
    const index = Works.findIndex(j => j.id === jobId);

    if (index === -1) throw new Error('Job not found');

    const now = new Date().toISOString();
    const job = Works[index];
    assertTechnicianCanAccessJob(job);

    const newUpdate = {
      id: `wu-${Date.now()}`,
      stage: updateData.stage || 'In Progress',
      description: updateData.description,
      workPerformed: updateData.workPerformed,
      materialsUsed: updateData.materialsUsed,
      additionalMaterialsNeeded: updateData.additionalMaterialsNeeded,
      cost: updateData.cost || 0,
      evidence: updateData.evidence || [],
      updatedAt: now
    };

    const updatedJob = {
      ...job,
      workUpdates: [...(job.workUpdates || []), newUpdate],
      timeline: [
        ...job.timeline,
        {
          id: `evt-${Date.now()}`,
          title: `Work Update: ${updateData.stage || 'Progress Logged'}`,
          description: updateData.description,
          timestamp: now,
          user: job.technician.name
        }
      ]
    };

    Works[index] = updatedJob;
    saveStoredWorks(Works);
    return updatedJob;
  },

  async putOnHold(jobId, holdData) {
    const Works = loadStoredWorks();
    const index = Works.findIndex(j => j.id === jobId);

    if (index === -1) throw new Error('Job not found');

    const now = new Date().toISOString();
    const job = Works[index];
    assertTechnicianCanAccessJob(job);

    try {
      if (api.backendAvailable) {
        await api.post(`/work-orders/${job.workOrderId || jobId}/pause`, {});
      }
    } catch (e) {
      console.warn('Backend pause call skipped:', e.message);
    }

    const updatedJob = {
      ...job,
      status: 'ON_HOLD',
      holdInfo: {
        reason: holdData.reason,
        explanation: holdData.explanation,
        reportedAt: now,
        nextAction: holdData.nextAction || 'Pending supervisor review'
      },
      timeline: [
        ...job.timeline,
        {
          id: `evt-${Date.now()}`,
          title: 'Job Placed On Hold',
          description: `Reason: ${holdData.reason}. "${holdData.explanation}"`,
          timestamp: now,
          user: job.technician.name
        }
      ]
    };

    Works[index] = updatedJob;
    saveStoredWorks(Works);
    return updatedJob;
  },

  async completeJob(jobId, completionData) {
    const Works = loadStoredWorks();
    const index = Works.findIndex(j => j.id === jobId);

    if (index === -1) throw new Error('Job not found');

    const now = new Date().toISOString();
    const job = Works[index];
    assertTechnicianCanAccessJob(job);

    try {
      if (api.backendAvailable) {
        await api.post(`/work-orders/${job.workOrderId || jobId}/complete`, {
          completionNotes: completionData.description,
          partsUsed: completionData.partsUsed || [],
          remarks: completionData.remarks
        });
      }
    } catch (e) {
      console.warn('Backend complete call skipped:', e.message);
    }

    const updatedJob = {
      ...job,
      status: 'COMPLETED',
      afterPhotos: (completionData.afterPhotos && completionData.afterPhotos.length > 0)
        ? completionData.afterPhotos
        : job.afterPhotos || [],
      completion: {
        submittedAt: now,
        description: completionData.description,
        cause: completionData.cause,
        repairPerformed: completionData.repairPerformed,
        partsUsed: completionData.partsUsed || [],
        remarks: completionData.remarks,
        afterPhotos: completionData.afterPhotos || []
      },
      verification: {
        status: 'AWAITING_VERIFICATION',
        submittedAt: now,
        verifiedAt: null,
        remarks: 'Completion report submitted. Awaiting resident and supervisor review.',
        verifiedBy: null,
        requiredCorrections: null
      },
      timeline: [
        ...job.timeline,
        {
          id: `evt-${Date.now()}`,
          title: 'Completion Report Submitted',
          description: 'Technician finished repair work and submitted report with evidence.',
          timestamp: now,
          user: job.technician.name
        }
      ]
    };

    Works[index] = updatedJob;
    saveStoredWorks(Works);
    return updatedJob;
  },

  async resubmitCompletion(jobId, updatedCompletionData) {
    const Works = loadStoredWorks();
    const index = Works.findIndex(j => j.id === jobId);

    if (index === -1) throw new Error('Job not found');

    const now = new Date().toISOString();
    const job = Works[index];
    assertTechnicianCanAccessJob(job);

    const updatedJob = {
      ...job,
      status: 'COMPLETED',
      completion: {
        ...job.completion,
        ...updatedCompletionData,
        resubmittedAt: now
      },
      verification: {
        status: 'AWAITING_VERIFICATION',
        submittedAt: now,
        verifiedAt: null,
        remarks: 'Corrections addressed. Resubmitted for verification.',
        verifiedBy: null,
        requiredCorrections: null
      },
      timeline: [
        ...job.timeline,
        {
          id: `evt-${Date.now()}`,
          title: 'Completion Resubmitted with Corrections',
          description: updatedCompletionData.resubmissionNotes || 'Updated report with requested corrections.',
          timestamp: now,
          user: job.technician.name
        }
      ]
    };

    Works[index] = updatedJob;
    saveStoredWorks(Works);
    return updatedJob;
  },

  async getJobHistory(filters = {}) {
    const Works = loadStoredWorks();
    const role = api.getUser()?.role;
    if (!role || !TECHNICIAN_ROLES.has(role)) {
      throw new Error('Your account must have one assigned technician trade to view work history.');
    }
    let historyWorks = Works.filter(j =>
      ['COMPLETED', 'VERIFIED', 'CLOSED'].includes(j.status) &&
      isJobAuthorizedForRole(j, role)
    );

    if (filters.search) {
      const q = filters.search.toLowerCase().trim();
      historyWorks = historyWorks.filter(j =>
        j.id.toLowerCase().includes(q) ||
        j.complaintTitle.toLowerCase().includes(q) ||
        j.property.name.toLowerCase().includes(q)
      );
    }

    if (filters.property && filters.property !== 'ALL') {
      historyWorks = historyWorks.filter(j => j.property.name === filters.property);
    }

    if (filters.status && filters.status !== 'ALL') {
      historyWorks = historyWorks.filter(j => j.status === filters.status);
    }

    // Sort by completion/update date
    historyWorks.sort((a, b) => {
      const dateA = a.completion?.submittedAt || a.assignedAt;
      const dateB = b.completion?.submittedAt || b.assignedAt;
      return new Date(dateB) - new Date(dateA);
    });

    return historyWorks;
  },

  // Reset to initial mock data if needed for testing
  resetDemoData() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(MOCK_Works));
    return MOCK_Works;
  }
};

export const jobService = Workservice;
export default Workservice;
