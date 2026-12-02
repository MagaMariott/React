import { useMemo } from "react";
import { Link, useSearchParams } from "react-router";
import DataStamp from "../components/DataStamp.jsx";
import { ErrorState, Loading } from "../components/Feedback.jsx";
import Meter from "../components/Meter.jsx";
import { useStats } from "../hooks/useData.js";
import { useDocumentTitle } from "../hooks/useDocumentTitle.js";
import { buildUrl } from "../services/api/client.js";
import { formatCompactMoney, formatStatus } from "../services/format.js";

// One horizontal bar per group. Each bar is a link into the catalogue with that filter on.
function Breakdown({ title, rows, total, linkFor, labelFor = (key) => key }) {
  const largest = Math.max(1, ...rows.map((row) => row.count));
  return (
    <section className="card breakdown" aria-label={title}>
      <h2>{title}</h2>
      <ul>
        {rows.map((row) => (
          <li key={row.key}>
            <Link to={linkFor(row.key)} className="bar-link">
              <span className="bar-label">{labelFor(row.key)}</span>
              <span className="bar-track">
                <span className="bar-fill" style={{ width: `${(row.count / largest) * 100}%` }} />
              </span>
              <span className="bar-value">
                {row.count}
                <small>{total ? ` · ${Math.round((row.count / total) * 100)}%` : ""}</small>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function Dashboard() {
  useDocumentTitle("Dashboard");
  const [params, setParams] = useSearchParams();
  const region = params.get("region") || "";
  const stats = useStats({ region });
  const data = stats.data;

  // Derived once per answer: the same six tiles are not rebuilt on unrelated renders.
  const tiles = useMemo(() => {
    if (!data) return [];
    const { totals, exhibitions } = data;
    return [
      { label: "Artifacts", value: totals.artifacts, note: region ? `from ${region}` : "in the whole depot" },
      { label: "On display", value: totals.onDisplay, note: `${totals.displayShare}% of these artifacts` },
      { label: "Free to place", value: totals.inDepot, note: `${totals.unavailable} away or in conservation` },
      {
        label: "Insured value on show",
        value: formatCompactMoney(totals.insuredOnDisplay),
        note: `of ${formatCompactMoney(totals.insuredTotal)} in total`,
      },
      { label: "Average condition", value: `${totals.averageCondition} / 5`, note: `${totals.needConservation} rated fragile or worse` },
      {
        label: "Display cases in use",
        value: `${exhibitions.casesUsed} / ${exhibitions.casesTotal}`,
        note: `across ${exhibitions.running} running exhibitions`,
      },
    ];
  }, [data, region]);

  function chooseRegion(value) {
    setParams(value ? { region: value } : {});
  }

  return (
    <section className="page">
      <header className="page-head">
        <p className="eyebrow">Calculated from live records</p>
        <h1>Dashboard</h1>
        <p className="lede">
          Numbers come from the API, not from a fixed table: place or return an artifact and they change.
        </p>
      </header>

      <div className="dashboard-controls">
        <label className="filter">
          <span>Region</span>
          <select value={region} onChange={(event) => chooseRegion(event.target.value)} disabled={!data}>
            <option value="">All regions</option>
            {(data ? data.regions : []).map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <DataStamp query={stats} />
      </div>

      {stats.loading ? <Loading label="Calculating…" /> : null}
      {stats.error ? <ErrorState title="The dashboard did not load" error={stats.error} onRetry={stats.refetch} /> : null}

      {data && !stats.error ? (
        <div className={stats.fetching ? "is-refreshing" : undefined}>
          <dl className="stat-grid">
            {tiles.map((tile) => (
              <div key={tile.label} className="stat">
                <dt>{tile.label}</dt>
                <dd>{tile.value}</dd>
                <dd className="stat-note">{tile.note}</dd>
              </div>
            ))}
          </dl>

          <div className="breakdown-grid">
            <Breakdown
              title="By category"
              rows={data.byCategory}
              total={data.totals.artifacts}
              linkFor={(category) => buildUrl("/artifacts", { category, region })}
            />
            <Breakdown
              title="By status"
              rows={data.byStatus}
              total={data.totals.artifacts}
              labelFor={formatStatus}
              linkFor={(status) => buildUrl("/artifacts", { status, region })}
            />
          </div>

          <section className="card breakdown" aria-labelledby="cases-title">
            <h2 id="cases-title">Display cases by exhibition</h2>
            {data.byExhibition.length === 0 ? <p className="muted">No exhibition is open or planned.</p> : null}
            <ul className="meter-list">
              {data.byExhibition.map((exhibition) => (
                <li key={exhibition.id}>
                  <Link to={`/exhibitions/${exhibition.id}`}>{exhibition.title}</Link>
                  <Meter
                    label={exhibition.status[0].toUpperCase() + exhibition.status.slice(1)}
                    used={exhibition.placed}
                    limit={exhibition.capacity}
                  />
                </li>
              ))}
            </ul>
          </section>
        </div>
      ) : null}
    </section>
  );
}
