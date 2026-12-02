import { Link } from "react-router";
import { ErrorState, Loading } from "../components/Feedback.jsx";
import Meter from "../components/Meter.jsx";
import PlacementList from "../components/PlacementList.jsx";
import { useExhibitions, usePlacements, useStats } from "../hooks/useData.js";
import { useDocumentTitle } from "../hooks/useDocumentTitle.js";
import { formatCompactMoney, formatDate } from "../services/format.js";

export default function Home() {
  useDocumentTitle("");
  const stats = useStats();
  const exhibitions = useExhibitions();
  const recent = usePlacements({ limit: 4 });

  const running = exhibitions.data ? exhibitions.data.items.filter((item) => item.status !== "closed").slice(0, 3) : [];

  return (
    <div className="page home">
      <section className="hero">
        <p className="eyebrow">Museum depot · exhibition planner</p>
        <h1>Every object has a shelf. Some earn a display case.</h1>
        <p className="lede">
          Vitrine is the working desk of a museum registrar: search the depot, plan exhibitions, and move artifacts
          from storage into display cases while the app keeps count of free cases and insurance.
        </p>
        <div className="hero-actions">
          <Link className="button button-primary" to="/artifacts">
            Browse the catalogue
          </Link>
          <Link className="button" to="/exhibitions">
            See exhibitions
          </Link>
        </div>
      </section>

      <section aria-labelledby="home-numbers">
        <h2 id="home-numbers" className="section-title">
          The depot today
        </h2>
        {stats.loading ? <Loading label="Counting the depot…" /> : null}
        {stats.error && !stats.data ? <ErrorState error={stats.error} onRetry={stats.refetch} /> : null}
        {stats.data ? (
          <dl className="stat-row">
            <div className="stat">
              <dt>Artifacts in the catalogue</dt>
              <dd>{stats.data.totals.artifacts}</dd>
            </div>
            <div className="stat">
              <dt>On display now</dt>
              <dd>{stats.data.totals.onDisplay}</dd>
            </div>
            <div className="stat">
              <dt>Exhibitions planned or open</dt>
              <dd>{stats.data.exhibitions.running}</dd>
            </div>
            <div className="stat">
              <dt>Insured value on show</dt>
              <dd>{formatCompactMoney(stats.data.totals.insuredOnDisplay)}</dd>
            </div>
          </dl>
        ) : null}
        <p className="section-link">
          <Link to="/dashboard">Open the full dashboard</Link>
        </p>
      </section>

      <section aria-labelledby="home-steps">
        <h2 id="home-steps" className="section-title">
          How a placement works
        </h2>
        <ol className="steps">
          <li>
            <h3>Find the artifact</h3>
            <p>Search 132 records and narrow them by category, period, region, material, status and condition.</p>
          </li>
          <li>
            <h3>Pick an exhibition</h3>
            <p>The artifact page lists every exhibition and says which ones can take it, and why the others cannot.</p>
          </li>
          <li>
            <h3>Place it</h3>
            <p>The artifact goes on display, a case is taken, and its value is counted against the insurance cap.</p>
          </li>
        </ol>
      </section>

      <div className="home-columns">
        <section aria-labelledby="home-exhibitions">
          <h2 id="home-exhibitions" className="section-title">
            Exhibitions in work
          </h2>
          {exhibitions.loading ? <Loading /> : null}
          {exhibitions.error && !exhibitions.data ? (
            <ErrorState error={exhibitions.error} onRetry={exhibitions.refetch} />
          ) : null}
          {exhibitions.data && running.length === 0 ? <p className="muted">No exhibition is open or planned.</p> : null}
          <ul className="plain-list">
            {running.map((exhibition) => (
              <li key={exhibition.id} className="card mini-exhibition">
                <h3>
                  <Link to={`/exhibitions/${exhibition.id}`}>{exhibition.title}</Link>
                </h3>
                <p className="muted">
                  {exhibition.hall} · {formatDate(exhibition.opensOn)} to {formatDate(exhibition.closesOn)}
                </p>
                <Meter label="Display cases" used={exhibition.usage.placed} limit={exhibition.capacity} />
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="home-recent">
          <h2 id="home-recent" className="section-title">
            Latest placements
          </h2>
          {recent.loading ? <Loading /> : null}
          {recent.error && !recent.data ? <ErrorState error={recent.error} onRetry={recent.refetch} /> : null}
          {recent.data && recent.data.items.length === 0 ? <p className="muted">Nothing has been placed yet.</p> : null}
          {recent.data && recent.data.items.length > 0 ? <PlacementList placements={recent.data.items} /> : null}
        </section>
      </div>
    </div>
  );
}
