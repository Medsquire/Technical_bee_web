// Job Service
// Integrated with live REST APIs (/api/v1/technician/jobs) and SQL Web API (/api/Maintenance)

import { api, WEB_API_BASE, REST_API_BASE, emitCreated201Toast } from './apiClient';
import { resolveUploadUrl } from './uploadService';
import {
  parseOrderId,
  buildCaseOrderId,
  buildWorkOrderId,
  buildServiceOrderId,
} from '../utils/orderId';

export function isSqlMaintenanceId(jobId) {
  const s = String(jobId || '').trim();
  return /^\d+$/.test(s) || /^maint-/i.test(s) || /^MNT-/i.test(s);
}

const inFlightSqlGets = new Map();

async function sqlFetch(path, options = {}) {
  if (!WEB_API_BASE) {
    throw new Error('Web API URL is not configured.');
  }
  let token = api.getToken();
  if (token && api.isTokenExpiringSoon?.(token) && api.getRefreshToken()) {
    const refreshed = await api.refreshAccessToken();
    if (refreshed) token = api.getToken();
  }
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };
  const method = (options.method || 'GET').toUpperCase();
  const url = `${WEB_API_BASE}${path}`;
  const dedupeKey = method === 'GET' ? `${url}::${token || 'anon'}` : '';
  if (dedupeKey && inFlightSqlGets.has(dedupeKey)) {
    return inFlightSqlGets.get(dedupeKey);
  }

  const config = {
    method,
    headers,
    ...(options.body !== undefined && method !== 'GET' && method !== 'HEAD'
      ? { body: typeof options.body === 'string' ? options.body : JSON.stringify(options.body) }
      : {}),
  };

  const exec = (async () => {
    const res = await fetch(url, config);
    const rawText = await res.text();
    let data = {};
    try {
      data = rawText ? JSON.parse(rawText) : {};
    } catch {
      data = { message: rawText };
    }
    if (!res.ok || data?.success === false) {
      throw new Error(data?.message || data?.error || `Web API error ${res.status}`);
    }
    emitCreated201Toast(res, data, url);
    return data?.data ?? data;
  })();

  if (dedupeKey) {
    inFlightSqlGets.set(dedupeKey, exec);
    exec.finally(() => inFlightSqlGets.delete(dedupeKey));
  }
  return exec;
}

async function safeFetchRestJobs() {
  try {
    if (!api.getToken()) return [];
    const payload = await api.get('/technician/jobs', { page: 1, limit: 50 });
    const rawList = Array.isArray(payload?.data)
      ? payload.data
      : (payload?.data?.jobs || payload?.data?.items || []);
    return Array.isArray(rawList) ? rawList.map(normalizeJob).filter(Boolean) : [];
  } catch {
    return [];
  }
}

function extractStaffNumericId(user = {}) {
  const email = String(user?.email || '');
  const staffMatch = email.match(/^staff\.(\d+)@/i);
  if (staffMatch) return staffMatch[1];
  const emp = String(user?.employeeNumber || '').trim();
  if (/^\d+$/.test(emp)) return emp;
  return '';
}

function doesSqlTicketMatchUser(rawTicket, currentUser) {
  if (!rawTicket || !currentUser) return false;
  const role = String(currentUser.role || '').toUpperCase();
  const rawList = Array.isArray(rawTicket.assignedPersonnel)
    ? rawTicket.assignedPersonnel
    : [];
  const assignedList = rawList.flatMap((entry) => String(entry || '').split(',')).map((s) => s.trim()).filter(Boolean);

  if (role === 'AGENCY_ADMIN' || role === 'AGENCY_SUPERVISOR') {
    return Boolean(rawTicket.assignedAgencyId || assignedList.length > 0);
  }

  if (assignedList.length === 0) return false;

  const userName = String(currentUser.name || '').trim().toLowerCase();
  const userId = String(currentUser.userId || currentUser.id || '').trim().toLowerCase();
  const staffNum = extractStaffNumericId(currentUser);

  return assignedList.some((entry) => {
    const rawEntry = String(entry || '').trim().toLowerCase();
    if (!rawEntry) return false;
    const strippedName = rawEntry.replace(/^\[\d+\]\s*/, '').trim();
    if (userName && (rawEntry === userName || strippedName === userName || rawEntry.includes(userName))) {
      return true;
    }
    if (userId && (rawEntry === userId || rawEntry.includes(`[${userId}]`))) {
      return true;
    }
    if (staffNum && (rawEntry === staffNum || rawEntry.includes(`[${staffNum}]`))) {
      return true;
    }
    return false;
  });
}

