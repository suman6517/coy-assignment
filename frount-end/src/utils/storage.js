/**
 * localStorage adapter for the demo.
 *
 * All persistence lives here so it can be replaced with API calls later
 * without touching any UI component. Every function is safe to call when
 * localStorage is empty, unavailable, or contains broken data.
 */

const STORAGE_KEY = 'coy-discover-state-v1';

export function createInitialState() {
  return {
    // id -> { action: 'like' | 'pass', at: timestamp }
    swiped: {},
    likes: [],
    passes: [],
    matches: [],
  };
}

function toStringArray(value) {
  if (!Array.isArray(value)) return [];
  return [...new Set(value.filter((id) => typeof id === 'string'))];
}

function normalizeSwiped(value) {
  const result = {};
  if (!value || typeof value !== 'object' || Array.isArray(value)) return result;

  Object.entries(value).forEach(([id, entry]) => {
    const action = typeof entry === 'string' ? entry : entry?.action;
    if (action !== 'like' && action !== 'pass') return;

    result[id] = {
      action,
      at: Number(entry?.at) || Date.now(),
    };
  });

  return result;
}

export function loadState() {
  if (typeof window === 'undefined') return createInitialState();

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();

    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return createInitialState();
    }

    return {
      swiped: normalizeSwiped(parsed.swiped),
      likes: toStringArray(parsed.likes),
      passes: toStringArray(parsed.passes),
      matches: toStringArray(parsed.matches),
    };
  } catch {
    // Corrupted JSON or blocked storage: start fresh instead of crashing.
    return createInitialState();
  }
}

export function saveState(state) {
  if (typeof window === 'undefined') return;

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage can be full or disabled (private browsing); the app still works.
  }
}

export function clearState() {
  if (typeof window === 'undefined') return;

  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Nothing to do if storage is unavailable.
  }
}
