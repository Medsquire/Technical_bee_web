// Supervisor Messaging Service
// Dedicated supervisor messaging endpoint is not yet available in REST APIs.
// When a jobId is provided, assistance requests can be logged to /api/v1/technician/jobs/:jobId/notes.

import { api } from './apiClient';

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
