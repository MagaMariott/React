import { useCallback } from "react";
import { Link, useSearchParams } from "react-router";
import ConfirmButton from "../components/ConfirmButton.jsx";
import DataStamp from "../components/DataStamp.jsx";
import { EmptyState, ErrorState, Loading, Notice } from "../components/Feedback.jsx";
import Meter from "../components/Meter.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { useExhibitions } from "../hooks/useData.js";
import { useDocumentTitle } from "../hooks/useDocumentTitle.js";
import { useMutation } from "../hooks/useMutation.js";
import { useSearchInput } from "../hooks/useSearchInput.js";
import { deleteExhibition } from "../services/api/exhibitions.js";
import { formatCompactMoney, formatDate, plural } from "../services/format.js";

export default function ExhibitionList() {
  useDocumentTitle("Exhibitions");
  const { user } = useAuth();
  const { notify } = useToast();
  const [params, setParams] = useSearchParams();
  const q = params.get("q") || "";
  const status = params.get("status") || "";

  const list = useExhibitions({ q, status });
  const removal = useMutation(deleteExhibition);

  const setParam = useCallback(
    (name, value, replace = false) => {
      setParams(
        (previous) => {
          const next = new URLSearchParams(previous);
          if (value) next.set(name, value);
          else next.delete(name);
          return next;
        },
        { replace },
      );
    },
    [setParams],
  );
  const commitSearch = useCallback((text) => setParam("q", text, true), [setParam]);
  const [search, setSearch] = useSearchInput(q, commitSearch);

  async function handleDelete(exhibition) {
    const result = await removal.run(exhibition.id, { uid: user.uid, email: user.email });
    if (!result) return;
    notify(
      result.returned > 0
        ? `“${result.title}” was deleted. ${plural(result.returned, "artifact")} went back to the depot.`
        : `“${result.title}” was deleted.`,
    );
  }

  const data = list.data;

  return (
    <>
      <form className="filter-bar filter-bar-compact" role="search" onSubmit={(event) => event.preventDefault()}>
        <label className="filter filter-search">
          <span>Search exhibitions</span>
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Title or hall"
            autoComplete="off"
          />
        </label>
        <label className="filter">
          <span>Status</span>
          <select value={status} onChange={(event) => setParam("status", event.target.value)}>
            <option value="">Any status</option>
            {(data ? data.statuses : []).map((value) => (
              <option key={value} value={value}>
                {value[0].toUpperCase() + value.slice(1)}
              </option>
            ))}
          </select>
        </label>
      </form>

      <div className="results-head" aria-live="polite">
        <p className="results-count">{data ? plural(data.total, "exhibition") : "Loading…"}</p>
        <DataStamp query={list} />
      </div>

      {!user ? (
        <Notice>
          Anyone can read exhibitions. <Link to="/login">Log in</Link> to create, edit or delete them.
        </Notice>
      ) : null}
      {removal.error ? <Notice tone="error">{removal.error.message}</Notice> : null}

      {list.loading ? <Loading label="Loading exhibitions…" /> : null}
      {list.error ? <ErrorState title="Exhibitions did not load" error={list.error} onRetry={list.refetch} /> : null}

      {!list.error && data && data.items.length === 0 ? (
        <EmptyState title={q || status ? "No exhibition matches" : "No exhibitions yet"}>
          <p>{q || status ? "Change the search or the status filter." : "Create the first one to start placing artifacts."}</p>
          <Link className="button button-primary" to="/exhibitions/new">
            New exhibition
          </Link>
        </EmptyState>
      ) : null}

      {!list.error && data && data.items.length > 0 ? (
        <ul className={list.fetching ? "exhibition-grid is-refreshing" : "exhibition-grid"}>
          {data.items.map((exhibition) => (
            <li key={exhibition.id} className="card exhibition-card">
              <div className="exhibition-card-head">
                <span className={`badge badge-ex-${exhibition.status}`}>{exhibition.status}</span>
                {exhibition.daylight ? <span className="badge badge-plain">Daylight hall</span> : null}
              </div>
              <h2>
                <Link to={`/exhibitions/${exhibition.id}`}>{exhibition.title}</Link>
              </h2>
              <p className="muted">
                {exhibition.hall} · {formatDate(exhibition.opensOn)} to {formatDate(exhibition.closesOn)}
              </p>
              <Meter label="Display cases" used={exhibition.usage.placed} limit={exhibition.capacity} />
              <Meter
                label="Insurance"
                used={exhibition.usage.insured}
                limit={exhibition.insuranceCap}
                format={formatCompactMoney}
              />
              {user ? (
                <div className="card-actions">
                  <Link className="button button-small" to={`/exhibitions/${exhibition.id}/edit`}>
                    Edit
                  </Link>
                  <ConfirmButton
                    className="button button-small button-danger"
                    confirmLabel={
                      exhibition.usage.placed > 0
                        ? `Delete and return ${plural(exhibition.usage.placed, "artifact")}`
                        : "Yes, delete"
                    }
                    pending={removal.pending}
                    onConfirm={() => handleDelete(exhibition)}
                  >
                    Delete
                  </ConfirmButton>
                </div>
              ) : null}
            </li>
          ))}
        </ul>
      ) : null}
    </>
  );
}
