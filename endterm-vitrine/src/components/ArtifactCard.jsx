import { memo } from "react";
import { Link } from "react-router";
import { formatCondition, formatMoney, formatYear } from "../services/format.js";
import ArtifactGlyph from "./ArtifactGlyph.jsx";
import ShortlistButton from "./ShortlistButton.jsx";
import StatusBadge from "./StatusBadge.jsx";

// memo: a card re-renders only when its own artifact changes, not on every keystroke
// in the search box above the grid.
function ArtifactCard({ artifact }) {
  return (
    <article className="card artifact-card">
      <div className="artifact-card-top">
        <ArtifactGlyph category={artifact.category} />
        <ShortlistButton artifact={artifact} compact />
      </div>
      <p className="accession">{artifact.accession}</p>
      <h3>
        <Link to={`/artifacts/${artifact.id}`}>{artifact.title}</Link>
      </h3>
      <p className="artifact-card-meta">
        {artifact.category} · {artifact.period} · {artifact.region}
      </p>
      <dl className="artifact-card-facts">
        <div>
          <dt>Made</dt>
          <dd>{formatYear(artifact.year)}</dd>
        </div>
        <div>
          <dt>Condition</dt>
          <dd>{formatCondition(artifact.condition)}</dd>
        </div>
        <div>
          <dt>Insured</dt>
          <dd>{formatMoney(artifact.insuredValue)}</dd>
        </div>
      </dl>
      <div className="artifact-card-foot">
        <StatusBadge status={artifact.status} />
        {artifact.exhibitionTitle ? <span className="artifact-card-where">{artifact.exhibitionTitle}</span> : null}
      </div>
    </article>
  );
}

export default memo(ArtifactCard);
