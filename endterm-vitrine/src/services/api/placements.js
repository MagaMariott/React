// Placement endpoints (third resource). A placement links one artifact to one exhibition.
import { invalidate } from "../queryCache.js";
import { api, buildUrl } from "./client.js";

/**
 * @typedef {Object} Placement
 * @property {number} id
 * @property {number} artifactId
 * @property {number} exhibitionId
 * @property {string} placedBy         uid
 * @property {string} placedByEmail
 * @property {string} placedAt         ISO date
 * @property {string} note
 * @property {number} insuredValue     value counted against the exhibition's policy
 * @property {string|null} removedAt   ISO date once returned to the depot
 * @property {string|null} removedByEmail
 * @property {boolean} active          calculated: not yet returned
 * @property {string} artifactTitle    joined by the API
 * @property {string} artifactAccession
 * @property {string} exhibitionTitle  joined by the API
 */

/** @param {{artifactId?: number, exhibitionId?: number, userId?: string, active?: boolean, limit?: number}} query */
export const placementsUrl = (query = {}) => buildUrl("/placements", query);

const AFFECTED = ["/placements", "/artifacts", "/exhibitions", "/stats"];

/** @returns {Promise<{items: Placement[], total: number}>} */
export const getPlacements = (query) => api.get(placementsUrl(query));

/**
 * The business operation. Rejects with status 409 and details.problems when a rule fails.
 * @param {{artifactId: number, exhibitionId: number, note?: string}} input
 * @param {{uid: string, email: string}} actor
 */
export async function placeArtifact(input, actor) {
  const result = await api.post("/placements", { ...input, actor });
  invalidate(AFFECTED);
  return result;
}

/** Sends the artifact back to the depot. */
export async function returnArtifact(placementId, actor) {
  const result = await api.post(`/placements/${encodeURIComponent(placementId)}/return`, { actor });
  invalidate(AFFECTED);
  return result.placement;
}
