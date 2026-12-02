// Dashboard numbers, calculated by the API from the current records.
import { api, buildUrl } from "./client.js";

/** @param {{region?: string}} query */
export const statsUrl = (query = {}) => buildUrl("/stats", query);

/**
 * @returns {Promise<{
 *   region: string, regions: string[],
 *   totals: {artifacts: number, onDisplay: number, inDepot: number, unavailable: number, displayShare: number,
 *            insuredTotal: number, insuredOnDisplay: number, averageCondition: number, needConservation: number},
 *   exhibitions: {total: number, running: number, casesUsed: number, casesTotal: number},
 *   byCategory: {key: string, count: number, onDisplay: number, insured: number}[],
 *   byStatus: {key: string, count: number, onDisplay: number, insured: number}[],
 *   byExhibition: {id: number, title: string, status: string, placed: number, capacity: number}[],
 *   generatedAt: string
 * }>}
 */
export const getStats = (query) => api.get(statsUrl(query));