function mapSqlStatusToPortal(sqlStatus) {
  const s = String(sqlStatus || '').trim().toLowerCase();
  if (s === 'in progress' || s === 'in_progress') return 'IN_PROGRESS';
  if (s === 'on hold' || s === 'on_hold' || s === 'hold') return 'ON_HOLD';
  if (s === 'resolved' || s === 'completed') return 'COMPLETED';
  if (s === 'verified') return 'VERIFIED';
  if (s === 'closed') return 'CLOSED';
  return 'ASSIGNED';
}

function mapPortalStatusToSql(portalStatus) {
  const s = String(portalStatus || '').trim().toUpperCase();
  if (s === 'IN_PROGRESS') return 'In Progress';
  if (s === 'ON_HOLD') return 'On Hold';
  if (s === 'COMPLETED' || s === 'RESOLVED') return 'Completed';
  if (s === 'CLOSED' || s === 'VERIFIED') return 'Closed';
  return 'Assigned';
}

function parseSqlLocation(raw) {
  const loc = String(raw.locationDescription || '').trim();
  const parts = loc.split('·').map((p) => p.trim()).filter(Boolean);
  let tower = raw.blockName || '';
  if (!tower) {
    tower = parts.find((p) => /^(tower|block|wing)\b/i.test(p)) || '';
  }
  const flatNo = String(raw.flatNumber || '').trim();
  const flatDisplay = flatNo ? (flatNo.toLowerCase().startsWith('flat') ? flatNo : `Flat ${flatNo}`) : '';
  const unitDisplay = [tower, flatDisplay].filter(Boolean).join(' · ') || loc || 'Location TBD';
  return { tower, unitDisplay };
}

