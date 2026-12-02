// Writes the seed data of the fake API into public/api/.
// The collection is invented for this project: every record is generated from the word
// lists below with a seeded random generator, so each run gives the same files.
//
//   node scripts/generate-data.mjs
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { checkPlacement } from "../src/services/placementRules.js";

const here = dirname(fileURLToPath(import.meta.url));
const outDir = join(here, "..", "public", "api");
const ARTIFACT_COUNT = 132;

function mulberry32(seed) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const random = mulberry32(20261203);
const pick = (list) => list[Math.floor(random() * list.length)];
const between = (min, max) => Math.floor(min + random() * (max - min + 1));
const chance = (share) => random() < share;

const categories = {
  Ceramics: {
    objects: ["Bowl", "Jug", "Storage jar", "Oil lamp", "Tile panel", "Dish", "Pilgrim flask", "Footed cup"],
    materials: ["Clay", "Glazed clay", "Porcelain"],
    lightSensitive: 0,
    size: [8, 60],
    value: [900, 60000],
  },
  Textiles: {
    objects: ["Wall hanging", "Saddle cloth", "Robe fragment", "Prayer rug", "Embroidered panel", "Felt carpet", "Sash"],
    materials: ["Silk", "Wool", "Cotton"],
    lightSensitive: 0.95,
    size: [40, 320],
    value: [2500, 140000],
  },
  Metalwork: {
    objects: ["Ewer", "Cauldron", "Mirror", "Incense burner", "Tray", "Lamp stand", "Belt plaque", "Bucket"],
    materials: ["Bronze", "Copper", "Silver", "Iron"],
    lightSensitive: 0,
    size: [6, 90],
    value: [1500, 180000],
  },
  Manuscripts: {
    objects: ["Folio", "Bound codex", "Scroll", "Land deed", "Star chart", "Illustrated leaf", "Letter"],
    materials: ["Paper", "Parchment", "Birch bark"],
    lightSensitive: 1,
    size: [14, 70],
    value: [3000, 220000],
  },
  "Arms and armour": {
    objects: ["Sabre", "Dagger", "Helmet", "Shield boss", "Quiver", "Mail shirt", "Stirrup pair", "Spearhead"],
    materials: ["Iron", "Steel", "Bronze", "Leather"],
    lightSensitive: 0.1,
    size: [12, 130],
    value: [1800, 160000],
  },
  Jewellery: {
    objects: ["Torque", "Earring pair", "Signet ring", "Pectoral", "Bracelet", "Diadem", "Amulet case", "Brooch"],
    materials: ["Gold", "Silver", "Carnelian", "Turquoise"],
    lightSensitive: 0,
    size: [2, 28],
    value: [4000, 260000],
  },
  Instruments: {
    objects: ["Long-necked lute", "Frame drum", "Bone flute", "Astrolabe", "Sundial", "Balance scale", "Jaw harp", "Sand clock"],
    materials: ["Wood", "Brass", "Bone", "Leather"],
    lightSensitive: 0.3,
    size: [8, 120],
    value: [1200, 120000],
  },
  Sculpture: {
    objects: ["Standing figure", "Stele", "Relief slab", "Bust", "Votive figurine", "Capital", "Animal figure", "Mask"],
    materials: ["Stone", "Terracotta", "Wood", "Bronze"],
    lightSensitive: 0.05,
    size: [10, 210],
    value: [2000, 240000],
  },
};

const motifs = [
  "fish motif",
  "pomegranate border",
  "running deer",
  "knotted interlace",
  "star lattice",
  "twin birds",
  "vine scroll",
  "rider scene",
  "wave band",
  "lotus rosette",
  "ram's horn pattern",
  "sun disc",
  "braided rim",
  "hunting frieze",
  "tulip sprays",
  "cloud collar",
  "chevron bands",
  "griffin pair",
];

