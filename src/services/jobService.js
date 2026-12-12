// Job Service
// Integrated with live REST APIs (/api/v1/technician/jobs)

import { api } from './apiClient';
import { resolveUploadUrl } from './uploadService';

function normalizePhoto(photo, idx, defaultSource = 'TECHNICIAN') {
  if (!photo) return null;
  const rawUrl = typeof photo === 'string'
    ? photo
    : (photo.fileUrl || photo.url || photo.path || '');
  if (!rawUrl) return null;

  const fileUrl = resolveUploadUrl(rawUrl);
  const fileName = (typeof photo === 'object' && (photo.fileName || photo.caption))
    || rawUrl.split('/').pop()
    || `photo-${idx + 1}.jpg`;

  return {
    id: (typeof photo === 'object' && (photo.id || photo._id)) || `photo-${idx}-${Date.now()}`,
    fileName,
    fileUrl,
    url: fileUrl,
    caption: typeof photo === 'object' ? (photo.caption || '') : '',
    source: (typeof photo === 'object' && photo.source) ? photo.source : defaultSource,
    uploadedAt: typeof photo === 'object' ? (photo.uploadedAt || photo.createdAt || null) : null,
    uploadedBy: typeof photo === 'object' ? (photo.uploadedBy || '') : ''
  };
}

function normalizePhotoList(list, defaultSource = 'TECHNICIAN') {
  if (!Array.isArray(list)) return [];
  return list
    .map((item, idx) => normalizePhoto(item, idx, defaultSource))
    .filter(Boolean);
}

function formatWhenToGo(raw, serviceRequest) {
  if (raw.whenToGo) return raw.whenToGo;
  const prefDate = serviceRequest?.preferredDate || raw.preferredDate;
  const prefSlot = serviceRequest?.preferredTimeSlot || raw.preferredTimeSlot;
  if (prefDate) {
    return prefSlot ? `${prefDate} · ${prefSlot}` : prefDate;
  }
  const scheduled = raw.scheduledAt || raw.deadline || serviceRequest?.deadline;
  if (scheduled) {
    const parsed = new Date(scheduled);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed.toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
    }
  }
  return 'Schedule TBD';
}

