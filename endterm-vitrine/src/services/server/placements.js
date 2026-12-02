// The business operation: placing an artifact (primary entity) into an exhibition
// (secondary entity) creates a placement (third resource).
// GET /placements, POST /placements, POST /placements/:id/return
import { checkPlacement } from "../placementRules.js";
import { artifactView, persist, usageOf } from "./db.js";
import { notFound, requireActor, ServerError, toId } from "./errors.js";

function placementView(db, placement) {
  const artifact = db.artifactsById.get(placement.artifactId);
  const exhibition = db.exhibitions.find((item) => item.id === placement.exhibitionId);
  return {
    ...placement,
    active: !placement.removedAt,
    artifactTitle: artifact ? artifact.title : "Unknown artifact",
    artifactAccession: artifact ? artifact.accession : "",
    artifactCategory: artifact ? artifact.category : "",
    // The exhibition can be gone: deleting one keeps its placements as history,
    // together with the title it had.
    exhibitionTitle: exhibition ? exhibition.title : `${placement.exhibitionTitle || "Exhibition"} (deleted)`,
    exhibitionExists: Boolean(exhibition),
  };
}

export function listPlacements(db, { query }) {
  const artifactId = toId(query.get("artifactId"));
  const exhibitionId = toId(query.get("exhibitionId"));
  const userId = query.get("userId");
  const active = query.get("active");
  const limit = Number(query.get("limit")) || 0;

  let rows = db.placements;
  if (artifactId) rows = rows.filter((placement) => placement.artifactId === artifactId);
  if (exhibitionId) rows = rows.filter((placement) => placement.exhibitionId === exhibitionId);
  if (userId) rows = rows.filter((placement) => placement.placedBy === userId);
  if (active === "true") rows = rows.filter((placement) => !placement.removedAt);
  if (active === "false") rows = rows.filter((placement) => placement.removedAt);

  const sorted = [...rows].sort((a, b) => b.placedAt.localeCompare(a.placedAt) || b.id - a.id);
  const total = sorted.length;
  return {
    items: (limit > 0 ? sorted.slice(0, limit) : sorted).map((placement) => placementView(db, placement)),
    total,
  };
}

// 1. both records must exist, 2. every placement rule must pass,
// 3. then the placement is written, which is what changes the artifact's status,
//    the exhibition's free cases and the insurance left.
export function createPlacement(db, { body }) {
  const actor = requireActor(body);
  const artifactId = toId(body.artifactId);
  const exhibitionId = toId(body.exhibitionId);
  const record = artifactId ? db.artifactsById.get(artifactId) : null;
  const exhibition = exhibitionId ? db.exhibitions.find((item) => item.id === exhibitionId) : null;
  if (!record) throw notFound("Artifact", body.artifactId);
  if (!exhibition) throw notFound("Exhibition", body.exhibitionId);

  const artifact = artifactView(record);
  const problems = checkPlacement(artifact, exhibition, usageOf(exhibition.id));
  if (problems.length > 0) {
    throw new ServerError(409, "placement-refused", problems[0].message, { problems });
  }

  const placement = {
    id: db.nextPlacementId,
    artifactId,
    exhibitionId,
    placedBy: actor.uid,
    placedByEmail: actor.email,
    placedAt: new Date().toISOString(),
    note: String(body.note || "").trim().slice(0, 160),
    insuredValue: artifact.insuredValue,
    removedAt: null,
    removedByEmail: null,
  };
  db.nextPlacementId += 1;
  db.placements.push(placement);
  persist();

  const usage = usageOf(exhibition.id);
  return {
    placement: placementView(db, placement),
    artifact: artifactView(record),
    exhibition: { id: exhibition.id, title: exhibition.title, capacity: exhibition.capacity, usage },
  };
}

export function returnPlacement(db, { params, body }) {
  const actor = requireActor(body);
  const id = toId(params.id);
  const placement = id ? db.placements.find((item) => item.id === id) : null;
  if (!placement) throw notFound("Placement", params.id);
  if (placement.removedAt) {
    throw new ServerError(409, "already-returned", "This artifact was already returned to the depot.");
  }
  placement.removedAt = new Date().toISOString();
  placement.removedByEmail = actor.email;
  persist();
  return { placement: placementView(db, placement) };
}
