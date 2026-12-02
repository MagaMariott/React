// The only module in the app that touches localStorage.
// Pages and components never call it; services do.
const PREFIX = "vitrine:";

export function readJson(key, fallback = null) {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function writeJson(key, value) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
    return true;
  } catch {
    // Private mode or a full quota. The caller keeps working from memory.
    return false;
  }
}

export function removeKey(key) {
  try {
    localStorage.removeItem(PREFIX + key);
  } catch {
    // Nothing to clean up.
  }
}
