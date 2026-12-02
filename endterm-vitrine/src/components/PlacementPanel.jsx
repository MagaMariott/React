import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router";
import { usePlacement } from "../hooks/usePlacement.js";
import { formatCompactMoney, formatStatus, plural } from "../services/format.js";
import { Loading, Notice } from "./Feedback.jsx";

// The business operation on the artifact page: choose an exhibition and place the
// artifact into it, or send a displayed artifact back to the depot.
export default function PlacementPanel({ artifact }) {
  const placement = usePlacement(artifact);
  const location = useLocation();
  const [chosen, setChosen] = useState(null);
  const [note, setNote] = useState("");

  const allowed = placement.options.filter((option) => option.allowed);
  const selected = placement.options.find((option) => option.exhibition.id === chosen && option.allowed);

  // Keep the selection valid: after a refetch the chosen exhibition may be full.
  useEffect(() => {
    if (chosen !== null && !selected) setChosen(null);
  }, [chosen, selected]);

  const loginLink = (
    <Link className="button button-primary" to="/login" state={{ from: location }}>
      Log in to change placements
    </Link>
  );

  if (artifact.status === "display") {
    return (
      <section className="card panel" aria-labelledby="placement-title">
        <h2 id="placement-title">Placement</h2>
        <p>
          On display in <Link to={`/exhibitions/${artifact.exhibitionId}`}>{artifact.exhibitionTitle}</Link>.
        </p>
        {placement.returnError ? <Notice tone="error">{placement.returnError.message}</Notice> : null}
        {placement.canAct ? (
          <button
            type="button"
            className="button"
            disabled={placement.returning}
            onClick={() => placement.giveBack(artifact.placementId, artifact.title)}
          >
            {placement.returning ? "Returning…" : "Return to depot"}
          </button>
        ) : (
          loginLink
        )}
      </section>
    );
  }

  if (artifact.status !== "storage") {
    return (
      <section className="card panel" aria-labelledby="placement-title">
        <h2 id="placement-title">Placement</h2>
        <Notice tone="warning">
          This artifact cannot be placed: it is {formatStatus(artifact.status).toLowerCase()}.
        </Notice>
      </section>
    );
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!selected) return;
    const done = await placement.place(selected.exhibition.id, note);
    if (done) setNote("");
  }

  return (
    <section className="card panel" aria-labelledby="placement-title">
      <h2 id="placement-title">Place into an exhibition</h2>
      <p className="panel-lede">
        The depot checks four things: a free display case, the insurance cap, the artifact's condition, and daylight
        for light-sensitive material.
      </p>

      {placement.loadingOptions ? <Loading label="Loading exhibitions…" /> : null}
      {placement.optionsError ? <Notice tone="error">{placement.optionsError.message}</Notice> : null}

      {!placement.loadingOptions && !placement.optionsError && placement.options.length === 0 ? (
        <Notice>
          There is no open or planned exhibition. <Link to="/exhibitions/new">Create one</Link>.
        </Notice>
      ) : null}

      {placement.options.length > 0 ? (
        <form onSubmit={handleSubmit}>
          <fieldset className="choice-list">
            <legend>
              {plural(allowed.length, "exhibition")} can take this artifact
            </legend>
            {placement.options.map(({ exhibition, problems, allowed: canTake }) => (
              <label key={exhibition.id} className={canTake ? "choice" : "choice is-blocked"}>
                <input
                  type="radio"
                  name="exhibition"
                  value={exhibition.id}
                  checked={chosen === exhibition.id}
                  disabled={!canTake || placement.placing}
                  onChange={() => {
                    setChosen(exhibition.id);
                    placement.clearPlaceError();
                  }}
                />
                <span className="choice-body">
                  <strong>{exhibition.title}</strong>
                  <span className="choice-meta">
                    {exhibition.hall} · {plural(exhibition.freeCases, "free case")} ·{" "}
                    {formatCompactMoney(exhibition.insuranceLeft)} insurance left
                  </span>
                  {problems.map((problem) => (
                    <span key={problem.code} className="choice-problem">
                      {problem.message}
                    </span>
                  ))}
                </span>
              </label>
            ))}
          </fieldset>

          {placement.canAct ? (
            <>
              <label className="filter">
                <span>Note for the placement (optional)</span>
                <input
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                  maxLength={160}
                  placeholder="Case 4, facing the entrance"
                />
              </label>
              {placement.placeError ? <Notice tone="error">{placement.placeError.message}</Notice> : null}
              <button type="submit" className="button button-primary" disabled={!selected || placement.placing}>
                {placement.placing ? "Placing…" : selected ? `Place in “${selected.exhibition.title}”` : "Choose an exhibition"}
              </button>
            </>
          ) : (
            loginLink
          )}
        </form>
      ) : null}
    </section>
  );
}
