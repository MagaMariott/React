import { useCallback, useMemo } from "react";
import { useSearchParams } from "react-router";

// The address bar is the single source of truth for the catalogue view:
// /artifacts?q=bowl&category=Ceramics&sort=year&order=desc&page=2&pageSize=24
// Refresh, back/forward and a shared link all restore the same view.
export const DEFAULTS = {
  q: "",
  category: "",
  period: "",
  region: "",
  material: "",
  status: "",
  minCondition: "",
  sort: "title",
  order: "asc",
  page: 1,
  pageSize: 12,
};

const FILTER_KEYS = ["category", "period", "region", "material", "status", "minCondition"];

function read(params) {
  const page = Number(params.get("page"));
  const pageSize = Number(params.get("pageSize"));
  return {
    q: params.get("q") || "",
    category: params.get("category") || "",
    period: params.get("period") || "",
    region: params.get("region") || "",
    material: params.get("material") || "",
    status: params.get("status") || "",
    minCondition: params.get("minCondition") || "",
    sort: params.get("sort") || DEFAULTS.sort,
    order: params.get("order") === "desc" ? "desc" : "asc",
    page: Number.isInteger(page) && page > 0 ? page : 1,
    pageSize: [12, 24, 48].includes(pageSize) ? pageSize : DEFAULTS.pageSize,
  };
}

export function useArtifactFilters() {
  const [params, setParams] = useSearchParams();
  // The string, not the object, is the dependency: equal strings mean equal filters,
  // so `filters` keeps its identity and nothing downstream refetches.
  const paramText = params.toString();
  const filters = useMemo(() => read(new URLSearchParams(paramText)), [paramText]);

  /**
   * @param {Partial<typeof DEFAULTS>} patch values to change
   * @param {{replace?: boolean}} [options] replace avoids a history entry per keystroke
   */
  const update = useCallback(
    (patch, { replace = false } = {}) => {
      setParams(
        (previous) => {
          const current = read(previous);
          // Any change other than the page itself starts again from page 1.
          const next = { ...current, ...patch, page: "page" in patch ? patch.page : 1 };
          const result = new URLSearchParams();
          Object.keys(DEFAULTS).forEach((key) => {
            // Defaults stay out of the address to keep it short.
            if (String(next[key]) !== String(DEFAULTS[key])) result.set(key, String(next[key]));
          });
          return result;
        },
        { replace },
      );
    },
    [setParams],
  );

  const reset = useCallback(() => setParams(new URLSearchParams()), [setParams]);

  const activeFilters = FILTER_KEYS.filter((key) => filters[key] !== "").length + (filters.q ? 1 : 0);

  return { filters, update, reset, activeFilters };
}
