const LOG_KEY = "night-exchange-log";
const DESK_KEY = "night-exchange-desk";

export function loadLog() {
  try {
    const parsed = JSON.parse(localStorage.getItem(LOG_KEY) || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveLog(entries) {
  localStorage.setItem(LOG_KEY, JSON.stringify(entries.slice(0, 40)));
}

export function loadDesk() {
  try {
    const parsed = JSON.parse(localStorage.getItem(DESK_KEY) || "{}");
    return {
      operator: typeof parsed.operator === "string" ? parsed.operator : "",
      muted: Boolean(parsed.muted),
    };
  } catch {
    return { operator: "", muted: false };
  }
}

export function saveDesk(desk) {
  localStorage.setItem(DESK_KEY, JSON.stringify(desk));
}
