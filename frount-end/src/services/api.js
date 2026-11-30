const baseUrl = (import.meta.env?.VITE_API_BASE_URL || 'http://localhost:5001').replace(
  /\/+$/,
  '',
);

const DEMO_USER_STORAGE_KEY = 'coy-discover-demo-user-id';
const DEMO_USER_HEADER = 'X-Demo-User-Id';

export function readStoredDemoUserId() {
  try {
    if (typeof window === 'undefined' || !window.sessionStorage) return null;
    const raw = window.sessionStorage.getItem(DEMO_USER_STORAGE_KEY);
    if (!raw) return null;
    const id = Number(raw);
    return Number.isSafeInteger(id) && id >= 1 ? id : null;
  } catch {
    return null;
  }
}

export function writeStoredDemoUserId(userId) {
  try {
    if (typeof window === 'undefined' || !window.sessionStorage) return;
    if (userId === null || userId === undefined) {
      window.sessionStorage.removeItem(DEMO_USER_STORAGE_KEY);
    } else {
      window.sessionStorage.setItem(DEMO_USER_STORAGE_KEY, String(userId));
    }
  } catch {
    // Storage can be unavailable; the current page still works for this session.
  }
}

export class ApiError extends Error {
  constructor(message, { status = 0, retryAfterMs = null } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.retryAfterMs = retryAfterMs;
  }
}

export function isAbortError(error) {
  return error?.name === 'AbortError';
}

function parseRetryAfter(value) {
  if (!value) return null;

  const seconds = Number(value);
  if (Number.isFinite(seconds)) return Math.max(0, seconds * 1000);

  const date = Date.parse(value);
  return Number.isNaN(date) ? null : Math.max(0, date - Date.now());
}

function messageForStatus(status) {
  if (status === 400) return 'That request was invalid. Please try again.';
  if (status === 404) return 'That profile could not be found.';
  if (status === 409) return 'You have already swiped on this profile.';
  if (status === 429) return 'Too many swipes. Please wait a moment and try again.';
  if (status >= 500) return 'The server had a problem. Please try again.';
  return 'Something went wrong. Please try again.';
}

async function parseResponse(response) {
  const text = await response.text();
  let payload = null;

  if (text) {
    try {
      payload = JSON.parse(text);
    } catch {
      throw new ApiError('The server returned an invalid response.', {
        status: response.status,
      });
    }
  }

  if (!response.ok) {
    throw new ApiError(payload?.message || messageForStatus(response.status), {
      status: response.status,
      retryAfterMs: parseRetryAfter(response.headers.get?.('retry-after')),
    });
  }

  if (!payload || payload.success === false) {
    throw new ApiError(payload?.message || 'Unexpected response from the server.', {
      status: response.status,
    });
  }

  return payload.data;
}

async function request(path, { signal, ...options } = {}) {
  try {
    const demoUserId = readStoredDemoUserId();
    const response = await fetch(`${baseUrl}${path}`, {
      ...options,
      cache: 'no-store',
      signal,
      headers: {
        Accept: 'application/json',
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...(demoUserId ? { [DEMO_USER_HEADER]: String(demoUserId) } : {}),
        ...options.headers,
      },
    });

    return await parseResponse(response);
  } catch (error) {
    if (error instanceof ApiError || isAbortError(error)) throw error;
    throw new ApiError('Cannot reach the server. Check your connection and try again.', {
      status: 0,
    });
  }
}

export function getFeed({ limit = 50, offset = 0, signal } = {}) {
  return request(`/feed?limit=${limit}&offset=${offset}`, { signal });
}

export function getMatches({ limit = 50, offset = 0, signal } = {}) {
  return request(`/matches?limit=${limit}&offset=${offset}`, { signal });
}

export function getCurrentUser({ signal } = {}) {
  return request('/me', { signal });
}

export function getDemoUsers({ signal } = {}) {
  return request('/demo-users', { signal }).then((data) => data?.users ?? []);
}

export function selectDemoUser(userId, { signal } = {}) {
  return request('/demo-users/select', {
    method: 'POST',
    body: JSON.stringify({ userId }),
    signal,
  }).then((data) => data?.user ?? null);
}

export function resetDemoData({ signal } = {}) {
  return request('/demo-users/reset', {
    method: 'POST',
    body: JSON.stringify({ confirm: true }),
    signal,
  });
}

export function submitSwipe(targetUserId, action, { signal } = {}) {
  return request('/swipe', {
    method: 'POST',
    body: JSON.stringify({ targetUserId, action }),
    signal,
  });
}
