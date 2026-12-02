// The fake API's database.
//
// - The artifact catalogue is read-only seed data. It is downloaded from api/artifacts.json
//   (the service worker keeps a copy, so it also loads offline).
// - Exhibitions and placements can change. They are seeded once from api/exhibitions.json
//   and afterwards live in localStorage, so every change survives a reload.
// - An artifact's status is not stored twice: it is "display" exactly when an active
//   placement points at it. Otherwise it is the status from the catalogue.
import { readJson, writeJson } from "../storage.js";
import { ServerError } from "./errors.js";

const BASE = import.meta.env.BASE_URL;
const DB_KEY = "db-v1";

const db = {
  artifacts: [],
  artifactsById: new Map(),
  exhibitions: [],
  placements: [],
  nextExhibitionId: 1,
  nextPlacementId: 1,
  catalogCachedAt: null,
};

let opening = null;

async function download(name) {
  let response;
  try {
    response = await fetch(`${BASE}api/${name}`, { headers: { Accept: "application/json" } });
  } catch {
    throw new ServerError(503, "offline", "The catalogue could not be downloaded. Check the connection and retry.");
  }
  if (!response.ok) {
    throw new ServerError(503, "offline", "The catalogue is not available right now. Retry in a moment.");
  }
  return {
    data: await response.json(),
    // Set by the service worker when it answers from its saved copy.
    cachedAt: response.headers.get("X-SW-Cached-At"),
  };
}

async function loadCatalog() {
  const catalog = await download("artifacts.json");
  db.artifacts = catalog.data.artifacts;
  db.artifactsById = new Map(db.artifacts.map((artifact) => [artifact.id, artifact]));
  db.catalogCachedAt = Number(catalog.cachedAt) || null;
}

// Called after a reconnect: if the catalogue came from the saved copy, fetch it again.
export async function reloadCatalog() {
  if (!opening) return;
  await opening;
  if (db.catalogCachedAt) await loadCatalog();
}

async function load() {
  await loadCatalog();

  const saved = readJson(DB_KEY);
  if (saved && Array.isArray(saved.exhibitions) && Array.isArray(saved.placements)) {
    Object.assign(db, saved);
    return;
  }

  await seedRecords();
}

// Start (or start again) from the exhibitions and placements shipped with the site.
export async function seedRecords() {
  const seed = await download("exhibitions.json");
  db.exhibitions = seed.data.exhibitions;
  db.placements = seed.data.placements;
  db.nextExhibitionId = Math.max(0, ...db.exhibitions.map((item) => item.id)) + 1;
  db.nextPlacementId = Math.max(0, ...db.placements.map((item) => item.id)) + 1;
  persist();
}

// Every request waits for this. A failed load is forgotten, so the next request retries.
export function openDb() {
  if (!opening) {
    opening = load().catch((error) => {
      opening = null;
      throw error;
    });
  }
  return opening.then(() => db);
}

export function persist() {
  writeJson(DB_KEY, {
    exhibitions: db.exhibitions,
    placements: db.placements,
    nextExhibitionId: db.nextExhibitionId,
    nextPlacementId: db.nextPlacementId,
  });
}

export function activePlacements() {
  return db.placements.filter((placement) => !placement.removedAt);
}

// artifactId -> the placement that currently holds it.
export function placementIndex() {
  return new Map(activePlacements().map((placement) => [placement.artifactId, placement]));
}

// What an exhibition currently holds: number of cases used and insured value on show.
export function usageOf(exhibitionId) {
  return activePlacements()
    .filter((placement) => placement.exhibitionId === exhibitionId)
    .reduce(
      (usage, placement) => ({
        placed: usage.placed + 1,
        insured: usage.insured + placement.insuredValue,
      }),
      { placed: 0, insured: 0 },
    );
}

// The catalogue record joined with where the artifact is right now.
export function artifactView(artifact, index = placementIndex()) {
  const placement = index.get(artifact.id);
  const exhibition = placement ? db.exhibitions.find((item) => item.id === placement.exhibitionId) : null;
  const { baseStatus, ...record } = artifact;
  return {
    ...record,
    status: placement ? "display" : baseStatus,
    exhibitionId: exhibition ? exhibition.id : null,
    exhibitionTitle: exhibition ? exhibition.title : null,
    placementId: placement ? placement.id : null,
  };
}

export function exhibitionView(exhibition) {
  const usage = usageOf(exhibition.id);
  return {
    ...exhibition,
    usage,
    freeCases: Math.max(0, exhibition.capacity - usage.placed),
    insuranceLeft: Math.max(0, exhibition.insuranceCap - usage.insured),
  };
}
