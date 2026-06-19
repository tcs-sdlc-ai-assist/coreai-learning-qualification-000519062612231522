import axios from 'axios';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor — attach auth token if present
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor — on 401, clear token and redirect to login
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('authToken');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ── Auth ────────────────────────────────────────────────────────────────────

/**
 * Log in with email and password.
 * @param {string} email
 * @param {string} password
 * @returns {Promise<object>} response data containing the auth token
 */
export async function login(email, password) {
  const response = await apiClient.post('/api/auth/login', { email, password });
  return response.data;
}

// ── Programs ────────────────────────────────────────────────────────────────

/**
 * Fetch all compliance programs.
 * @returns {Promise<Array>}
 */
export async function getPrograms() {
  const response = await apiClient.get('/api/programs');
  return response.data;
}

/**
 * Create a new compliance program.
 * @param {object} data - program payload
 * @returns {Promise<object>}
 */
export async function createProgram(data) {
  const response = await apiClient.post('/api/programs', data);
  return response.data;
}

/**
 * Update an existing compliance program.
 * @param {string|number} id
 * @param {object} data - updated fields
 * @returns {Promise<object>}
 */
export async function updateProgram(id, data) {
  const response = await apiClient.put(`/api/programs/${id}`, data);
  return response.data;
}

/**
 * Delete a compliance program.
 * @param {string|number} id
 * @returns {Promise<object>}
 */
export async function deleteProgram(id) {
  const response = await apiClient.delete(`/api/programs/${id}`);
  return response.data;
}

// ── Policies ────────────────────────────────────────────────────────────────

/**
 * Fetch all policies.
 * @returns {Promise<Array>}
 */
export async function getPolicies() {
  const response = await apiClient.get('/api/policies');
  return response.data;
}

/**
 * Create a new policy.
 * @param {object} data - policy payload
 * @returns {Promise<object>}
 */
export async function createPolicy(data) {
  const response = await apiClient.post('/api/policies', data);
  return response.data;
}

/**
 * Update an existing policy.
 * @param {string|number} id
 * @param {object} data - updated fields
 * @returns {Promise<object>}
 */
export async function updatePolicy(id, data) {
  const response = await apiClient.put(`/api/policies/${id}`, data);
  return response.data;
}

/**
 * Delete a policy.
 * @param {string|number} id
 * @returns {Promise<object>}
 */
export async function deletePolicy(id) {
  const response = await apiClient.delete(`/api/policies/${id}`);
  return response.data;
}

/**
 * Fetch version history for a policy.
 * @param {string|number} id
 * @returns {Promise<Array>}
 */
export async function getPolicyVersions(id) {
  const response = await apiClient.get(`/api/policies/${id}/versions`);
  return response.data;
}

// ── Evidence ────────────────────────────────────────────────────────────────

/**
 * Upload an evidence file.
 * @param {File} file - the file to upload
 * @returns {Promise<object>}
 */
export async function uploadEvidence(file) {
  const formData = new FormData();
  formData.append('file', file);
  const response = await apiClient.post('/api/evidence/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
}

// ── Validation ──────────────────────────────────────────────────────────────

/**
 * Validate an uploaded batch.
 * @param {string|number} batchId
 * @returns {Promise<object>}
 */
export async function validateBatch(batchId) {
  const response = await apiClient.post('/api/validate', { uploadBatchId: batchId });
  return response.data;
}

// ── Exceptions ──────────────────────────────────────────────────────────────

/**
 * Fetch exceptions with optional query parameters.
 * @param {object} [params] - query parameters (status, page, etc.)
 * @returns {Promise<object>}
 */
export async function getExceptions(params) {
  const response = await apiClient.get('/api/exceptions', { params });
  return response.data;
}

/**
 * Process (approve/reject) an exception.
 * @param {string|number} id
 * @param {object} data - processing payload
 * @returns {Promise<object>}
 */
export async function processException(id, data) {
  const response = await apiClient.put(`/api/exceptions/${id}`, data);
  return response.data;
}

// ── Stats ───────────────────────────────────────────────────────────────────

/**
 * Fetch compliance statistics.
 * @returns {Promise<object>}
 */
export async function getComplianceStats() {
  const response = await apiClient.get('/api/stats/compliance');
  return response.data;
}

/**
 * Fetch exception pattern analytics.
 * @returns {Promise<object>}
 */
export async function getExceptionPatterns() {
  const response = await apiClient.get('/api/stats/exception-patterns');
  return response.data;
}

// ── Alerts ──────────────────────────────────────────────────────────────────

/**
 * Fetch unread alerts.
 * @returns {Promise<Array>}
 */
export async function getUnreadAlerts() {
  const response = await apiClient.get('/api/alerts/unread');
  return response.data;
}

/**
 * Mark an alert as read.
 * @param {string|number} id
 * @returns {Promise<object>}
 */
export async function markAlertRead(id) {
  const response = await apiClient.put(`/api/alerts/${id}/read`);
  return response.data;
}

// ── Audit ───────────────────────────────────────────────────────────────────

/**
 * Fetch audit logs with optional query parameters.
 * @param {object} [params] - query parameters (page, limit, etc.)
 * @returns {Promise<object>}
 */
export async function getAuditLogs(params) {
  const response = await apiClient.get('/api/audit', { params });
  return response.data;
}

// ── Export ───────────────────────────────────────────────────────────────────

/**
 * Export data as a downloadable blob.
 * @param {object} [params] - export parameters (format, filters, etc.)
 * @returns {Promise<Blob>}
 */
export async function exportData(params) {
  const response = await apiClient.get('/api/export', {
    params,
    responseType: 'blob',
  });
  return response.data;
}
