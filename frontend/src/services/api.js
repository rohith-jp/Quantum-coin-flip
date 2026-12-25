const API_BASE = '/api';

async function request(path, options = {}) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 5000);

  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      ...options,
    });
  } catch (err) {
    if (err.name === 'AbortError') {
      throw new Error('Backend request timed out. Please ensure the FastAPI server is running.');
    }
    throw new Error('Unable to reach the FLIPVERSE backend server.');
  } finally {
    clearTimeout(timeoutId);
  }

  if (!response.ok) {
    let detail = `Backend error (${response.status})`;
    try {
      const errJson = await response.json();
      if (errJson?.detail) detail = errJson.detail;
    } catch {
      // keep default detail
    }
    throw new Error(detail);
  }

  return response.json();
}

export async function checkBackendHealth() {
  return request('/health');
}

export async function flipClassical(shots = 1) {
  return request('/classical-flip', {
    method: 'POST',
    body: JSON.stringify({ shots }),
  });
}

export async function flipQuantum() {
  return request('/quantum-flip', {
    method: 'POST',
  });
}

export async function flipQuantumBatch(shots = 1024) {
  return request('/quantum-batch', {
    method: 'POST',
    body: JSON.stringify({ shots }),
  });
}

