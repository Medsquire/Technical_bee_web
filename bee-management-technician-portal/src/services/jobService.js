// Job Service
// Handles assigned jobs, lifecycle actions, timeline updates, and backend synchronization

import { MOCK_JOBS } from '../data/mockJobs';
import { api, isMockEnabled } from './apiClient';

const STORAGE_KEY = 'bee_tech_assigned_jobs';

function loadStoredJobs() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0 && parsed[0].beforePhotos) {
        return parsed;
      }
    }
  } catch (e) {
    console.error('Failed to parse stored jobs', e);
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(MOCK_JOBS));
  return MOCK_JOBS;
}

function saveStoredJobs(jobs) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(jobs));
  } catch (e) {
    console.error('Failed to save jobs to local storage', e);
  }
}

export const jobService = {
  async getAssignedJobs(filters = {}) {
    let jobs = loadStoredJobs();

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

    // Apply Filters
    let filtered = [...jobs];

    if (filters.search) {
      const q = filters.search.toLowerCase().trim();
      filtered = filtered.filter(j =>
        j.id.toLowerCase().includes(q) ||
        j.complaintTitle.toLowerCase().includes(q) ||
        j.property.name.toLowerCase().includes(q) ||
        j.property.unit.toLowerCase().includes(q)
      );
    }

    if (filters.status && filters.status !== 'ALL') {
      filtered = filtered.filter(j => j.status === filters.status);
    }

    if (filters.priority && filters.priority !== 'ALL') {
      filtered = filtered.filter(j => j.priority === filters.priority);
    }

    if (filters.sort) {
      if (filters.sort === 'newest') {
        filtered.sort((a, b) => new Date(b.assignedAt) - new Date(a.assignedAt));
      } else if (filters.sort === 'oldest') {
        filtered.sort((a, b) => new Date(a.assignedAt) - new Date(b.assignedAt));
      } else if (filters.sort === 'deadline') {
        filtered.sort((a, b) => new Date(a.deadline) - new Date(b.deadline));
      }
    } else {
      filtered.sort((a, b) => new Date(b.assignedAt) - new Date(a.assignedAt));
    }

    return filtered;
  },

  async getJobById(jobId) {
    const jobs = loadStoredJobs();
    const job = jobs.find(j => j.id === jobId || j.complaintId === jobId);

    if (!job) {
      throw new Error(`Job ${jobId} not found or you are not authorized to access it.`);
    }

    return { ...job };
  },

  async startWork(jobId, inspectionData) {
    const jobs = loadStoredJobs();
    const index = jobs.findIndex(j => j.id === jobId);

    if (index === -1) throw new Error('Job not found');

    const now = new Date().toISOString();
    const job = jobs[index];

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

    jobs[index] = updatedJob;
    saveStoredJobs(jobs);
    return updatedJob;
  },

  async addWorkUpdate(jobId, updateData) {
    const jobs = loadStoredJobs();
    const index = jobs.findIndex(j => j.id === jobId);

    if (index === -1) throw new Error('Job not found');

    const now = new Date().toISOString();
    const job = jobs[index];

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

    jobs[index] = updatedJob;
    saveStoredJobs(jobs);
    return updatedJob;
  },

  async putOnHold(jobId, holdData) {
    const jobs = loadStoredJobs();
    const index = jobs.findIndex(j => j.id === jobId);

    if (index === -1) throw new Error('Job not found');

    const now = new Date().toISOString();
    const job = jobs[index];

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

    jobs[index] = updatedJob;
    saveStoredJobs(jobs);
    return updatedJob;
  },

  async completeJob(jobId, completionData) {
    const jobs = loadStoredJobs();
    const index = jobs.findIndex(j => j.id === jobId);

    if (index === -1) throw new Error('Job not found');

    const now = new Date().toISOString();
    const job = jobs[index];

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

    jobs[index] = updatedJob;
    saveStoredJobs(jobs);
    return updatedJob;
  },

  async resubmitCompletion(jobId, updatedCompletionData) {
    const jobs = loadStoredJobs();
    const index = jobs.findIndex(j => j.id === jobId);

    if (index === -1) throw new Error('Job not found');

    const now = new Date().toISOString();
    const job = jobs[index];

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

    jobs[index] = updatedJob;
    saveStoredJobs(jobs);
    return updatedJob;
  },

  async getJobHistory(filters = {}) {
    const jobs = loadStoredJobs();
    let historyJobs = jobs.filter(j => ['COMPLETED', 'VERIFIED', 'CLOSED'].includes(j.status));

    if (filters.search) {
      const q = filters.search.toLowerCase().trim();
      historyJobs = historyJobs.filter(j =>
        j.id.toLowerCase().includes(q) ||
        j.complaintTitle.toLowerCase().includes(q) ||
        j.property.name.toLowerCase().includes(q)
      );
    }

    if (filters.property && filters.property !== 'ALL') {
      historyJobs = historyJobs.filter(j => j.property.name === filters.property);
    }

    if (filters.status && filters.status !== 'ALL') {
      historyJobs = historyJobs.filter(j => j.status === filters.status);
    }

    // Sort by completion/update date
    historyJobs.sort((a, b) => {
      const dateA = a.completion?.submittedAt || a.assignedAt;
      const dateB = b.completion?.submittedAt || b.assignedAt;
      return new Date(dateB) - new Date(dateA);
    });

    return historyJobs;
  },

  // Reset to initial mock data if needed for testing
  resetDemoData() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(MOCK_JOBS));
    return MOCK_JOBS;
  }
};