export function normalizeJob(raw) {
  if (!raw || typeof raw !== 'object') return null;

  const workOrder = (raw.workOrderId && typeof raw.workOrderId === 'object')
    ? raw.workOrderId
    : (raw.workOrder && typeof raw.workOrder === 'object' ? raw.workOrder : null);

  const serviceRequest = (raw.serviceRequestId && typeof raw.serviceRequestId === 'object')
    ? raw.serviceRequestId
    : (workOrder?.serviceRequestId && typeof workOrder.serviceRequestId === 'object')
      ? workOrder.serviceRequestId
      : (raw.serviceRequest && typeof raw.serviceRequest === 'object' ? raw.serviceRequest : null);

  const id = raw.publicId || raw.id || raw._id || '';
  const displayId = raw.publicId || raw.serviceOrderId || raw.displayId || id;
  const workOrderId = typeof raw.workOrderId === 'string'
    ? raw.workOrderId
    : (workOrder?.publicId || workOrder?.id || workOrder?._id || '');
  const serviceRequestId = typeof raw.serviceRequestId === 'string'
    ? raw.serviceRequestId
    : (serviceRequest?.publicId || serviceRequest?.id || serviceRequest?._id || '');

  const propSrc = raw.property || serviceRequest?.property || serviceRequest?.location || workOrder?.property || raw.location || {};
  const apartmentName = propSrc.apartmentName || propSrc.name || propSrc.propertyName || serviceRequest?.apartmentName || raw.apartmentName || 'Assigned Property';
  const tower = propSrc.tower || propSrc.block || propSrc.placeName || '';
  const flatOrUnit = propSrc.unit || (propSrc.flatNumber ? `Flat ${propSrc.flatNumber}` : '') || propSrc.placeName || propSrc.floor || '';
  const unitDisplay = [tower && !flatOrUnit.includes(tower) ? tower : '', flatOrUnit].filter(Boolean).join(' · ') || 'Location TBD';

  const resSrc = raw.resident || serviceRequest?.resident || {};
  const resident = {
    name: resSrc.name || serviceRequest?.requesterName || raw.requesterName || 'Resident / Site Contact',
    contactNumber: resSrc.contactNumber || resSrc.phone || serviceRequest?.requesterPhone || raw.requesterPhone || '',
    email: resSrc.email || serviceRequest?.requesterEmail || ''
  };

  const notes = Array.isArray(raw.notes) ? raw.notes : [];
  const status = String(raw.status || 'ASSIGNED').toUpperCase();
  const priority = String(
    raw.priority || workOrder?.priority || serviceRequest?.priority || serviceRequest?.urgency || 'NORMAL'
  ).toUpperCase();

  const residentPhotos = normalizePhotoList(
    serviceRequest?.attachments || serviceRequest?.photos || [],
    'RESIDENT'
  );
  const techBeforePhotos = normalizePhotoList(raw.beforePhotos || [], 'TECHNICIAN');
  const genericAttachments = normalizePhotoList(raw.attachments || [], 'TECHNICIAN');

  const beforePhotos = techBeforePhotos.length > 0 || residentPhotos.length > 0
    ? [...residentPhotos, ...techBeforePhotos]
    : genericAttachments;

  const afterPhotos = normalizePhotoList(
    raw.afterPhotos || raw.completion?.afterPhotos || [],
    'TECHNICIAN'
  );

  const rawHold = raw.holdInfo || raw.hold || null;
  const holdInfo = rawHold ? {
    reason: rawHold.reason || 'On Hold',
    explanation: rawHold.explanation || '',
    nextAction: rawHold.nextAction || '',
    reportedAt: rawHold.reportedAt || rawHold.at || raw.updatedAt || null
  } : null;

  const workUpdates = Array.isArray(raw.workUpdates) && raw.workUpdates.length > 0
    ? raw.workUpdates
    : notes.map((n, idx) => ({
      id: n.noteId || n._id || `note-${idx}`,
      stage: 'Progress Note',
      description: n.text || '',
      updatedAt: n.createdAt || raw.updatedAt || raw.createdAt || new Date().toISOString(),
      createdBy: n.createdBy || raw.technicianName || 'Technician'
    }));

  const neededItems = Array.isArray(raw.neededItems)
    ? raw.neededItems
    : Array.isArray(raw.materialRequests)
      ? raw.materialRequests.map((m, idx) => ({
        id: m.id || m._id || `mat-${idx}`,
        name: m.name || m.item || m.description || String(m),
        qty: m.qty || m.quantity || 1,
        status: m.status || 'NEEDED'
      }))
      : [];

  const completion = (raw.completion || raw.completionNote || raw.completedAt || ['COMPLETED', 'VERIFIED', 'CLOSED'].includes(status))
    ? {
      submittedAt: raw.completedAt || raw.completion?.submittedAt || raw.updatedAt || null,
      description: raw.completion?.description || raw.completionNote || '',
      cause: raw.completion?.cause || '',
      repairPerformed: raw.completion?.repairPerformed || raw.completionNote || '',
      partsUsed: raw.completion?.partsUsed || [],
      remarks: raw.completion?.remarks || '',
      afterPhotos
    }
    : null;

  const verification = raw.verification || (
    ['VERIFIED', 'CLOSED'].includes(status)
      ? {
        status: 'VERIFIED',
        submittedAt: raw.completedAt || raw.updatedAt,
        verifiedAt: raw.updatedAt,
        remarks: 'Work verified and closed.',
        verifiedBy: 'Operations Supervisor'
      }
      : status === 'COMPLETED'
        ? {
          status: 'AWAITING_VERIFICATION',
          submittedAt: raw.completedAt || raw.updatedAt,
          verifiedAt: null,
          remarks: 'Completion report submitted. Awaiting supervisor and resident review.',
          verifiedBy: null
        }
        : null
  );

  // Build timeline from explicit timeline or backend timestamps/notes
  let timeline = Array.isArray(raw.timeline) ? [...raw.timeline] : [];
  if (timeline.length === 0) {
    if (raw.createdAt) {
      timeline.push({
        id: 'tl-assigned',
        title: 'Job Assigned',
        description: raw.instructions || 'Work assignment dispatched to technician.',
        timestamp: raw.createdAt,
        user: 'Operations Dispatch'
      });
    }
    const startedTime = raw.checkIn?.at || raw.startedAt;
    if (startedTime) {
      timeline.push({
        id: 'tl-checkin',
        title: 'Technician Checked In',
        description: 'On-site check-in recorded.',
        timestamp: startedTime,
        user: raw.technicianName || 'Technician'
      });
    }
    notes.forEach((n, idx) => {
      timeline.push({
        id: n.noteId || `tl-note-${idx}`,
        title: 'Progress Note Logged',
        description: n.text,
        timestamp: n.createdAt || raw.updatedAt || raw.createdAt,
        user: n.createdBy || raw.technicianName || 'Technician'
      });
    });
    if (holdInfo?.reportedAt) {
      timeline.push({
        id: 'tl-hold',
        title: 'Job Placed On Hold',
        description: `${holdInfo.reason}${holdInfo.explanation ? `: ${holdInfo.explanation}` : ''}`,
        timestamp: holdInfo.reportedAt,
        user: raw.technicianName || 'Technician'
      });
    }
    if (raw.completedAt) {
      timeline.push({
        id: 'tl-completed',
        title: 'Job Completed',
        description: raw.completionNote || 'Completion submitted.',
        timestamp: raw.completedAt,
        user: raw.technicianName || 'Technician'
      });
    }
  }

  const gatePassObj = (raw.gatePass && typeof raw.gatePass === 'object') ? raw.gatePass : null;
  const currentUser = api.getUser();

  return {
    ...raw,
    id,
    displayId,
    serviceOrderId: raw.serviceOrderId || '',
    workOrderId,
    serviceRequestId,
    complaintId: serviceRequest?.source?.sourceRequestId || serviceRequest?.publicId || workOrder?.publicId || raw.serviceOrderId || id,
    complaintTitle: raw.title || serviceRequest?.title || workOrder?.title || raw.instructions || `Service Assignment ${displayId}`,
    originalDescription: raw.description || serviceRequest?.description || workOrder?.description || raw.instructions || '',
    instructions: raw.instructions || workOrder?.instructions || '',
    serviceCategory: raw.serviceCategory || raw.category || raw.skill || serviceRequest?.category || workOrder?.category || raw.role || 'Maintenance',
    subCategory: raw.subCategory || raw.skill || raw.role || 'Field Service',
    role: raw.role || 'TECHNICIAN',
    priority,
    status,
    property: {
      id: propSrc.propertyId || propSrc.id || raw.propertyId || '',
      name: apartmentName,
      tower,
      unit: unitDisplay,
      address: propSrc.address || '',
      exactLocation: propSrc.exactLocation || [propSrc.placeName, propSrc.floor ? `Floor ${propSrc.floor}` : '', propSrc.asset].filter(Boolean).join(' · ') || ''
    },
    resident,
    technician: {
      id: raw.technicianId || currentUser?.userId || '',
      name: raw.technicianName || raw.technician?.name || currentUser?.name || 'Technician',
      role: raw.role || currentUser?.role || 'TECHNICIAN'
    },
    supervisor: {
      name: raw.supervisorName || raw.supervisor?.name || workOrder?.assignedByName || 'Operations Supervisor'
    },
    reportedAt: serviceRequest?.createdAt || raw.createdAt || new Date().toISOString(),
    assignedAt: raw.assignedAt || raw.createdAt || new Date().toISOString(),
    deadline: raw.deadline || serviceRequest?.deadline || workOrder?.deadline || raw.updatedAt || raw.createdAt || new Date().toISOString(),
    whenToGo: formatWhenToGo(raw, serviceRequest),
    gatePassId: raw.gatePassId || gatePassObj?.publicId || gatePassObj?.id || null,
    gateEntryOtp: raw.gateEntryOtp || gatePassObj?.otp || null,
    technicianNote: raw.technicianNote || raw.completionNote || (notes.length > 0 ? notes[notes.length - 1].text : ''),
    notes,
    beforePhotos,
    afterPhotos,
    attachments: genericAttachments,
    neededItems,
    holdInfo,
    workUpdates,
    completion,
    verification,
    timeline
  };
}

