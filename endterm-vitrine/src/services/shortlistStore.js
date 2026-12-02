// The study list: artifacts a person wants to look at, each with a note and a priority.
//
// Guests:   kept in this browser under the key "shortlist:guest" (temporary).
// Accounts: kept in Cloud Firestore under the user's uid, so the list follows the
//           account across logouts and devices and no other user can read it.
//           A copy per uid is also kept in this browser. It is what the list shows while
//           the cloud cannot be reached, and it is pushed to the cloud on the next load.
import { cloudList, cloudRemove, cloudSave } from "./cloudShortlist.js";
import { readJson, removeKey, writeJson } from "./storage.js";

export const GUEST = "guest";
export const PRIORITIES = ["look", "request", "must"];
export const PRIORITY_LABELS = { look: "Worth a look", request: "Request for study", must: "Must see" };

/**
 * @typedef {Object} ShortlistEntry
 * @property {number} artifactId
 * @property {string} title       copied from the artifact so the list reads offline
 * @property {string} accession
 * @property {string} category
 * @property {string} note
 * @property {"look"|"request"|"must"} priority
 * @property {string} addedAt     ISO date
 * @property {string} updatedAt   ISO date
 */

const keyFor = (owner) => `shortlist:${owner}`;

function readLocal(owner) {
  const saved = readJson(keyFor(owner));
  return saved && Array.isArray(saved.items) ? saved : { items: [], dirty: false };
}

function writeLocal(owner, items, dirty) {
  writeJson(keyFor(owner), { items, dirty });
}

const newestFirst = (items) => [...items].sort((a, b) => b.addedAt.localeCompare(a.addedAt));

// Make the cloud match the local copy: used after changes were made without a connection.
async function pushAll(owner, items) {
  const remote = await cloudList(owner);
  const keep = new Set(items.map((item) => item.artifactId));
  await Promise.all([
    ...items.map((item) => cloudSave(owner, item)),
    ...remote.filter((item) => !keep.has(item.artifactId)).map((item) => cloudRemove(owner, item.artifactId)),
  ]);
}

/**
 * @param {string} owner a uid, or GUEST
 * @returns {Promise<{items: ShortlistEntry[], mode: "guest"|"cloud"|"device"}>}
 *   mode "device" means the cloud could not be reached and the browser copy is shown
 */
export async function loadShortlist(owner) {
  const local = readLocal(owner);
  if (owner === GUEST) return { items: newestFirst(local.items), mode: "guest" };
  try {
    if (local.dirty) {
      await pushAll(owner, local.items);
      writeLocal(owner, local.items, false);
      return { items: newestFirst(local.items), mode: "cloud" };
    }
    const items = await cloudList(owner);
    writeLocal(owner, items, false);
    return { items: newestFirst(items), mode: "cloud" };
  } catch (error) {
    console.warn("Study list: cloud not reachable, using the copy on this device.", error.code || error.message);
    return { items: newestFirst(local.items), mode: "device" };
  }
}

async function commit(owner, items, cloudWrite) {
  if (owner === GUEST) {
    writeLocal(owner, items, false);
    return { items: newestFirst(items), mode: "guest" };
  }
  // The browser copy is written first and marked "dirty" (not yet in the cloud).
  // The mark is cleared only after the cloud confirmed this exact list.
  const wasDirty = readLocal(owner).dirty;
  writeLocal(owner, items, true);
  try {
    // Earlier offline changes go up together with this one, so the cloud never misses any.
    if (wasDirty) await pushAll(owner, items);
    else await cloudWrite();
    const latest = readLocal(owner).items;
    if (JSON.stringify(latest) === JSON.stringify(items)) writeLocal(owner, items, false);
    return { items: newestFirst(latest), mode: "cloud" };
  } catch {
    return { items: newestFirst(readLocal(owner).items), mode: "device" };
  }
}

/** Adds an entry or replaces the one with the same artifactId. */
export function saveEntry(owner, entry) {
  const items = readLocal(owner).items.filter((item) => item.artifactId !== entry.artifactId);
  items.push(entry);
  return commit(owner, items, () => cloudSave(owner, entry));
}

export function removeEntry(owner, artifactId) {
  const items = readLocal(owner).items.filter((item) => item.artifactId !== artifactId);
  return commit(owner, items, () => cloudRemove(owner, artifactId));
}

export function guestCount() {
  return readLocal(GUEST).items.length;
}

// Moves what a visitor collected before logging in into their account.
export async function importGuestEntries(owner) {
  const guest = readLocal(GUEST).items;
  const mine = readLocal(owner).items;
  const have = new Set(mine.map((item) => item.artifactId));
  const incoming = guest.filter((item) => !have.has(item.artifactId));
  let result = { items: newestFirst(mine), mode: "cloud" };
  for (const entry of incoming) {
    result = await saveEntry(owner, entry);
  }
  removeKey(keyFor(GUEST));
  return { ...result, imported: incoming.length };
}

export function makeEntry(artifact, { note = "", priority = "look" } = {}) {
  const now = new Date().toISOString();
  return {
    artifactId: artifact.id,
    title: artifact.title,
    accession: artifact.accession,
    category: artifact.category,
    note: note.trim().slice(0, 200),
    priority: PRIORITIES.includes(priority) ? priority : "look",
    addedAt: now,
    updatedAt: now,
  };
}
