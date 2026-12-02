// Turning API values into text for the screen.
import { CONDITION_LABELS, STATUS_LABELS } from "./placementRules.js";

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const compactMoney = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  notation: "compact",
  maximumFractionDigits: 1,
});
const day = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" });
const dayTime = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

export const formatMoney = (value) => money.format(value || 0);
export const formatCompactMoney = (value) => compactMoney.format(value || 0);
export const formatYear = (year) => (year < 0 ? `${Math.abs(year)} BCE` : `${year} CE`);
export const formatCondition = (value) => `${CONDITION_LABELS[value] || "Unknown"} (${value}/5)`;
export const formatStatus = (status) => STATUS_LABELS[status] || status;

export function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : day.format(date);
}

export function formatDateTime(value) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : dayTime.format(date);
}

export function formatAge(timestamp) {
  const seconds = Math.max(0, Math.round((Date.now() - timestamp) / 1000));
  if (seconds < 5) return "just now";
  if (seconds < 60) return `${seconds} s ago`;
  return `${Math.round(seconds / 60)} min ago`;
}

export const SORT_LABELS = {
  title: "Title",
  year: "Date made",
  insuredValue: "Insured value",
  condition: "Condition",
  acquiredYear: "Year acquired",
};

export const plural = (count, one, many = `${one}s`) => `${count} ${count === 1 ? one : many}`;
