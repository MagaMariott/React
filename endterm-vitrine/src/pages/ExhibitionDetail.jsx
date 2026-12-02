import { Link, useNavigate, useParams } from "react-router";
import ConfirmButton from "../components/ConfirmButton.jsx";
import { ErrorState, Loading, Notice } from "../components/Feedback.jsx";
import Meter from "../components/Meter.jsx";
import PlacementList from "../components/PlacementList.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { useExhibition, usePlacements } from "../hooks/useData.js";
import { useDocumentTitle } from "../hooks/useDocumentTitle.js";
import { useMutation } from "../hooks/useMutation.js";
import { usePlacement } from "../hooks/usePlacement.js";
import { deleteExhibition } from "../services/api/exhibitions.js";
import { formatCompactMoney, formatDate, formatDateTime, plural } from "../services/format.js";

export default function ExhibitionDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { notify } = useToast();
  const query = useExhibition(id);
  const exhibition = query.data ? query.data.exhibition : null;
  const placements = usePlacements({ exhibitionId: id }, { enabled: Boolean(exhibition) });
  // Only the "return to depot" half of the placement logic is needed on this page.
  const { giveBack, returning, returnError } = usePlacement(undefined);
  const removal = useMutation(deleteExhibition);
  useDocumentTitle(exhibition ? exhibition.title : "Exhibition");

  if (query.loading) return <Loading label="Loading the exhibition…" />;

  if (query.error && !exhibition) {
    const missing = query.error.status === 404;
    return (
      <ErrorState
        title={missing ? "No such exhibition" : "The exhibition did not load"}
        error={missing ? { message: `There is no exhibition “${id}”. It may have been deleted.` } : query.error}
        onRetry={missing ? undefined : query.refetch}
      >
        <Link className="button" to="/exhibitions">
          All exhibitions
        </Link>
      </ErrorState>
    );
  }

  async function handleDelete() {
    const result = await removal.run(exhibition.id, { uid: user.uid, email: user.email });
    if (!result) return;
    notify(
      result.returned > 0
        ? `“${result.title}” was deleted. ${plural(result.returned, "artifact")} went back to the depot.`
        : `“${result.title}” was deleted.`,
    );
    navigate("/exhibitions");
  }

  const items = placements.data ? placements.data.items : [];
  const active = items.filter((placement) => placement.active);
  const past = items.filter((placement) => !placement.active);

  return (
    <article className="exhibition-detail">
      <header className="card exhibition-summary">
        <div className="exhibition-card-head">
          <span className={`badge badge-ex-${exhibition.status}`}>{exhibition.status}</span>
          {exhibition.daylight ? <span className="badge badge-plain">Daylight hall</span> : null}
        </div>
        <h2>{exhibition.title}</h2>
        <p className="muted">
          {exhibition.hall} · {formatDate(exhibition.opensOn)} to {formatDate(exhibition.closesOn)}
        </p>
        {exhibition.note ? <p className="exhibition-note">{exhibition.note}</p> : null}
        <div className="meter-pair">
          <Meter label="Display cases" used={exhibition.usage.placed} limit={exhibition.capacity} />
          <Meter
            label="Insurance"
            used={exhibition.usage.insured}
            limit={exhibition.insuranceCap}
            format={formatCompactMoney}
          />
        </div>
        <p className="muted small">
          Created by {exhibition.createdByEmail} · last changed {formatDateTime(exhibition.updatedAt)}
        </p>
        <div className="card-actions">
          {exhibition.status !== "closed" ? (
            <Link className="button button-primary" to="/artifacts?status=storage">
              Find artifacts to place
            </Link>
          ) : null}
          {user ? (
            <>
              <Link className="button" to={`/exhibitions/${exhibition.id}/edit`}>
                Edit
              </Link>
              <ConfirmButton
                confirmLabel={
                  exhibition.usage.placed > 0
                    ? `Delete and return ${plural(exhibition.usage.placed, "artifact")}`
                    : "Yes, delete"
                }
                pending={removal.pending}
                onConfirm={handleDelete}
              >
                Delete
              </ConfirmButton>
            </>
          ) : (
            <Link className="button" to="/login" state={{ from: { pathname: `/exhibitions/${exhibition.id}` } }}>
              Log in to edit
            </Link>
          )}
        </div>
        {removal.error ? <Notice tone="error">{removal.error.message}</Notice> : null}
      </header>

      <section aria-labelledby="on-show-title">
        <h2 id="on-show-title" className="section-title">
          On show ({active.length})
        </h2>
        {placements.loading ? <Loading label="Loading placements…" /> : null}
        {placements.error && !placements.data ? (
          <ErrorState error={placements.error} onRetry={placements.refetch} />
        ) : null}
        {returnError ? <Notice tone="error">{returnError.message}</Notice> : null}
        {placements.data && active.length === 0 ? (
          <p className="muted">
            No artifact stands here yet. Open an artifact in the <Link to="/artifacts?status=storage">catalogue</Link>{" "}
            and place it into this exhibition.
          </p>
        ) : null}
        {active.length > 0 ? (
          <PlacementList
            placements={active}
            show="artifact"
            returning={returning}
            onReturn={user ? (placement) => giveBack(placement.id, placement.artifactTitle) : undefined}
          />
        ) : null}
      </section>

      {past.length > 0 ? (
        <section aria-labelledby="returned-title">
          <h2 id="returned-title" className="section-title">
            Returned to the depot ({past.length})
          </h2>
          <PlacementList placements={past} show="artifact" />
        </section>
      ) : null}
    </article>
  );
}
