// Maintenance endpoint: put the depot records back to the state shipped with the site.
import { invalidate } from "../queryCache.js";
import { api } from "./client.js";

/**
 * Deletes every exhibition and placement made in this browser and reseeds the originals.
 * The artifact catalogue is read-only, so it is not affected.
 * @param {{uid: string, email: string}} actor
 * @returns {Promise<{exhibitions: number, placements: number}>}
 */
export async function resetDepot(actor) {
  const result = await api.post("/reset", { actor });
  // Everything on screen may now be wrong, so every cached answer is dropped.
  invalidate(["/"]);
  return result;
}