async function attachUploadedPhotos(jobId, photos = [], stage = 'PROGRESS') {
  if (!Array.isArray(photos) || photos.length === 0) return;
  for (const photo of photos) {
    const url = photo?.fileUrl || photo?.url;
    if (!url) continue;
    await api.post(`/technician/jobs/${encodeURIComponent(jobId)}/attachments`, {
      url,
      fileName: photo.fileName || 'evidence.jpg',
      type: stage,
      caption: photo.caption || photo.fileName || `${stage} photo`
    });
  }
}

export const Workservice = {
  async getAssignedWorks(filters = {}) {
    const currentUser = api.getUser();
    if (!currentUser) {
      throw new Error('Please sign in to view assigned jobs.');
    }

    const res = await api.get('/technician/jobs', { page: 1, limit: 50 });
    const rawList = Array.isArray(res?.data)
      ? res.data
      : (res?.data?.jobs || res?.data?.items || []);

    let jobs = rawList.map(normalizeJob).filter(Boolean);

    if (filters.search) {
      const q = filters.search.toLowerCase().trim();
      jobs = jobs.filter(j =>
        (j.displayId && j.displayId.toLowerCase().includes(q)) ||
        j.id.toLowerCase().includes(q) ||
        (j.complaintId && j.complaintId.toLowerCase().includes(q)) ||
        j.complaintTitle.toLowerCase().includes(q) ||
        (j.property?.name && j.property.name.toLowerCase().includes(q)) ||
        (j.property?.unit && j.property.unit.toLowerCase().includes(q)) ||
        (j.resident?.name && j.resident.name.toLowerCase().includes(q))
      );
    }

    if (filters.status && filters.status !== 'ALL') {
      jobs = jobs.filter(j => {
        if (filters.status === 'PENDING' || filters.status === 'ASSIGNED') {
          return j.status === 'ASSIGNED' || j.status === 'PENDING';
        }
        return j.status === filters.status;
      });
    }

    if (filters.priority && filters.priority !== 'ALL') {
      jobs = jobs.filter(j => j.priority === filters.priority);
    }

    if (filters.sort === 'oldest') {
      jobs.sort((a, b) => new Date(a.assignedAt || a.reportedAt) - new Date(b.assignedAt || b.reportedAt));
    } else if (filters.sort === 'deadline') {
      jobs.sort((a, b) => new Date(a.deadline || a.assignedAt) - new Date(b.deadline || b.assignedAt));
    } else {
      jobs.sort((a, b) => new Date(b.assignedAt || b.reportedAt) - new Date(a.assignedAt || a.reportedAt));
    }

    return jobs;
  },

  async getJobById(jobId) {
    const res = await api.get(`/technician/jobs/${encodeURIComponent(jobId)}`);
    if (!res?.success || !res?.data) {
      throw new Error(res?.message || `Job ${jobId} not found.`);
    }
    return normalizeJob(res.data);
  },

  async startWork(jobId, inspectionData = {}) {
    const checkInBody = {};
    if (inspectionData.latitude !== undefined) checkInBody.latitude = inspectionData.latitude;
    if (inspectionData.longitude !== undefined) checkInBody.longitude = inspectionData.longitude;
    const firstPhoto = inspectionData.beforePhotos?.[0];
    if (inspectionData.evidenceKey || firstPhoto?.relativeUrl || firstPhoto?.fileUrl) {
      checkInBody.evidenceKey = inspectionData.evidenceKey || firstPhoto.relativeUrl || firstPhoto.fileUrl;
    }

    await api.post(`/technician/jobs/${encodeURIComponent(jobId)}/check-in`, checkInBody);

    const noteParts = [];
    if (inspectionData.preliminaryDiagnosis) noteParts.push(`Diagnosis: ${inspectionData.preliminaryDiagnosis}`);
    if (inspectionData.notes) noteParts.push(`Inspection Notes: ${inspectionData.notes}`);
    if (inspectionData.toolsRequired) noteParts.push(`Tools Required: ${inspectionData.toolsRequired}`);
    if (inspectionData.additionalNotes) noteParts.push(`Additional Notes: ${inspectionData.additionalNotes}`);

    if (noteParts.length > 0) {
      await api.post(`/technician/jobs/${encodeURIComponent(jobId)}/notes`, {
        text: noteParts.join(' | ')
      });
    }

    if (Array.isArray(inspectionData.beforePhotos) && inspectionData.beforePhotos.length > 0) {
      await attachUploadedPhotos(jobId, inspectionData.beforePhotos, 'BEFORE');
    }

    return this.getJobById(jobId);
  },

  async addWorkUpdate(jobId, updateData = {}) {
    const parts = [];
    if (updateData.stage) parts.push(`[${updateData.stage}]`);
    if (updateData.description) parts.push(updateData.description);
    if (updateData.workPerformed) parts.push(`Actions: ${updateData.workPerformed}`);
    if (updateData.materialsUsed) parts.push(`Materials used: ${updateData.materialsUsed}`);
    if (updateData.additionalMaterialsNeeded) parts.push(`Additional needed: ${updateData.additionalMaterialsNeeded}`);
    if (updateData.cost) parts.push(`Expense: $${updateData.cost}`);

    const text = parts.join(' | ').trim();
    if (!text) {
      throw new Error('Progress update text is required.');
    }

    await api.post(`/technician/jobs/${encodeURIComponent(jobId)}/notes`, { text });

    if (Array.isArray(updateData.evidence) && updateData.evidence.length > 0) {
      await attachUploadedPhotos(jobId, updateData.evidence, 'PROGRESS');
    }

    return this.getJobById(jobId);
  },

  async putOnHold(jobId, holdData = {}) {
    await api.post(`/technician/jobs/${encodeURIComponent(jobId)}/hold`, {
      reason: holdData.reason || 'On Hold',
      explanation: holdData.explanation || '',
      nextAction: holdData.nextAction || ''
    });

    if (Array.isArray(holdData.photos) && holdData.photos.length > 0) {
      await attachUploadedPhotos(jobId, holdData.photos, 'HOLD_EVIDENCE');
    }

    return this.getJobById(jobId);
  },

  async resumeWork(jobId, note = '') {
    await api.post(`/technician/jobs/${encodeURIComponent(jobId)}/resume`, {});
    if (note && note.trim()) {
      await api.post(`/technician/jobs/${encodeURIComponent(jobId)}/notes`, {
        text: note.trim()
      });
    }
    return this.getJobById(jobId);
  },

  async setStatus(jobId, newStatus, { reason = '', explanation = '', nextAction = '', note = '' } = {}) {
    const currentJob = await this.getJobById(jobId);

    if (newStatus === currentJob.status) {
      return { updatedJob: currentJob, pausedJob: null };
    }

    if (newStatus === 'IN_PROGRESS') {
      if (currentJob.status === 'ON_HOLD') {
        await api.post(`/technician/jobs/${encodeURIComponent(jobId)}/resume`, {});
      } else {
        await api.post(`/technician/jobs/${encodeURIComponent(jobId)}/check-in`, {});
      }
      if (note && note.trim()) {
        await api.post(`/technician/jobs/${encodeURIComponent(jobId)}/notes`, { text: note.trim() });
      }
    } else if (newStatus === 'ON_HOLD') {
      await api.post(`/technician/jobs/${encodeURIComponent(jobId)}/hold`, {
        reason: reason || 'Blocked - waiting for spare parts or access',
        explanation: explanation || reason || 'Placed on hold by technician',
        nextAction: nextAction || ''
      });
      if (note && note.trim()) {
        await api.post(`/technician/jobs/${encodeURIComponent(jobId)}/notes`, { text: note.trim() });
      }
    } else if (newStatus === 'COMPLETED') {
      const existingAfter = (currentJob.afterPhotos || []).map(p => ({
        url: p.fileUrl || p.url,
        caption: p.caption || p.fileName || 'After repair photo'
      }));
      await api.post(`/technician/jobs/${encodeURIComponent(jobId)}/complete`, {
        completionNote: (note && note.trim()) || 'Marked completed by technician.',
        afterPhotos: existingAfter
      });
    } else if (newStatus === 'ASSIGNED') {
      throw new Error('Cannot revert an active or completed job back to Pending/Assigned.');
    } else {
      throw new Error(`Unsupported status transition: ${newStatus}`);
    }

    const updatedJob = await this.getJobById(jobId);
    return { updatedJob, pausedJob: null };
  },

  async completeJob(jobId, completionData = {}) {
    const partsSummary = Array.isArray(completionData.partsUsed) && completionData.partsUsed.length > 0
      ? `Parts used: ${completionData.partsUsed.map(p => `${p.name} (x${p.quantity || p.qty || 1})`).join(', ')}`
      : '';

    const noteParts = [
      completionData.completionNote,
      completionData.description,
      completionData.cause ? `Cause: ${completionData.cause}` : '',
      completionData.repairPerformed ? `Repair: ${completionData.repairPerformed}` : '',
      partsSummary,
      completionData.remarks ? `Remarks: ${completionData.remarks}` : ''
    ].filter(Boolean);

    const completionNote = noteParts.join(' | ') || 'Work completed.';
    const afterPhotos = Array.isArray(completionData.afterPhotos)
      ? completionData.afterPhotos
        .filter(p => p?.fileUrl || p?.url)
        .map(p => ({
          url: p.fileUrl || p.url,
          caption: p.caption || p.fileName || 'Completed repair proof'
        }))
      : [];

    await api.post(`/technician/jobs/${encodeURIComponent(jobId)}/complete`, {
      completionNote,
      afterPhotos
    });

    return this.getJobById(jobId);
  },

  async resubmitCompletion(jobId, updatedCompletionData = {}) {
    if (updatedCompletionData.resubmissionNotes) {
      await api.post(`/technician/jobs/${encodeURIComponent(jobId)}/notes`, {
        text: `Corrections addressed: ${updatedCompletionData.resubmissionNotes}`
      });
    }
    return this.completeJob(jobId, updatedCompletionData);
  },

  async updateComplaint(jobId, { status, note, beforePhotos, afterPhotos } = {}) {
    const currentJob = await this.getJobById(jobId);

    const existingBeforeUrls = new Set((currentJob.beforePhotos || []).map(p => p.fileUrl || p.url));
    const newBeforePhotos = (beforePhotos || []).filter(p => (p.fileUrl || p.url) && !existingBeforeUrls.has(p.fileUrl || p.url));

    const existingAfterUrls = new Set((currentJob.afterPhotos || []).map(p => p.fileUrl || p.url));
    const newAfterPhotos = (afterPhotos || []).filter(p => (p.fileUrl || p.url) && !existingAfterUrls.has(p.fileUrl || p.url));

    if (newBeforePhotos.length > 0) {
      await attachUploadedPhotos(jobId, newBeforePhotos, 'BEFORE');
    }

    if (status && status !== currentJob.status) {
      if (status === 'COMPLETED') {
        return this.completeJob(jobId, {
          completionNote: (note && note.trim()) || 'Completed by technician.',
          afterPhotos: afterPhotos || currentJob.afterPhotos || []
        });
      }
      await this.setStatus(jobId, status, { note });
      if (newAfterPhotos.length > 0) {
        await attachUploadedPhotos(jobId, newAfterPhotos, 'AFTER');
      }
      return this.getJobById(jobId);
    }

    if (newAfterPhotos.length > 0) {
      await attachUploadedPhotos(jobId, newAfterPhotos, 'AFTER');
    }

    const trimmedNote = (note || '').trim();
    const lastExistingNote = (currentJob.technicianNote || '').trim();
    if (trimmedNote && trimmedNote !== lastExistingNote) {
      await api.post(`/technician/jobs/${encodeURIComponent(jobId)}/notes`, {
        text: trimmedNote
      });
    }

    return this.getJobById(jobId);
  },

  async updateNeededItems(jobId, neededItems = []) {
    return {
      jobId,
      neededItems,
      synced: false,
      notice: 'Material requests endpoint is not yet available on the backend; needed items are kept in this session only.'
    };
  },

  async getJobHistory(filters = {}) {
    const allWorks = await this.getAssignedWorks({});
    let historyWorks = allWorks.filter(j =>
      ['COMPLETED', 'VERIFIED', 'CLOSED'].includes(j.status)
    );

    if (filters.search) {
      const q = filters.search.toLowerCase().trim();
      historyWorks = historyWorks.filter(j =>
        j.id.toLowerCase().includes(q) ||
        (j.complaintId && j.complaintId.toLowerCase().includes(q)) ||
        j.complaintTitle.toLowerCase().includes(q) ||
        (j.property?.name && j.property.name.toLowerCase().includes(q))
      );
    }

    if (filters.property && filters.property !== 'ALL') {
      historyWorks = historyWorks.filter(j => j.property?.name === filters.property);
    }

    if (filters.status && filters.status !== 'ALL') {
      historyWorks = historyWorks.filter(j => j.status === filters.status);
    }

    historyWorks.sort((a, b) => {
      const dateA = a.completion?.submittedAt || a.completedAt || a.assignedAt;
      const dateB = b.completion?.submittedAt || b.completedAt || b.assignedAt;
      return new Date(dateB) - new Date(dateA);
    });

    return historyWorks;
  }
};

export const jobService = Workservice;
export default Workservice;
