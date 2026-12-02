// The rules that decide whether an artifact may go into an exhibition.
// One pure function, used in two places: the fake API enforces it when a placement is
// created, and the UI calls it to explain in advance why a button is disabled.

export const MIN_DISPLAY_CONDITION = 2;

export const CONDITION_LABELS = {
  1: "Unstable",
  2: "Fragile",
  3: "Fair",
  4: "Good",
  5: "Excellent",
};

export const STATUS_LABELS = {
  storage: "In depot",
  display: "On display",
  conservation: "In conservation",
  loan: "On outside loan",
};

/**
 * @param {{status: string, condition: number, lightSensitive: boolean, insuredValue: number}} artifact
 * @param {{status: string, capacity: number, insuranceCap: number, daylight: boolean}} exhibition
 * @param {{placed: number, insured: number}} usage what the exhibition already holds
 * @returns {{code: string, message: string}[]} empty when the placement is allowed
 */
export function checkPlacement(artifact, exhibition, usage) {
  const problems = [];

  if (artifact.status !== "storage") {
    problems.push({
      code: "artifact-unavailable",
      message: `The artifact is not in the depot (${STATUS_LABELS[artifact.status] || artifact.status}).`,
    });
  }
  if (artifact.condition < MIN_DISPLAY_CONDITION) {
    problems.push({
      code: "condition",
      message: "Condition is rated unstable. It has to be conserved before display.",
    });
  }
  if (exhibition.status === "closed") {
    problems.push({ code: "exhibition-closed", message: "The exhibition is closed." });
  }
  if (usage.placed >= exhibition.capacity) {
    problems.push({
      code: "capacity",
      message: `No free display case: ${usage.placed} of ${exhibition.capacity} are taken.`,
    });
  }
  if (usage.insured + artifact.insuredValue > exhibition.insuranceCap) {
    const left = Math.max(0, exhibition.insuranceCap - usage.insured);
    problems.push({
      code: "insurance",
      message: `Insured value exceeds what the policy has left ($${left.toLocaleString("en-US")}).`,
    });
  }
  if (artifact.lightSensitive && exhibition.daylight) {
    problems.push({
      code: "daylight",
      message: "Light-sensitive material cannot go into a hall with daylight.",
    });
  }

  return problems;
}