const periods = [
  { name: "Bronze Age", from: -2200, to: -900, weight: 1 },
  { name: "Antiquity", from: -800, to: 400, weight: 2 },
  { name: "Early medieval", from: 500, to: 1000, weight: 2 },
  { name: "Medieval", from: 1001, to: 1450, weight: 3 },
  { name: "Early modern", from: 1451, to: 1800, weight: 3 },
  { name: "19th century", from: 1801, to: 1899, weight: 2 },
  { name: "20th century", from: 1900, to: 1975, weight: 1 },
];
const periodPool = periods.flatMap((period) => Array(period.weight).fill(period));

const regions = ["Central Asia", "Middle East", "East Asia", "South Asia", "Europe", "North Africa"];

const sources = [
  "the Tasbulak field survey",
  "a private bequest",
  "the Old Customs House transfer",
  "an exchange with a regional museum",
  "the river terrace excavation",
  "a purchase at a dealer's sale",
  "the university teaching collection",
  "a donation by the finder's family",
];

const surfaceNotes = [
  "Surface is stable with old repairs along one edge.",
  "Traces of the original pigment survive in the recesses.",
  "A hairline crack was consolidated during the last survey.",
  "Wear is even and consistent with long household use.",
  "The underside carries an old collector's label.",
  "Minor losses were filled and toned in an earlier treatment.",
  "Tool marks from the workshop are still readable.",
  "Kept in its original fitted box.",
];

const conditionPool = [1, 2, 2, 3, 3, 3, 3, 3, 4, 4, 4, 4, 4, 5, 5, 5];

function roundValue(value) {
  if (value > 50000) return Math.round(value / 5000) * 5000;
  if (value > 10000) return Math.round(value / 1000) * 1000;
  return Math.round(value / 100) * 100;
}

function describeYear(year) {
  return year < 0 ? `${Math.abs(year)} BCE` : `${year} CE`;
}

const categoryNames = Object.keys(categories);
const usedTitles = new Set();
const accessionCounters = {};
const artifacts = [];

for (let id = 1; id <= ARTIFACT_COUNT; id += 1) {
  const category = categoryNames[(id - 1) % categoryNames.length];
  const spec = categories[category];
  const period = pick(periodPool);
  const year = Math.round(between(period.from, period.to) / 5) * 5;
  const material = pick(spec.materials);
  const region = pick(regions);

  let title;
  do {
    title = `${pick(spec.objects)} with ${pick(motifs)}`;
  } while (usedTitles.has(title));
  usedTitles.add(title);

  const acquiredYear = between(1924, 2024);
  accessionCounters[acquiredYear] = (accessionCounters[acquiredYear] || 0) + 1;
  const accession = `VD.${acquiredYear}.${String(accessionCounters[acquiredYear]).padStart(3, "0")}`;

  let condition = pick(conditionPool);
  let baseStatus = "storage";
  const roll = random();
  if (roll < 0.08) {
    baseStatus = "conservation";
    condition = Math.min(condition, 2);
  } else if (roll < 0.14) {
    baseStatus = "loan";
    condition = Math.max(condition, 3);
  }

  const heightCm = between(spec.size[0], spec.size[1]);
  const widthCm = Math.max(2, Math.round(heightCm * (0.4 + random() * 0.9)));
  const ageBonus = year < 500 ? 1.5 : year < 1450 ? 1.2 : 1;
  const insuredValue = roundValue((spec.value[0] + random() * random() * (spec.value[1] - spec.value[0])) * ageBonus);
  const source = pick(sources);

  artifacts.push({
    id,
    accession,
    title,
    category,
    period: period.name,
    year,
    region,
    material,
    condition,
    lightSensitive: chance(spec.lightSensitive),
    heightCm,
    widthCm,
    weightKg: Number((0.1 + (heightCm * widthCm) / (category === "Textiles" || category === "Manuscripts" ? 6000 : 700)).toFixed(1)),
    insuredValue,
    acquiredYear,
    source,
    shelf: `R${between(1, 9)}-${pick(["A", "B", "C", "D", "E", "F"])}${between(1, 6)}`,
    baseStatus,
    description: `${title} in ${material.toLowerCase()}, ${region}, about ${describeYear(year)}. ${pick(surfaceNotes)} Entered the depot in ${acquiredYear} through ${source}.`,
  });
}

