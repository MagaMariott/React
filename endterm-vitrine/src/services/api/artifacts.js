// Artifact endpoints (primary resource, read-only catalogue of 132 records).
import { api, buildUrl } from "./client.js";

/**
 * @typedef {Object} Artifact
 * @property {number} id
 * @property {string} accession      inventory number, e.g. "VD.1987.014"
 * @property {string} title
 * @property {string} category       Ceramics, Textiles, Metalwork, ...
 * @property {string} period         Bronze Age ... 20th century
 * @property {number} year           negative for BCE
 * @property {string} region
 * @property {string} material
 * @property {number} condition      1 (unstable) to 5 (excellent)
 * @property {boolean} lightSensitive
 * @property {number} heightCm
 * @property {number} widthCm
 * @property {number} weightKg
 * @property {number} insuredValue   US dollars
 * @property {number} acquiredYear
 * @property {string} source         how it entered the depot
 * @property {string} shelf          depot location, e.g. "R3-B2"
 * @property {string} description
 * @property {"storage"|"display"|"conservation"|"loan"} status  derived from placements
 * @property {number|null} exhibitionId    set while status is "display"
 * @property {string|null} exhibitionTitle
 * @property {number|null} placementId
 */

/**
 * @typedef {Object} ArtifactQuery
 * @property {string} [q]             search in title, accession, material, description
 * @property {string} [category]
 * @property {string} [period]
 * @property {string} [region]
 * @property {string} [material]
 * @property {string} [status]
 * @property {number} [minCondition]  1..5
 * @property {string} [sort]          title | year | insuredValue | condition | acquiredYear
 * @property {"asc"|"desc"} [order]
 * @property {number} [page]
 * @property {number} [pageSize]      12 | 24 | 48
 */

/** @param {ArtifactQuery} query */
export const artifactsUrl = (query) => buildUrl("/artifacts", query);
export const artifactUrl = (id) => `/artifacts/${encodeURIComponent(id)}`;
export const FACETS_URL = "/artifacts/facets";

/**
 * One page of the catalogue.
 * @param {ArtifactQuery} query
 * @returns {Promise<{items: Artifact[], page: number, pageSize: number, total: number, totalPages: number, catalogSize: number, cachedAt: number|null}>}
 */
export const getArtifacts = (query) => api.get(artifactsUrl(query));

/** @returns {Promise<{artifact: Artifact, cachedAt: number|null}>} rejects with status 404 for an unknown id */
export const getArtifact = (id) => api.get(artifactUrl(id));

/** The values each filter accepts, with counts. */
export const getFacets = () => api.get(FACETS_URL);
