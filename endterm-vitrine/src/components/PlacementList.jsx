import { Link } from "react-router";
import { formatDateTime, formatMoney } from "../services/format.js";

/**
 * A list of placements. `show` picks which side of the link to name:
 * "artifact" on an exhibition page, "exhibition" on an artifact page, "both" elsewhere.
 * When onReturn is given, active placements get a "Return to depot" button.
 */
export default function PlacementList({ placements, show = "both", onReturn, returning = false }) {
  return (
    <ul className="placement-list">
      {placements.map((placement) => (
        <li key={placement.id} className={placement.active ? "placement" : "placement is-past"}>
          <div className="placement-main">
            {show !== "exhibition" ? (
              <p className="placement-title">
                <Link to={`/artifacts/${placement.artifactId}`}>{placement.artifactTitle}</Link>
                <span className="accession">{placement.artifactAccession}</span>
              </p>
            ) : null}
            {show !== "artifact" ? (
              <p className={show === "exhibition" ? "placement-title" : "placement-sub"}>
                {placement.exhibitionExists ? (
                  <Link to={`/exhibitions/${placement.exhibitionId}`}>{placement.exhibitionTitle}</Link>
                ) : (
                  <span>{placement.exhibitionTitle}</span>
                )}
              </p>
            ) : null}
            <p className="placement-sub">
              Placed {formatDateTime(placement.placedAt)} by {placement.placedByEmail} · {formatMoney(placement.insuredValue)}
              {placement.removedAt ? ` · returned ${formatDateTime(placement.removedAt)}` : ""}
            </p>
            {placement.note ? <p className="placement-note">“{placement.note}”</p> : null}
          </div>
          <div className="placement-side">
            <span className={placement.active ? "badge badge-display" : "badge badge-past"}>
              {placement.active ? "On display" : "Returned"}
            </span>
            {onReturn && placement.active ? (
              <button type="button" className="button button-small" disabled={returning} onClick={() => onReturn(placement)}>
                Return to depot
              </button>
            ) : null}
          </div>
        </li>
      ))}
    </ul>
  );
}
