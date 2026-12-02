// GET /stats?region= — every number is calculated from the current records.
import { artifactView, exhibitionView, placementIndex } from "./db.js";

function breakdown(rows, field, order = null) {
  const groups = new Map();
  rows.forEach((row) => {
    const group = groups.get(row[field]) || { key: row[field], count: 0, onDisplay: 0, insured: 0 };
    group.count += 1;
    group.insured += row.insuredValue;
    if (row.status === "display") group.onDisplay += 1;
    groups.set(row[field], group);
  });
  const list = [...groups.values()];
  if (order) return list.sort((a, b) => order.indexOf(a.key) - order.indexOf(b.key));
  return list.sort((a, b) => b.count - a.count || String(a.key).localeCompare(String(b.key)));
}

export function getStats(db, { query }) {
  const region = query.get("region") || "";
  const index = placementIndex();
  const all = db.artifacts.map((artifact) => artifactView(artifact, index));
  const rows = region ? all.filter((artifact) => artifact.region === region) : all;

  const onDisplay = rows.filter((artifact) => artifact.status === "display");
  const inDepot = rows.filter((artifact) => artifact.status === "storage");
  const sum = (list, field) => list.reduce((total, item) => total + item[field], 0);

  const exhibitions = db.exhibitions.map(exhibitionView);
  const running = exhibitions.filter((exhibition) => exhibition.status !== "closed");

  return {
    region,
    regions: [...new Set(all.map((artifact) => artifact.region))].sort(),
    totals: {
      artifacts: rows.length,
      onDisplay: onDisplay.length,
      inDepot: inDepot.length,
      unavailable: rows.length - onDisplay.length - inDepot.length,
      displayShare: rows.length ? Math.round((onDisplay.length / rows.length) * 100) : 0,
      insuredTotal: sum(rows, "insuredValue"),
      insuredOnDisplay: sum(onDisplay, "insuredValue"),
      averageCondition: rows.length ? Number((sum(rows, "condition") / rows.length).toFixed(1)) : 0,
      needConservation: rows.filter((artifact) => artifact.condition <= 2).length,
    },
    exhibitions: {
      total: exhibitions.length,
      running: running.length,
      casesUsed: sum(running.map((exhibition) => exhibition.usage), "placed"),
      casesTotal: sum(running, "capacity"),
    },
    byCategory: breakdown(rows, "category"),
    byStatus: breakdown(rows, "status", ["storage", "display", "conservation", "loan"]),
    byExhibition: running.map((exhibition) => ({
      id: exhibition.id,
      title: exhibition.title,
      status: exhibition.status,
      placed: exhibition.usage.placed,
      capacity: exhibition.capacity,
    })),
    generatedAt: new Date().toISOString(),
  };
}
