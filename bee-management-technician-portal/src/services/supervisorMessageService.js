// Supervisor Messaging Service
// Technician requests assistance or reports blockers without canceling assignments

import { MOCK_SUPERVISOR_MESSAGES } from '../data/mockSupervisorMessages';
import { api, isMockEnabled } from './apiClient';

const STORAGE_KEY = 'bee_tech_supervisor_messages';

function loadStoredMessages() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.error('Failed to parse supervisor messages', e);
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(MOCK_SUPERVISOR_MESSAGES));
  return MOCK_SUPERVISOR_MESSAGES;
}

function saveStoredMessages(messages) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
  } catch (e) {
    console.error('Failed to save supervisor messages', e);
  }
}

export const supervisorMessageService = {
  async getMessagesByJobId(jobId) {
    const list = loadStoredMessages();
    return list.filter(m => m.jobId === jobId);
  },

  async sendMessage(jobId, data) {
    const list = loadStoredMessages();
    const now = new Date().toISOString();

    const newThread = {
      id: `msg-thread-${Date.now()}`,
      jobId,
      reason: data.reason,
      initialMessage: data.message,
      status: 'SENT', // SENT, UNDER_REVIEW, RESPONDED, RESOLVED
      createdAt: now,
      technicianName: data.technicianName || 'Raju Kumar',
      supervisorName: data.supervisorName || 'David Vance (Supervisor)',
      nextAvailableDate: data.nextAvailableDate || null,
      attachmentUrl: data.attachmentUrl || null,
      messages: [
        {
          id: `m-${Date.now()}`,
          senderRole: 'TECHNICIAN',
          senderName: data.technicianName || 'Raju Kumar',
          text: data.message,
          timestamp: now
        }
      ]
    };

    list.unshift(newThread);
    saveStoredMessages(list);

    // Simulate supervisor acknowledgment in dev mode after 2.5 seconds
    setTimeout(() => {
      const currentList = loadStoredMessages();
      const target = currentList.find(t => t.id === newThread.id);
      if (target && target.status === 'SENT') {
        target.status = 'UNDER_REVIEW';
        saveStoredMessages(currentList);
        window.dispatchEvent(new CustomEvent('bee:supervisor-update', { detail: { jobId } }));
      }
    }, 2500);

    return newThread;
  },

  async sendFollowUp(threadId, text, technicianName = 'Raju Kumar') {
    const list = loadStoredMessages();
    const target = list.find(t => t.id === threadId);
    if (!target) throw new Error('Message thread not found');

    const now = new Date().toISOString();
    const newMsg = {
      id: `m-${Date.now()}`,
      senderRole: 'TECHNICIAN',
      senderName: technicianName,
      text,
      timestamp: now
    };

    target.messages.push(newMsg);
    target.status = 'SENT';
    saveStoredMessages(list);

    return target;
  }
};
