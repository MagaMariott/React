// The one place where the app "talks to the backend".
// request() behaves like fetch against a REST API: it builds a URL with query
// parameters, waits for a simulated network delay, and resolves with the JSON body or
// rejects with an ApiError. Swapping the fake server for a real one changes only this file.
import { handle } from "../server/router.js";

const READ_DELAY = [220, 480];
const WRITE_DELAY = [380, 700];

export class ApiError extends Error {
  constructor(status, code, message, details = null) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

function wait([min, max]) {
  return new Promise((resolve) => setTimeout(resolve, min + Math.random() * (max - min)));
}

/**
 * Builds "/path?a=1&b=2". Empty values are left out and keys are sorted, so the same
 * filters always give the same URL. That URL is also the cache key.
 * @param {string} path
 * @param {Record<string, string|number|boolean|null|undefined>} [params]
 */
export function buildUrl(path, params = {}) {
  const query = new URLSearchParams();
  Object.keys(params)
    .sort()
    .forEach((key) => {
      const value = params[key];
      if (value !== undefined && value !== null && value !== "") query.set(key, String(value));
    });
  const text = query.toString();
  return text ? `${path}?${text}` : path;
}

/**
 * @param {"GET"|"POST"|"PUT"|"DELETE"} method
 * @param {string} url path with query string
 * @param {object} [body]
 * @returns {Promise<any>} parsed response body
 */
export async function request(method, url, body) {
  await wait(method === "GET" ? READ_DELAY : WRITE_DELAY);
  // JSON round trips stand in for the wire: neither side can keep a reference to the
  // other's objects.
  const sent = body === undefined ? undefined : JSON.parse(JSON.stringify(body));
  const response = await handle(method, url, sent);
  const data = JSON.parse(JSON.stringify(response.body));
  if (response.status >= 400) {
    const error = data.error || {};
    throw new ApiError(response.status, error.code || "error", error.message || "The request failed.", error.details);
  }
  return data;
}

export const api = {
  get: (url) => request("GET", url),
  post: (url, body) => request("POST", url, body),
  put: (url, body) => request("PUT", url, body),
  delete: (url, body) => request("DELETE", url, body),
};