// Exhibitions the depot starts with, and the artifacts already standing in them.
const registrar = { uid: "registrar", email: "registrar@vitrine.depot" };
const exhibitions = [
  {
    id: 1,
    title: "Silk and Clay: Trade on the Steppe Roads",
    hall: "North hall",
    opensOn: "2026-10-01",
    closesOn: "2027-03-31",
    capacity: 14,
    insuranceCap: 900000,
    daylight: false,
    status: "open",
    note: "Core show of the season. Keep two cases free for late loans.",
  },
  {
    id: 2,
    title: "Metal at Work",
    hall: "Lower gallery",
    opensOn: "2027-02-01",
    closesOn: "2027-06-30",
    capacity: 10,
    insuranceCap: 500000,
    daylight: false,
    status: "planning",
    note: "Tools, vessels and fittings. Heavy plinths are already in the hall.",
  },
  {
    id: 3,
    title: "Paper Light",
    hall: "Glass corridor",
    opensOn: "2027-04-15",
    closesOn: "2027-08-15",
    capacity: 8,
    insuranceCap: 300000,
    daylight: true,
    status: "planning",
    note: "The corridor has daylight, so only light-safe objects can go here.",
  },
  {
    id: 4,
    title: "Winter Loans 2025",
    hall: "Rotunda",
    opensOn: "2025-12-01",
    closesOn: "2026-02-28",
    capacity: 6,
    insuranceCap: 200000,
    daylight: false,
    status: "closed",
    note: "Closed. Everything went back to the depot in March.",
  },
].map((exhibition) => ({
  ...exhibition,
  createdBy: registrar.uid,
  createdByEmail: registrar.email,
  createdAt: "2026-09-01T09:00:00.000Z",
  updatedAt: "2026-09-01T09:00:00.000Z",
}));

const placements = [];
const taken = new Set();
const usage = new Map(exhibitions.map((exhibition) => [exhibition.id, { placed: 0, insured: 0 }]));

function seedPlacements(exhibitionId, wanted, accept, placedAt, removedAt = null) {
  const exhibition = exhibitions.find((item) => item.id === exhibitionId);
  let added = 0;
  for (const artifact of artifacts) {
    if (added === wanted) break;
    if (taken.has(artifact.id) || !accept(artifact)) continue;
    const current = usage.get(exhibitionId);
    const problems = checkPlacement(
      { ...artifact, status: artifact.baseStatus },
      { ...exhibition, status: "open" },
      current,
    );
    if (problems.length > 0) continue;
    placements.push({
      id: placements.length + 1,
      artifactId: artifact.id,
      exhibitionId,
      placedBy: registrar.uid,
      placedByEmail: registrar.email,
      placedAt,
      note: "",
      insuredValue: artifact.insuredValue,
      removedAt,
      removedByEmail: removedAt ? registrar.email : null,
    });
    if (!removedAt) {
      taken.add(artifact.id);
      current.placed += 1;
      current.insured += artifact.insuredValue;
    }
    added += 1;
  }
}

seedPlacements(4, 4, (artifact) => artifact.id % 9 === 0, "2025-11-24T10:00:00.000Z", "2026-03-02T15:30:00.000Z");
seedPlacements(
  1,
  9,
  (artifact) => ["Ceramics", "Textiles", "Jewellery"].includes(artifact.category) && artifact.insuredValue < 90000,
  "2026-09-22T11:15:00.000Z",
);
seedPlacements(
  2,
  4,
  (artifact) => ["Metalwork", "Arms and armour", "Instruments"].includes(artifact.category) && artifact.insuredValue < 80000,
  "2026-11-18T14:40:00.000Z",
);

mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "artifacts.json"), `${JSON.stringify({ generatedFor: "Vitrine", artifacts })}\n`);
writeFileSync(join(outDir, "exhibitions.json"), `${JSON.stringify({ exhibitions, placements }, null, 2)}\n`);
writeFileSync(join(outDir, "ping.json"), '{"ok":true}\n');

console.log(`${artifacts.length} artifacts, ${exhibitions.length} exhibitions, ${placements.length} placements`);
