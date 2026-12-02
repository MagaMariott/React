// Full CRUD for exhibitions: GET/POST /exhibitions, GET/PUT/DELETE /exhibitions/:id
import { activePlacements, exhibitionView, persist, usageOf } from "./db.js";
import { notFound, requireActor, ServerError, toId } from "./errors.js";

export const HALLS = ["North hall", "Rotunda", "Lower gallery", "Glass corridor", "Print room"];
export const EXHIBITION_STATUSES = ["planning", "open", "closed"];

function find(db, rawId) {
  const id = toId(rawId);
  const exhibition = id ? db.exhibitions.find((item) => item.id === id) : null;
  if (!exhibition) throw notFound("Exhibition", rawId);
  return exhibition;
}

// Returns a clean record or throws 422 with one message per invalid field.
function validate(db, input, current = null) {
  const errors = {};
  const title = String(input.title || "").trim();
  const hall = String(input.hall || "");
  const opensOn = String(input.opensOn || "");
  const closesOn = String(input.closesOn || "");
  const capacity = Number(input.capacity);
  const insuranceCap = Number(input.insuranceCap);
  const status = String(input.status || "planning");
  const note = String(input.note || "").trim();
  const isDate = (value) => /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value));

  if (title.length < 3) errors.title = "Give the exhibition a title of at least 3 characters.";
  else if (title.length > 70) errors.title = "Keep the title under 70 characters.";
  else if (
    db.exhibitions.some(
      (item) => item.title.toLowerCase() === title.toLowerCase() && (!current || item.id !== current.id),
    )
  ) {
    errors.title = "Another exhibition already has this title.";
  }
  if (!HALLS.includes(hall)) errors.hall = "Choose a hall.";
  if (!isDate(opensOn)) errors.opensOn = "Enter the opening date.";
  if (!isDate(closesOn)) errors.closesOn = "Enter the closing date.";
  else if (isDate(opensOn) && closesOn <= opensOn) errors.closesOn = "Closing has to be after opening.";
  if (!Number.isInteger(capacity) || capacity < 1 || capacity > 40) {
    errors.capacity = "Display cases: a whole number from 1 to 40.";
  }
  if (!Number.isFinite(insuranceCap) || insuranceCap < 1000) {
    errors.insuranceCap = "Insurance cap: at least $1,000.";
  }
  if (!EXHIBITION_STATUSES.includes(status)) errors.status = "Choose a status.";
  if (note.length > 240) errors.note = "Keep the note under 240 characters.";

  // An exhibition that already holds artifacts cannot shrink below what it holds.
  if (current) {
    const usage = usageOf(current.id);
    if (!errors.capacity && capacity < usage.placed) {
      errors.capacity = `${usage.placed} cases are in use. Return artifacts before lowering this.`;
    }
    if (!errors.insuranceCap && insuranceCap < usage.insured) {
      errors.insuranceCap = `$${usage.insured.toLocaleString("en-US")} is already on show. The cap cannot go below it.`;
    }
  }

  if (Object.keys(errors).length > 0) {
    throw new ServerError(422, "validation", "Some fields need attention.", { fields: errors });
  }
  return { title, hall, opensOn, closesOn, capacity, insuranceCap, daylight: Boolean(input.daylight), status, note };
}

export function listExhibitions(db, { query }) {
  const search = (query.get("q") || "").trim().toLowerCase();
  const status = query.get("status");
  const createdBy = query.get("createdBy");
  let rows = db.exhibitions.map(exhibitionView);
  if (createdBy) rows = rows.filter((item) => item.createdBy === createdBy);
  if (search) rows = rows.filter((item) => `${item.title} ${item.hall}`.toLowerCase().includes(search));
  if (status) rows = rows.filter((item) => item.status === status);
  // Open first, then planned, then closed; inside each group by opening date.
  const rank = { open: 0, planning: 1, closed: 2 };
  rows.sort((a, b) => rank[a.status] - rank[b.status] || a.opensOn.localeCompare(b.opensOn) || a.id - b.id);
  return { items: rows, total: rows.length, halls: HALLS, statuses: EXHIBITION_STATUSES };
}

export function getExhibition(db, { params }) {
  return { exhibition: exhibitionView(find(db, params.id)), halls: HALLS, statuses: EXHIBITION_STATUSES };
}

export function createExhibition(db, { body }) {
  const actor = requireActor(body);
  const record = validate(db, body.exhibition || {});
  const now = new Date().toISOString();
  const exhibition = {
    id: db.nextExhibitionId,
    ...record,
    createdBy: actor.uid,
    createdByEmail: actor.email,
    createdAt: now,
    updatedAt: now,
  };
  db.nextExhibitionId += 1;
  db.exhibitions.push(exhibition);
  persist();
  return { exhibition: exhibitionView(exhibition) };
}

export function updateExhibition(db, { params, body }) {
  requireActor(body);
  const current = find(db, params.id);
  const record = validate(db, body.exhibition || {}, current);
  Object.assign(current, record, { updatedAt: new Date().toISOString() });
  persist();
  return { exhibition: exhibitionView(current) };
}

// Deleting an exhibition sends everything it holds back to the depot first.
export function deleteExhibition(db, { params, body }) {
  const actor = requireActor(body);
  const current = find(db, params.id);
  const now = new Date().toISOString();
  const held = activePlacements().filter((placement) => placement.exhibitionId === current.id);
  held.forEach((placement) => {
    placement.removedAt = now;
    placement.removedByEmail = actor.email;
  });
  // Past placements stay as history, so they keep the title of the deleted exhibition.
  db.placements
    .filter((placement) => placement.exhibitionId === current.id)
    .forEach((placement) => {
      placement.exhibitionTitle = current.title;
    });
  db.exhibitions = db.exhibitions.filter((item) => item.id !== current.id);
  persist();
  return { deletedId: current.id, title: current.title, returned: held.length };
}
