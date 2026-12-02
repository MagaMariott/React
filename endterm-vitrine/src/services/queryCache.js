// A small in-memory cache for GET requests, keyed by request URL.
//
// - An answer younger than STALE_AFTER is reused without a request.
// - Two callers asking for the same URL at the same time share one request.
// - After a change (create, update, delete, place, return) the service calls
//   invalidate() with URL prefixes. Matching answers are dropped and every mounted
//   useQuery with a matching key fetches again.
export const STALE_AFTER = 60 * 1000;

const entries = new Map(); // key -> { data, updatedAt }
const inFlight = new Map(); // key -> Promise
const listeners = new Set();

export function readCache(key) {
  return entries.get(key) || null;
}

export function isFresh(entry) {
  return Boolean(entry) && Date.now() - entry.updatedAt < STALE_AFTER;
}

/**
 * Returns cached data when it is fresh, otherwise runs the fetcher (once per key).
 * @param {string} key
 * @param {() => Promise<any>} fetcher
 * @param {{force?: boolean}} [options] force skips the freshness check
 * @returns {Promise<{data: any, updatedAt: number, fromCache: boolean}>}
 */
export function fetchCached(key, fetcher, { force = false } = {}) {
  const cached = entries.get(key);
  if (!force && isFresh(cached)) {
    return Promise.resolve({ data: cached.data, updatedAt: cached.updatedAt, fromCache: true });
  }
  if (inFlight.has(key)) return inFlight.get(key);

  const promise = fetcher()
    .then((data) => {
      const entry = { data, updatedAt: Date.now() };
      // If the key was invalidated while this request was running, its answer may
      // already be out of date, so it is returned but not stored.
      if (inFlight.get(key) === promise) entries.set(key, entry);
      return { ...entry, fromCache: false };
    })
    .finally(() => {
      if (inFlight.get(key) === promise) inFlight.delete(key);
    });
  inFlight.set(key, promise);
  return promise;
}

/**
 * Drops every cached answer whose key starts with one of the prefixes and tells
 * mounted queries to refetch.
 * @param {string[]} prefixes e.g. ["/artifacts", "/stats"]
 */
export function invalidate(prefixes) {
  const matches = (key) => prefixes.some((prefix) => key.startsWith(prefix));
  [...entries.keys()].filter(matches).forEach((key) => entries.delete(key));
  [...inFlight.keys()].filter(matches).forEach((key) => inFlight.delete(key));
  listeners.forEach((listener) => listener(matches));
}

// listener receives a function (key) => boolean saying whether a key was invalidated.
export function subscribeInvalidation(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function cacheSize() {
  return entries.size;
}
