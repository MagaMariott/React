// Exhibition endpoints (secondary resource, full CRUD).
import { invalidate } from "../queryCache.js";
import { api, buildUrl } from "./client.js";

/**
 * @typedef {Object} Exhibition
 * @property {number} id
 * @property {string} title          3..70 characters, unique
 * @property {string} hall
 * @property {string} opensOn        YYYY-MM-DD
 * @property {string} closesOn       YYYY-MM-DD, after opensOn
 * @property {number} capacity       number of display cases, 1..40
 * @property {number} insuranceCap   US dollars the policy covers, at least 1000
 * @property {boolean} daylight      true when the hall has daylight
 * @property {"planning"|"open"|"closed"} status
 * @property {string} note
 * @property {string} createdBy      uid
 * @property {string} createdByEmail
 * @property {string} createdAt      ISO date
 * @property {string} updatedAt      ISO date
 * @property {{placed: number, insured: number}} usage  calculated by the API
 * @property {number} freeCases      calculated by the API
 * @property {number} insuranceLeft  calculated by the API
 */

/** @typedef {{uid: string, email: string}} Actor the signed-in user making a change */

export const exhibitionsUrl = (query = {}) => buildUrl("/exhibitions", query);
export const exhibitionUrl = (id) => `/exhibitions/${encodeURIComponent(id)}`;

// A change to exhibitions can change artifact statuses and the dashboard as well.
const AFFECTED = ["/exhibitions", "/artifacts", "/placements", "/stats"];

/** @returns {Promise<{items: Exhibition[], total: number, halls: string[], statuses: string[]}>} */
export const getExhibitions = (query) => api.get(exhibitionsUrl(query));

/** @returns {Promise<{exhibition: Exhibition, halls: string[], statuses: string[]}>} */
export const getExhibition = (id) => api.get(exhibitionUrl(id));

/** Rejects with status 422 and details.fields when validation fails. */
export async function createExhibition(exhibition, actor) {
  const result = await api.post("/exhibitions", { exhibition, actor });
  invalidate(AFFECTED);
  return result.exhibition;
}

export async function updateExhibition(id, exhibition, actor) {
  const result = await api.put(exhibitionUrl(id), { exhibition, actor });
  invalidate(AFFECTED);
  return result.exhibition;
}

/** @returns {Promise<{deletedId: number, title: string, returned: number}>} */
export async function deleteExhibition(id, actor) {
  const result = await api.delete(exhibitionUrl(id), { actor });
  invalidate(AFFECTED);
  return result;
}
