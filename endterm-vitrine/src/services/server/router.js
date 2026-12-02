// The fake backend's router: matches "METHOD /path?query" to a handler, the way a real
// server would. Handlers return plain data or throw a ServerError.
import { getArtifact, getFacets, listArtifacts } from "./artifacts.js";
import { openDb, seedRecords } from "./db.js";
import { requireActor, ServerError } from "./errors.js";
import {
  createExhibition,
  deleteExhibition,
  getExhibition,
  listExhibitions,
  updateExhibition,
} from "./exhibitions.js";
import { createPlacement, listPlacements, returnPlacement } from "./placements.js";
import { getStats } from "./stats.js";

const routes = [
  ["GET", "/artifacts", listArtifacts],
  ["GET", "/artifacts/facets", getFacets],
  ["GET", "/artifacts/:id", getArtifact],
  ["GET", "/exhibitions", listExhibitions],
  ["POST", "/exhibitions", createExhibition],
  ["GET", "/exhibitions/:id", getExhibition],
  ["PUT", "/exhibitions/:id", updateExhibition],
  ["DELETE", "/exhibitions/:id", deleteExhibition],
  ["GET", "/placements", listPlacements],
  ["POST", "/placements", createPlacement],
  ["POST", "/placements/:id/return", returnPlacement],
  ["GET", "/stats", getStats],
  ["POST", "/reset", resetDepot],
].map(([method, pattern, handler]) => ({ method, parts: pattern.split("/").filter(Boolean), handler }));

// Handlers that answer "201 Created" instead of "200 OK".
const CREATES = new Set([createExhibition, createPlacement]);

// POST /reset: throw away every change and reseed exhibitions and placements.
async function resetDepot(db, { body }) {
  requireActor(body);
  await seedRecords();
  return { exhibitions: db.exhibitions.length, placements: db.placements.length };
}

function match(method, pathname) {
  const parts = pathname.split("/").filter(Boolean);
  // Exact segments win over ":id", so /artifacts/facets is not read as an id.
  const candidates = routes
    .filter((route) => route.method === method && route.parts.length === parts.length)
    .sort((a, b) => a.parts.filter((p) => p.startsWith(":")).length - b.parts.filter((p) => p.startsWith(":")).length);

  for (const route of candidates) {
    const params = {};
    const fits = route.parts.every((part, index) => {
      if (part.startsWith(":")) {
        params[part.slice(1)] = decodeURIComponent(parts[index]);
        return true;
      }
      return part === parts[index];
    });
    if (fits) return { handler: route.handler, params };
  }
  return null;
}

/**
 * @param {string} method GET, POST, PUT or DELETE
 * @param {string} url path with query string, e.g. "/artifacts?category=Ceramics&page=2"
 * @param {object} [body] parsed request body
 * @returns {Promise<{status: number, body: object}>}
 */
export async function handle(method, url, body) {
  try {
    const { pathname, searchParams } = new URL(url, "https://vitrine.invalid");
    const route = match(method, pathname);
    if (!route) throw new ServerError(404, "no-route", `No endpoint for ${method} ${pathname}.`);
    const db = await openDb();
    const result = await route.handler(db, { params: route.params, query: searchParams, body: body || {} });
    return { status: CREATES.has(route.handler) ? 201 : 200, body: result };
  } catch (error) {
    if (error instanceof ServerError) {
      return {
        status: error.status,
        body: { error: { code: error.code, message: error.message, details: error.details } },
      };
    }
    console.error(error);
    return { status: 500, body: { error: { code: "server", message: "The depot server failed. Try again." } } };
  }
}
