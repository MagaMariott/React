import { useCallback, useEffect, useMemo } from "react";
import ArtifactCard from "../components/ArtifactCard.jsx";
import CachedNotice from "../components/CachedNotice.jsx";
import DataStamp from "../components/DataStamp.jsx";
import { EmptyState, ErrorState, Loading } from "../components/Feedback.jsx";
import FilterBar from "../components/FilterBar.jsx";
import Pagination from "../components/Pagination.jsx";
import { useArtifactFilters } from "../hooks/useArtifactFilters.js";
import { useArtifacts, useFacets } from "../hooks/useData.js";
import { useDocumentTitle } from "../hooks/useDocumentTitle.js";
import { useSearchInput } from "../hooks/useSearchInput.js";
import { plural } from "../services/format.js";

export default function ArtifactList() {
  useDocumentTitle("Catalogue");
  const { filters, update, reset, activeFilters } = useArtifactFilters();
  const facets = useFacets();

  // The filters object comes from the URL. The same URL gives the same request, and
  // the request URL is the cache key, so an unchanged view never asks twice.
  const list = useArtifacts(filters);

  // Typing changes `search` at once; the URL (and so the request) follows 350 ms after
  // the last keystroke. replace: one history entry for a whole typed word.
  const commitSearch = useCallback((q) => update({ q }, { replace: true }), [update]);
  const [search, setSearch] = useSearchInput(filters.q, commitSearch);

  const data = list.data;

  // The API clamps the page (for example ?page=99 with 3 pages). Put the real page
  // back into the address so it stays truthful.
  useEffect(() => {
    if (data && !list.isPrevious && data.page !== filters.page) update({ page: data.page }, { replace: true });
  }, [data, list.isPrevious, filters.page, update]);

  const handlePage = useCallback((page) => update({ page }), [update]);
  const handlePageSize = useCallback((pageSize) => update({ pageSize }), [update]);

  const summary = useMemo(() => {
    if (!data) return "";
    if (data.total === 0) return "No artifacts match";
    const first = (data.page - 1) * data.pageSize + 1;
    const last = first + data.items.length - 1;
    return `${first}–${last} of ${plural(data.total, "artifact")}${data.total < data.catalogSize ? ` (${data.catalogSize} in the depot)` : ""}`;
  }, [data]);

  return (
    <section className="page">
      <header className="page-head">
        <p className="eyebrow">Primary records</p>
        <h1>Catalogue</h1>
        <p className="lede">Everything the depot holds. Filters, sorting and the page are kept in the address bar.</p>
      </header>

      <FilterBar
        filters={filters}
        facets={facets.data}
        search={search}
        onSearch={setSearch}
        onChange={update}
        onReset={reset}
        activeFilters={activeFilters}
      />

      {data ? <CachedNotice cachedAt={data.cachedAt} /> : null}

      <div className="results-head" aria-live="polite">
        <p className="results-count">{list.loading ? "Searching…" : summary}</p>
        <DataStamp query={list} />
      </div>

      {list.loading ? <Loading label="Loading artifacts…" /> : null}

      {list.error ? (
        <ErrorState title="The catalogue did not load" error={list.error} onRetry={list.refetch} />
      ) : null}

      {!list.error && data && data.items.length === 0 ? (
        <EmptyState title="Nothing matches these filters">
          <p>Try a shorter search or remove a filter.</p>
          <button type="button" className="button" onClick={reset}>
            Clear filters
          </button>
        </EmptyState>
      ) : null}

      {!list.error && data && data.items.length > 0 ? (
        <>
          <div className={list.fetching ? "artifact-grid is-refreshing" : "artifact-grid"}>
            {data.items.map((artifact) => (
              <ArtifactCard key={artifact.id} artifact={artifact} />
            ))}
          </div>
          <Pagination
            page={data.page}
            totalPages={data.totalPages}
            pageSize={data.pageSize}
            pageSizes={facets.data ? facets.data.pageSize : [12, 24, 48]}
            onPage={handlePage}
            onPageSize={handlePageSize}
          />
        </>
      ) : null}
    </section>
  );
}
