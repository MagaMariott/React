// One hook per API read. Pages call these and never build URLs or touch the cache.
import { artifactsUrl, artifactUrl, FACETS_URL, getArtifact, getArtifacts, getFacets } from "../services/api/artifacts.js";
import { exhibitionsUrl, exhibitionUrl, getExhibition, getExhibitions } from "../services/api/exhibitions.js";
import { getPlacements, placementsUrl } from "../services/api/placements.js";
import { getStats, statsUrl } from "../services/api/stats.js";
import { useQuery } from "./useQuery.js";

/** One page of the catalogue for the given filters. The previous page stays visible while loading. */
export function useArtifacts(query) {
  return useQuery(artifactsUrl(query), () => getArtifacts(query), { keepPrevious: true });
}

export function useArtifact(id) {
  return useQuery(artifactUrl(id), () => getArtifact(id));
}

export function useFacets() {
  return useQuery(FACETS_URL, getFacets);
}

export function useExhibitions(query = {}, options) {
  return useQuery(exhibitionsUrl(query), () => getExhibitions(query), { keepPrevious: true, ...options });
}

export function useExhibition(id, options) {
  return useQuery(exhibitionUrl(id), () => getExhibition(id), options);
}

export function usePlacements(query, options) {
  return useQuery(placementsUrl(query), () => getPlacements(query), options);
}

export function useStats(query = {}) {
  return useQuery(statsUrl(query), () => getStats(query), { keepPrevious: true });
}
