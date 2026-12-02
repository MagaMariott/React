import { Link, useNavigate, useParams } from "react-router";
import ArtifactGlyph from "../components/ArtifactGlyph.jsx";
import CachedNotice from "../components/CachedNotice.jsx";
import { ErrorState, Loading } from "../components/Feedback.jsx";
import PlacementList from "../components/PlacementList.jsx";
import PlacementPanel from "../components/PlacementPanel.jsx";
import ShortlistButton from "../components/ShortlistButton.jsx";
import StatusBadge from "../components/StatusBadge.jsx";
import { useArtifact, usePlacements } from "../hooks/useData.js";
import { useDocumentTitle } from "../hooks/useDocumentTitle.js";
import { formatCondition, formatMoney, formatYear } from "../services/format.js";

export default function ArtifactDetail() {
  // The dynamic part of the route /artifacts/:id.
  const { id } = useParams();
  const navigate = useNavigate();
  const query = useArtifact(id);
  const artifact = query.data ? query.data.artifact : null;
  const history = usePlacements({ artifactId: id }, { enabled: Boolean(artifact) });
  useDocumentTitle(artifact ? artifact.title : "Artifact");

  if (query.loading) return <Loading label="Fetching the record…" />;

  if (query.error && !artifact) {
    const missing = query.error.status === 404;
    return (
      <ErrorState
        title={missing ? "No artifact with this number" : "The record did not load"}
        error={missing ? { message: `The depot has no record “${id}”. It may have been mistyped.` } : query.error}
        onRetry={missing ? undefined : query.refetch}
      >
        <Link className="button" to="/artifacts">
          Back to the catalogue
        </Link>
      </ErrorState>
    );
  }

  const facts = [
    ["Accession number", artifact.accession],
    ["Category", artifact.category],
    ["Period", artifact.period],
    ["Date made", `about ${formatYear(artifact.year)}`],
    ["Region", artifact.region],
    ["Material", artifact.material],
    ["Condition", formatCondition(artifact.condition)],
    ["Light-sensitive", artifact.lightSensitive ? "Yes, no daylight" : "No"],
    ["Size", `${artifact.heightCm} × ${artifact.widthCm} cm`],
    ["Weight", `${artifact.weightKg} kg`],
    ["Insured value", formatMoney(artifact.insuredValue)],
    ["Depot shelf", artifact.shelf],
    ["Acquired", `${artifact.acquiredYear}, ${artifact.source}`],
  ];

  return (
    <article className="page detail">
      <button type="button" className="link-button back-link" onClick={() => navigate(-1)}>
        ← Back
      </button>

      <CachedNotice cachedAt={query.data.cachedAt} />

      <header className="detail-head">
        <ArtifactGlyph category={artifact.category} size="large" />
        <div>
          <p className="accession">{artifact.accession}</p>
          <h1>{artifact.title}</h1>
          <p className="detail-meta">
            <StatusBadge status={artifact.status} />
            {artifact.exhibitionTitle ? (
              <span>
                in <Link to={`/exhibitions/${artifact.exhibitionId}`}>{artifact.exhibitionTitle}</Link>
              </span>
            ) : null}
          </p>
          <ShortlistButton artifact={artifact} />
        </div>
      </header>

      <div className="detail-columns">
        <section aria-labelledby="record-title">
          <h2 id="record-title">Record</h2>
          <p className="detail-description">{artifact.description}</p>
          <dl className="fact-list">
            {facts.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </section>

        <div className="detail-side">
          <PlacementPanel artifact={artifact} />

          <section className="card panel" aria-labelledby="history-title">
            <h2 id="history-title">Placement history</h2>
            {history.loading ? <Loading label="Loading history…" /> : null}
            {history.error && !history.data ? <ErrorState error={history.error} onRetry={history.refetch} /> : null}
            {history.data && history.data.items.length === 0 ? (
              <p className="muted">This artifact has never left the depot.</p>
            ) : null}
            {history.data && history.data.items.length > 0 ? (
              <PlacementList placements={history.data.items} show="exhibition" />
            ) : null}
          </section>
        </div>
      </div>
    </article>
  );
}
