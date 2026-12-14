// Upload Service
// Uploads files directly to the live Web API (/api/Upload)

import { WEB_API_BASE, api, emitCreated201Toast } from './apiClient';

export function resolveUploadUrl(rawUrl) {
  if (!rawUrl) return '';
  if (/^(https?:\/\/|data:|blob:)/i.test(rawUrl)) {
    return rawUrl;
  }
  if (!WEB_API_BASE) return rawUrl;
  const path = rawUrl.startsWith('/') ? rawUrl : `/${rawUrl}`;
  return `${WEB_API_BASE}${path}`;
}

export const uploadService = {
  async uploadFile(file) {
    if (!file) throw new Error('No file selected.');

    const MAX_SIZE = 10 * 1024 * 1024;
    if (file.size > MAX_SIZE) {
      throw new Error('File exceeds maximum size of 10MB.');
    }

    if (!WEB_API_BASE) {
      throw new Error('File upload base URL (web_apis / VITE_WEB_APIS) is not configured.');
    }

    const formData = new FormData();
    formData.append('file', file);

    const response = await fetch(`${WEB_API_BASE}/api/Upload`, {
      method: 'POST',
      body: formData
    });

    const rawText = await response.text();
    let payload = {};
    try {
      payload = rawText ? JSON.parse(rawText) : {};
    } catch {
      payload = { message: rawText };
    }

    if (!response.ok || payload?.success === false) {
      throw new Error(payload?.message || `File upload failed with status ${response.status}.`);
    }
    emitCreated201Toast(response, payload, `${WEB_API_BASE}/api/Upload`);

    const uploadedData = payload?.data || payload;
    const rawUrl = uploadedData?.url || uploadedData?.fileUrl;
    if (!rawUrl) {
      throw new Error('Upload succeeded but server did not return a file URL.');
    }

    const fullUrl = resolveUploadUrl(rawUrl);
    const currentUser = api.getUser();

    return {
      id: `file-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      fileName: uploadedData.fileName || file.name,
      fileUrl: fullUrl,
      url: fullUrl,
      relativeUrl: rawUrl,
      fileType: uploadedData.fileType || file.type,
      fileSize: uploadedData.fileSizeBytes || file.size,
      uploadedAt: new Date().toISOString(),
      uploadedBy: currentUser?.name || 'Technician'
    };
  }
};
