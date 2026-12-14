// Supervisor Messaging Service
// Dedicated supervisor messaging endpoint is not yet available in REST APIs.
// When a jobId is provided, assistance requests can be logged to /api/v1/technician/jobs/:jobId/notes.

import { api, WEB_API_BASE, emitCreated201Toast } from './apiClient';
import { isSqlMaintenanceId } from './jobService';

const SUPERVISOR_TAG_PREFIX = '[Supervisor Assistance Request';

function parseNoteToThread(note, job) {
  const text = note?.text || '';
  const match = text.match(/^\[Supervisor Assistance Request(?:\s*-\s*([^\]]+))?\]\s*([\s\S]*)$/);
  if (!match) return null;

  const reason = match[1] || 'Assistance Request';
  const body = match[2] || text;
  const senderName = note.createdBy || job?.technicianName || api.getUser()?.name || 'Technician';
  const createdAt = note.createdAt || new Date().toISOString();

  return {
    id: note.noteId || note._id || `note-${createdAt}`,
    jobId: job?.publicId || job?.id || '',
    reason,
    initialMessage: body,
    status: 'LOGGED_ON_JOB',
    createdAt,
    technicianName: senderName,
    supervisorName: job?.supervisorName || 'Operations Supervisor',
    messages: [
      {
        id: note.noteId || note._id || `m-${createdAt}`,
        senderRole: 'TECHNICIAN',
        senderName,
        text: body,
        timestamp: createdAt
      }
    ]
  };
}

export const supervisorMessageService = {
  async getMessagesByJobId(jobId) {
    if (!jobId) return [];

    if (isSqlMaintenanceId(jobId) && WEB_API_BASE) {
      try {
        const res = await fetch(`${WEB_API_BASE}/api/Maintenance/${encodeURIComponent(jobId)}`);
        const payload = await res.json().catch(() => ({}));
        const feedback = Array.isArray(payload?.data?.adminFeedback) ? payload.data.adminFeedback : [];
        return feedback
          .filter(f => typeof f?.message === 'string' && f.message.startsWith(SUPERVISOR_TAG_PREFIX))
          .map(f => parseNoteToThread({ noteId: f.id, text: f.message, createdAt: f.timestamp, createdBy: f.adminName }, payload.data))
          .filter(Boolean)
          .reverse();
      } catch {
        return [];
      }
    }

    try {
      const res = await api.get(`/technician/jobs/${encodeURIComponent(jobId)}`);
      const job = res?.data;
      const notes = Array.isArray(job?.notes) ? job.notes : [];
      return notes
        .filter(n => typeof n?.text === 'string' && n.text.startsWith(SUPERVISOR_TAG_PREFIX))
        .map(n => parseNoteToThread(n, job))
        .filter(Boolean)
        .reverse();
    } catch {
      return [];
    }
  },

  async sendMessage(jobId, data) {
    if (!jobId) {
      throw new Error('Supervisor messaging endpoint is not yet available. Open a specific job to log a note for your supervisor.');
    }

    const parts = [`[Supervisor Assistance Request - ${data.reason || 'General'}] ${data.message}`];
    if (data.nextAvailableDate) {
      parts.push(`Preferred availability: ${data.nextAvailableDate}`);
    }
    if (data.attachmentUrl) {
      parts.push(`Attachment: ${data.attachmentUrl}`);
    }

    const text = parts.join(' | ');
    if (isSqlMaintenanceId(jobId) && WEB_API_BASE) {
      const currentUser = api.getUser();
      const res = await fetch(`${WEB_API_BASE}/api/Maintenance/${encodeURIComponent(jobId)}/feedback`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          adminName: currentUser?.name || 'Technician',
          message: text,
          status: 'Supervisor Assistance Request',
        }),
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok || payload?.success === false) {
        throw new Error(payload?.message || 'Failed to log supervisor assistance request.');
      }
      emitCreated201Toast(res, payload, `${WEB_API_BASE}/api/Maintenance/${encodeURIComponent(jobId)}/feedback`);
      const fb = payload?.data || { id: `fb-${Date.now()}`, timestamp: new Date().toISOString(), adminName: currentUser?.name || 'Technician', message: text };
      return parseNoteToThread({ noteId: fb.id, text: fb.message || text, createdAt: fb.timestamp, createdBy: fb.adminName }, { publicId: jobId });
    }

    const res = await api.post(`/technician/jobs/${encodeURIComponent(jobId)}/notes`, { text });

    if (!res?.success) {
      throw new Error(res?.message || 'Failed to log supervisor assistance note on job.');
    }

    const notes = Array.isArray(res?.data?.notes) ? res.data.notes : [];
    const latestNote = notes[notes.length - 1] || {
      noteId: `note-${Date.now()}`,
      text,
      createdAt: new Date().toISOString(),
      createdBy: data.technicianName || api.getUser()?.name || 'Technician'
    };

    return {
      ...parseNoteToThread(latestNote, { publicId: jobId }),
      notice: 'Dedicated supervisor chat API is not yet available; your message was saved as a progress note on this job.'
    };
  },

  async sendFollowUp(threadId, text, technicianName, jobId) {
    if (!jobId) {
      throw new Error('Dedicated supervisor messaging endpoint is not yet available.');
    }

    const formatted = `[Supervisor Assistance Request - Follow-up] ${text}`;
    const res = await api.post(`/technician/jobs/${encodeURIComponent(jobId)}/notes`, {
      text: formatted
    });

    if (!res?.success) {
      throw new Error(res?.message || 'Failed to add follow-up note.');
    }

    return res.data;
  }
};