export function normalizeSqlMaintenanceTicket(raw, currentUser = null) {
  if (!raw || typeof raw !== 'object') return null;

  const user = currentUser || api.getUser() || {};
  const id = String(raw.id);
  const ticketNo = raw.ticketNumber || `MNT-${id}`;
  const status = mapSqlStatusToPortal(raw.status);
  const priorityRaw = String(raw.priority || 'Medium').toUpperCase();
  const priority = priorityRaw === 'URGENT' || priorityRaw === 'CRITICAL' ? 'URGENT' : priorityRaw;

  const { tower, unitDisplay } = parseSqlLocation(raw);
  const attachments = normalizePhotoList(raw.attachments || [], 'RESIDENT');
  const feedbackList = Array.isArray(raw.adminFeedback) ? raw.adminFeedback : [];

  const visibleNotes = feedbackList
    .filter((f) => !(typeof f.message === 'string' && f.message.startsWith('[Supervisor Assistance Request')))
    .map((f, idx) => ({
      noteId: f.id || `fb-${idx}`,
      text: f.message || '',
      createdAt: f.timestamp || raw.reportedDate || new Date().toISOString(),
      createdBy: f.adminName || 'Technician',
    }));

  const workUpdates = visibleNotes.map((n, idx) => ({
    id: n.noteId || `upd-${idx}`,
    stage: 'Progress Note',
    description: n.text,
    updatedAt: n.createdAt,
    createdBy: n.createdBy,
  }));

  const timeline = [
    {
      id: 'tl-assigned',
      title: 'Job Assigned',
      description: raw.description || `Assigned to ${(raw.assignedPersonnel || []).join(', ') || user.name || 'Technician'}.`,
      timestamp: raw.reportedDate || new Date().toISOString(),
      user: raw.assignedAgencyName || 'Agency Dispatch',
    },
    ...visibleNotes.map((n, idx) => ({
      id: n.noteId || `tl-fb-${idx}`,
      title: 'Work Update Logged',
      description: n.text,
      timestamp: n.createdAt,
      user: n.createdBy,
    })),
  ];

  const holdFeedback = [...feedbackList].reverse().find((f) => String(f.status || '').toLowerCase() === 'on hold');
  const holdInfo = status === 'ON_HOLD'
    ? {
        reason: holdFeedback?.message || 'On Hold',
        explanation: holdFeedback?.message || 'Placed on hold by technician',
        nextAction: '',
        reportedAt: holdFeedback?.timestamp || raw.reportedDate || null,
      }
    : null;

  const completion = (status === 'COMPLETED' || status === 'VERIFIED' || status === 'CLOSED')
    ? {
        submittedAt: raw.completedDate || new Date().toISOString(),
        description: raw.resolutionNotes || visibleNotes[visibleNotes.length - 1]?.text || 'Work completed.',
        cause: '',
        repairPerformed: raw.resolutionNotes || visibleNotes[visibleNotes.length - 1]?.text || 'Resolved.',
        partsUsed: [],
        remarks: '',
        afterPhotos: [],
      }
    : null;

  const verification = status === 'COMPLETED'
    ? {
        status: 'AWAITING_VERIFICATION',
        submittedAt: raw.completedDate || new Date().toISOString(),
        verifiedAt: null,
        remarks: 'Completion report submitted. Awaiting supervisor and resident review.',
        verifiedBy: null,
      }
    : (status === 'VERIFIED' || status === 'CLOSED')
      ? {
          status: 'VERIFIED',
          submittedAt: raw.completedDate || new Date().toISOString(),
          verifiedAt: raw.completedDate || new Date().toISOString(),
          remarks: 'Work verified and closed.',
          verifiedBy: raw.assignedAgencyName || 'Operations Supervisor',
        }
      : null;

  const whenToGo = raw.scheduledDate
    ? (raw.scheduledTime ? `${raw.scheduledDate} · ${raw.scheduledTime}` : raw.scheduledDate)
    : 'Schedule TBD';

  const rawReported = String(raw.reportedBy || '').trim();
  const isCommonArea =
    String(raw.blockName || '').toLowerCase().includes('common') ||
    String(raw.locationDescription || '').toLowerCase().includes('common') ||
    !raw.flatNumber;
  const requesterName =
    rawReported && !/^facility team$/i.test(rawReported)
      ? rawReported
      : (isCommonArea ? 'RWA Management' : 'Resident');

  const personnel = Array.isArray(raw.assignedPersonnel) ? raw.assignedPersonnel.filter(Boolean) : [];
  const cleanUserName = String(user?.name || '').trim().toLowerCase();
  const matchedIdx = cleanUserName
    ? personnel.findIndex((p) => String(p || '').trim().toLowerCase() === cleanUserName)
    : -1;
  const techSlotIdx = matchedIdx >= 0 ? matchedIdx : 0;
  const raisedBy = rawReported && /rwa/i.test(rawReported) ? 'RWA' : (isCommonArea ? 'RWA' : 'Residence');
  const idOpts = {
    serialSource: id || ticketNo,
    raisedBy,
    isCommonArea,
    apartment: raw.apartmentName || '',
    createdAt: raw.createdAt || raw.reportedDate || '',
  };
  const caseOrderId = buildCaseOrderId(raw.ticketNumber || id, idOpts);
  const workOrderId = buildWorkOrderId(caseOrderId, 0, 1, idOpts);
  const serviceOrderId = buildServiceOrderId(workOrderId, techSlotIdx, 0, 1, idOpts);

  return {
    ...raw,
    _source: 'sql_maintenance',
    id,
    displayId: serviceOrderId,
    serviceOrderId,
    workOrderId,
    serviceRequestId: id,
    complaintId: caseOrderId,
    complaintTitle: raw.title || raw.category || `Maintenance Request #${id}`,
    originalDescription: raw.description || '',
    instructions: raw.description || '',
    serviceCategory: raw.category || 'Maintenance',
    subCategory: raw.category || 'Field Service',
    role: user?.role || 'TECHNICIAN',
    priority,
    status,
    property: {
      id: raw.apartmentId || '',
      name: raw.apartmentName || 'Assigned Property',
      tower,
      unit: unitDisplay,
      address: '',
      exactLocation: raw.locationDescription || '',
    },
    resident: {
      name: requesterName,
      contactNumber: '',
      email: '',
    },
    technician: {
      id: String(user?.userId || user?.id || ''),
      name: (raw.assignedPersonnel || []).join(', ') || user?.name || 'Technician',
      role: user?.role || 'TECHNICIAN',
    },
    supervisor: {
      name: raw.assignedAgencyName || 'Operations Supervisor',
    },
    reportedAt: raw.createdAt || raw.reportedDate || new Date().toISOString(),
    assignedAt: raw.createdAt || raw.reportedDate || raw.scheduledDate || new Date().toISOString(),
    deadline: raw.scheduledDate || raw.reportedDate || new Date().toISOString(),
    whenToGo,
    gatePassId: null,
    gateEntryOtp: null,
    technicianNote: visibleNotes.length > 0 ? visibleNotes[visibleNotes.length - 1].text : '',
    notes: visibleNotes,
    beforePhotos: attachments,
    afterPhotos: [],
    attachments,
    neededItems: [],
    holdInfo,
    workUpdates,
    completion,
    verification,
    timeline,
  };
}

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
  const serviceRequestId = typeof raw.serviceRequestId === 'string'
    ? raw.serviceRequestId
    : (serviceRequest?.publicId || serviceRequest?.id || serviceRequest?._id || '');

  const propSrc = raw.property || serviceRequest?.property || serviceRequest?.location || workOrder?.property || raw.location || {};
  const apartmentName = propSrc.apartmentName || propSrc.name || propSrc.propertyName || serviceRequest?.apartmentName || raw.apartmentName || 'Assigned Property';
  const sourceApp = String(serviceRequest?.source?.application || '').toUpperCase();
  const rawScope = propSrc.complaintScope || serviceRequest?.property?.complaintScope || '';
  const isCommon =
    String(rawScope).toLowerCase().includes('common') ||
    apartmentName === 'Common Area' ||
    apartmentName === 'Outside Area';
  const raisedBy = serviceRequest?.metadata?.raisedBy || (sourceApp === 'RWA' ? 'RWA' : 'Residence');
  const idOpts = {
    serialSource: serviceRequest?.caseOrderId || serviceRequest?.publicId || workOrder?.publicId || id,
    raisedBy,
    sourceApp,
    isCommonArea: isCommon,
    complaintScope: rawScope,
    apartment: apartmentName,
    createdAt: raw.createdAt || serviceRequest?.createdAt || '',
  };
  const rawCaseId = serviceRequest?.caseOrderId || workOrder?.caseOrderId || serviceRequest?.source?.sourceRequestId || serviceRequest?.publicId || '';
  const normalizedComplaintId = parseOrderId(rawCaseId)?.type === 'CO' ? rawCaseId : buildCaseOrderId(rawCaseId || id, idOpts);
  const rawWoId = typeof raw.workOrderId === 'string'
    ? raw.workOrderId
    : (workOrder?.publicId || workOrder?.id || workOrder?._id || '');
  const workOrderId = parseOrderId(rawWoId)?.type === 'WO' ? rawWoId : buildWorkOrderId(normalizedComplaintId, 0, 1, idOpts);
  const rawSoId = raw.serviceOrderId || raw.publicId || raw.displayId || id;
  const serviceOrderId = parseOrderId(rawSoId)?.type === 'SO' ? rawSoId : buildServiceOrderId(workOrderId, 0, 0, 1, idOpts);
  const displayId = serviceOrderId || raw.publicId || raw.displayId || id;
  const tower = propSrc.tower || propSrc.block || propSrc.placeName || '';
  const flatOrUnit = propSrc.unit || (propSrc.flatNumber ? `Flat ${propSrc.flatNumber}` : '') || propSrc.placeName || propSrc.floor || '';
  const unitDisplay = [tower && !flatOrUnit.includes(tower) ? tower : '', flatOrUnit].filter(Boolean).join(' · ') || 'Location TBD';

  const resSrc = raw.resident || serviceRequest?.resident || serviceRequest?.requester || {};
  const rawResidentName = resSrc.name || serviceRequest?.requesterName || raw.requesterName || '';
  const resident = {
    name: rawResidentName && !/^facility team$/i.test(rawResidentName) ? rawResidentName : 'Resident',
    contactNumber: resSrc.contactNumber || resSrc.phone || serviceRequest?.requesterPhone || raw.requesterPhone || '',
    email: resSrc.email || serviceRequest?.requesterEmail || ''
  };

  const notes = Array.isArray(raw.notes) ? raw.notes : [];
  const status = String(raw.status || 'ASSIGNED').toUpperCase();
  const priority = String(
    raw.priority || workOrder?.priority || serviceRequest?.priority || serviceRequest?.urgency || 'NORMAL'
  ).toUpperCase();

  const residentPhotos = normalizePhotoList(
    serviceRequest?.attachments || serviceRequest?.photos || serviceRequest?.images || [],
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
    serviceOrderId,
    workOrderId,
    serviceRequestId,
    complaintId: normalizedComplaintId,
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

function getPortalStatusRank(status = '') {
  const s = String(status || '').toUpperCase();
  if (s === 'CLOSED') return 5;
  if (s === 'VERIFIED' || s === 'COMPLETED') return 4;
  if (s === 'IN_PROGRESS') return 3;
  if (s === 'ON_HOLD') return 2;
  return 1;
}

async function syncSqlStatusToRest({ ticketId, ticketNumber, status, note }) {
  if (!REST_API_BASE || !api.getToken()) return;
  try {
    await api.post('/technician/sync-ticket', {
      caseOrderId: ticketNumber || (/^MNT-/i.test(String(ticketId || '')) ? String(ticketId) : ''),
      ticketNumber: ticketNumber || '',
      status,
      note: note || '',
    });
  } catch {
    // Non-blocking best-effort cross-database sync
  }
}

export const Workservice = {
  async getAssignedWorks(filters = {}) {
    const currentUser = api.getUser();
    if (!currentUser) {
      throw new Error('Please sign in to view assigned jobs.');
    }

    const [sqlTickets, restJobs] = await Promise.all([
      WEB_API_BASE
        ? sqlFetch('/api/Maintenance?pageSize=100')
            .then((data) => {
              const items = Array.isArray(data) ? data : (data?.items || []);
              return items
                .filter((item) => doesSqlTicketMatchUser(item, currentUser))
                .map((item) => normalizeSqlMaintenanceTicket(item, currentUser))
                .filter(Boolean);
            })
            .catch(() => [])
        : Promise.resolve([]),
      safeFetchRestJobs(),
    ]);

    const mergedByKey = new Map();
    [...sqlTickets, ...restJobs].forEach((job) => {
      const dedupeKey = String(job.complaintId || job.id || '').toLowerCase();
      if (!dedupeKey) return;
      const existing = mergedByKey.get(dedupeKey);
      if (!existing) {
        mergedByKey.set(dedupeKey, job);
      } else {
        const preferNew = getPortalStatusRank(job.status) > getPortalStatusRank(existing.status);
        const primary = preferNew ? job : existing;
        const secondary = preferNew ? existing : job;
        mergedByKey.set(dedupeKey, {
          ...primary,
          gateEntryOtp: primary.gateEntryOtp || secondary.gateEntryOtp,
          workOrderId: primary.workOrderId || secondary.workOrderId,
          beforePhotos: primary.beforePhotos?.length ? primary.beforePhotos : secondary.beforePhotos,
          afterPhotos: primary.afterPhotos?.length ? primary.afterPhotos : secondary.afterPhotos,
        });
      }
    });
    let jobs = Array.from(mergedByKey.values());

    if (filters.search) {
      const q = filters.search.toLowerCase().trim();
      jobs = jobs.filter(j =>
        (j.displayId && j.displayId.toLowerCase().includes(q)) ||
        (j.serviceOrderId && j.serviceOrderId.toLowerCase().includes(q)) ||
        (j.workOrderId && j.workOrderId.toLowerCase().includes(q)) ||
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
        if (filters.status === 'COMPLETED') {
          return j.status === 'COMPLETED' || j.status === 'VERIFIED';
        }
        if (filters.status === 'CLOSED') {
          return j.status === 'CLOSED';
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
    const currentUser = api.getUser();
    if (isSqlMaintenanceId(jobId) && WEB_API_BASE) {
      const detail = await sqlFetch(`/api/Maintenance/${encodeURIComponent(jobId)}`);
      if (!detail) {
        throw new Error(`Job ${jobId} not found.`);
      }
      return normalizeSqlMaintenanceTicket(detail, currentUser);
    }
    try {
      const res = await api.get(`/technician/jobs/${encodeURIComponent(jobId)}`);
      if (res?.success && res?.data) {
        return normalizeJob(res.data);
      }
    } catch (err) {
      if (WEB_API_BASE) {
        const detail = await sqlFetch(`/api/Maintenance/${encodeURIComponent(jobId)}`).catch(() => null);
        if (detail) return normalizeSqlMaintenanceTicket(detail, currentUser);
      }
      throw err;
    }
    throw new Error(`Job ${jobId} not found.`);
  },

  async startWork(jobId, inspectionData = {}) {
    if (isSqlMaintenanceId(jobId) && WEB_API_BASE) {
      const currentUser = api.getUser();
      await sqlFetch(`/api/Maintenance/${encodeURIComponent(jobId)}/status`, {
        method: 'PATCH',
        body: { status: 'In Progress' },
      });
      const noteParts = [];
      if (inspectionData.preliminaryDiagnosis) noteParts.push(`Diagnosis: ${inspectionData.preliminaryDiagnosis}`);
      if (inspectionData.notes) noteParts.push(`Inspection Notes: ${inspectionData.notes}`);
      if (inspectionData.toolsRequired) noteParts.push(`Tools Required: ${inspectionData.toolsRequired}`);
      if (inspectionData.additionalNotes) noteParts.push(`Additional Notes: ${inspectionData.additionalNotes}`);
      await sqlFetch(`/api/Maintenance/${encodeURIComponent(jobId)}/feedback`, {
        method: 'POST',
        body: {
          adminName: currentUser?.name || 'Technician',
          message: noteParts.length > 0 ? noteParts.join(' | ') : 'Technician started work on site.',
          status: 'In Progress',
        },
      }).catch(() => {});
      const updatedSqlJob = await this.getJobById(jobId);
      await syncSqlStatusToRest({ ticketId: jobId, ticketNumber: updatedSqlJob?.complaintId, status: 'IN_PROGRESS', note: noteParts.join(' | ') });
      return updatedSqlJob;
    }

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

    if (isSqlMaintenanceId(jobId) && WEB_API_BASE) {
      const currentUser = api.getUser();
      await sqlFetch(`/api/Maintenance/${encodeURIComponent(jobId)}/feedback`, {
        method: 'POST',
        body: {
          adminName: currentUser?.name || 'Technician',
          message: text,
          status: 'In Progress',
        },
      });
      return this.getJobById(jobId);
    }

    await api.post(`/technician/jobs/${encodeURIComponent(jobId)}/notes`, { text });

    if (Array.isArray(updateData.evidence) && updateData.evidence.length > 0) {
      await attachUploadedPhotos(jobId, updateData.evidence, 'PROGRESS');
    }

    return this.getJobById(jobId);
  },

  async putOnHold(jobId, holdData = {}) {
    if (isSqlMaintenanceId(jobId) && WEB_API_BASE) {
      const currentUser = api.getUser();
      await sqlFetch(`/api/Maintenance/${encodeURIComponent(jobId)}/status`, {
        method: 'PATCH',
        body: { status: 'On Hold' },
      });
      const holdSummary = [
        holdData.reason || 'On Hold',
        holdData.explanation || '',
        holdData.nextAction ? `Next: ${holdData.nextAction}` : '',
      ].filter(Boolean).join(' — ');
      await sqlFetch(`/api/Maintenance/${encodeURIComponent(jobId)}/feedback`, {
        method: 'POST',
        body: {
          adminName: currentUser?.name || 'Technician',
          message: holdSummary,
          status: 'On Hold',
        },
      }).catch(() => {});
      const updatedSqlJob = await this.getJobById(jobId);
      await syncSqlStatusToRest({ ticketId: jobId, ticketNumber: updatedSqlJob?.complaintId, status: 'ON_HOLD', note: holdSummary });
      return updatedSqlJob;
    }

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
    if (isSqlMaintenanceId(jobId) && WEB_API_BASE) {
      const currentUser = api.getUser();
      await sqlFetch(`/api/Maintenance/${encodeURIComponent(jobId)}/status`, {
        method: 'PATCH',
        body: { status: 'In Progress' },
      });
      if (note && note.trim()) {
        await sqlFetch(`/api/Maintenance/${encodeURIComponent(jobId)}/feedback`, {
          method: 'POST',
          body: {
            adminName: currentUser?.name || 'Technician',
            message: note.trim(),
            status: 'In Progress',
          },
        }).catch(() => {});
      }
      const updatedSqlJob = await this.getJobById(jobId);
      await syncSqlStatusToRest({ ticketId: jobId, ticketNumber: updatedSqlJob?.complaintId, status: 'IN_PROGRESS', note });
      return updatedSqlJob;
    }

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

    if (newStatus === 'CLOSED') {
      throw new Error('Only the requester who gave the work can mark a completed request as Closed.');
    }

    if (currentJob.status === 'CLOSED') {
      throw new Error('This work has already been closed by the requester and cannot be modified.');
    }

    if (newStatus === currentJob.status) {
      return { updatedJob: currentJob, pausedJob: null };
    }

    if (isSqlMaintenanceId(jobId) && WEB_API_BASE) {
      if (newStatus === 'ASSIGNED') {
        throw new Error('Cannot revert an active or completed job back to Pending/Assigned.');
      }
      const currentUser = api.getUser();
      const sqlStatus = mapPortalStatusToSql(newStatus);
      await sqlFetch(`/api/Maintenance/${encodeURIComponent(jobId)}/status`, {
        method: 'PATCH',
        body: { status: sqlStatus },
      });
      const msg =
        newStatus === 'ON_HOLD'
          ? [reason || 'Placed on hold', explanation].filter(Boolean).join(': ')
          : (note && note.trim()) || (newStatus === 'COMPLETED' ? 'Marked completed by technician.' : '');
      if (msg) {
        await sqlFetch(`/api/Maintenance/${encodeURIComponent(jobId)}/feedback`, {
          method: 'POST',
          body: {
            adminName: currentUser?.name || 'Technician',
            message: msg,
            status: sqlStatus,
          },
        }).catch(() => {});
      }
      const updatedJob = await this.getJobById(jobId);
      await syncSqlStatusToRest({ ticketId: jobId, ticketNumber: updatedJob?.complaintId, status: newStatus, note: msg });
      return { updatedJob, pausedJob: null };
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

    if (isSqlMaintenanceId(jobId) && WEB_API_BASE) {
      const currentUser = api.getUser();
      await sqlFetch(`/api/Maintenance/${encodeURIComponent(jobId)}/status`, {
        method: 'PATCH',
        body: { status: 'Completed' },
      });
      await sqlFetch(`/api/Maintenance/${encodeURIComponent(jobId)}/feedback`, {
        method: 'POST',
        body: {
          adminName: currentUser?.name || 'Technician',
          message: completionNote,
          status: 'Completed',
        },
      }).catch(() => {});
      const updatedSqlJob = await this.getJobById(jobId);
      await syncSqlStatusToRest({ ticketId: jobId, ticketNumber: updatedSqlJob?.complaintId, status: 'COMPLETED', note: completionNote });
      return updatedSqlJob;
    }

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
      if (isSqlMaintenanceId(jobId) && WEB_API_BASE) {
        const currentUser = api.getUser();
        await sqlFetch(`/api/Maintenance/${encodeURIComponent(jobId)}/feedback`, {
          method: 'POST',
          body: {
            adminName: currentUser?.name || 'Technician',
            message: `Corrections addressed: ${updatedCompletionData.resubmissionNotes}`,
            status: 'In Progress',
          },
        }).catch(() => {});
      } else {
        await api.post(`/technician/jobs/${encodeURIComponent(jobId)}/notes`, {
          text: `Corrections addressed: ${updatedCompletionData.resubmissionNotes}`
        });
      }
    }
    return this.completeJob(jobId, updatedCompletionData);
  },

  async updateComplaint(jobId, { status, note, beforePhotos, afterPhotos } = {}) {
    const currentJob = await this.getJobById(jobId);

    if (isSqlMaintenanceId(jobId) && WEB_API_BASE) {
      const currentUser = api.getUser();
      if (status && status !== currentJob.status) {
        if (status === 'COMPLETED') {
          return this.completeJob(jobId, {
            completionNote: (note && note.trim()) || 'Completed by technician.',
          });
        }
        await this.setStatus(jobId, status, { note });
        return this.getJobById(jobId);
      }
      const trimmedNote = (note || '').trim();
      const lastExistingNote = (currentJob.technicianNote || '').trim();
      if (trimmedNote && trimmedNote !== lastExistingNote) {
        await sqlFetch(`/api/Maintenance/${encodeURIComponent(jobId)}/feedback`, {
          method: 'POST',
          body: {
            adminName: currentUser?.name || 'Technician',
            message: trimmedNote,
            status: mapPortalStatusToSql(currentJob.status),
          },
        });
      }
      return this.getJobById(jobId);
    }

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
