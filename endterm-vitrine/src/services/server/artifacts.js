// GET /artifacts, GET /artifacts/facets, GET /artifacts/:id
import { artifactView, placementIndex } from "./db.js";
import { notFound, toId } from "./errors.js";

const SORT_FIELDS = ["title", "year", "insuredValue", "condition", "acquiredYear"];
const PAGE_SIZES = [12, 24, 48];
const EXACT_FILTERS = ["category", "period", "region", "material", "status"];

// The fields a card needs. The details endpoint returns the full record.
function summary(artifact) {
  return {
    id: artifact.id,
    accession: artifact.accession,
    title: artifact.title,
    category: artifact.category,
    period: artifact.period,
    year: artifact.year,
    region: artifact.region,
    material: artifact.material,
    condition: artifact.condition,
    lightSensitive: artifact.lightSensitive,
    insuredValue: artifact.insuredValue,
    status: artifact.status,
    exhibitionId: artifact.exhibitionId,
    exhibitionTitle: artifact.exhibitionTitle,
  };
}

// Search, the six filters, sorting and pagination all happen here, from the query
// parameters. The client only ever receives one page.
export function listArtifacts(db, { query }) {
  const search = (query.get("q") || "").trim().toLowerCase();
  const minCondition = Number(query.get("minCondition")) || 0;
  const sort = SORT_FIELDS.includes(query.get("sort")) ? query.get("sort") : "title";
  const direction = query.get("order") === "desc" ? -1 : 1;
  const pageSize = PAGE_SIZES.includes(Number(query.get("pageSize"))) ? Number(query.get("pageSize")) : PAGE_SIZES[0];

  const index = placementIndex();
  let rows = db.artifacts.map((artifact) => artifactView(artifact, index));

  if (search) {
    rows = rows.filter((artifact) =>
      [artifact.title, artifact.accession, artifact.material, artifact.description]
        .join(" ")
        .toLowerCase()
        .includes(search),
    );
  }
  for (const field of EXACT_FILTERS) {
    const wanted = query.get(field);
    if (wanted) rows = rows.filter((artifact) => artifact[field] === wanted);
  }
  if (minCondition > 0) rows = rows.filter((artifact) => artifact.condition >= minCondition);

  rows.sort((a, b) => {
    const left = a[sort];
    const right = b[sort];
    const order = typeof left === "string" ? left.localeCompare(right) : left - right;
    return (order || a.id - b.id) * direction;
  });

  const total = rows.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(Math.max(1, Number(query.get("page")) || 1), totalPages);
  const start = (page - 1) * pageSize;

  return {
    items: rows.slice(start, start + pageSize).map(summary),
    page,
    pageSize,
    total,
    totalPages,
    catalogSize: db.artifacts.length,
    cachedAt: db.catalogCachedAt,
  };
}

function countBy(rows, field) {
  const counts = new Map();
  rows.forEach((row) => counts.set(row[field], (counts.get(row[field]) || 0) + 1));
  return [...counts.entries()]
    .map(([value, count]) => ({ value, count }))
    .sort((a, b) => a.value.localeCompare(b.value));
}

// The values each filter can take, so the UI does not hardcode them.
export function getFacets(db) {
  const periods = countBy(db.artifacts, "period");
  // Periods read better in time order than alphabetically.
  const firstYear = (name) => Math.min(...db.artifacts.filter((item) => item.period === name).map((item) => item.year));
  periods.sort((a, b) => firstYear(a.value) - firstYear(b.value));

  return {
    category: countBy(db.artifacts, "category"),
    period: periods,
    region: countBy(db.artifacts, "region"),
    material: countBy(db.artifacts, "material"),
    status: ["storage", "display", "conservation", "loan"],
    condition: [1, 2, 3, 4, 5],
    sort: SORT_FIELDS,
    pageSize: PAGE_SIZES,
  };
}

export function getArtifact(db, { params }) {
  const id = toId(params.id);
  const artifact = id ? db.artifactsById.get(id) : null;
  if (!artifact) throw notFound("Artifact", params.id);
  return { artifact: artifactView(artifact), cachedAt: db.catalogCachedAt };
}
