import { Link, useNavigate, useParams } from "react-router";
import ExhibitionForm from "../components/ExhibitionForm.jsx";
import { ErrorState, Loading } from "../components/Feedback.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { useExhibition } from "../hooks/useData.js";
import { useDocumentTitle } from "../hooks/useDocumentTitle.js";
import { useMutation } from "../hooks/useMutation.js";
import { updateExhibition } from "../services/api/exhibitions.js";
import { plural } from "../services/format.js";

export default function ExhibitionEdit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { notify } = useToast();
  const query = useExhibition(id);
  const saving = useMutation(updateExhibition);
  const exhibition = query.data ? query.data.exhibition : null;
  useDocumentTitle(exhibition ? `Edit ${exhibition.title}` : "Edit exhibition");

  async function handleSubmit(values) {
    const updated = await saving.run(exhibition.id, values, { uid: user.uid, email: user.email });
    if (!updated) return;
    notify(`“${updated.title}” was saved.`);
    navigate(`/exhibitions/${updated.id}`);
  }

  if (query.loading) return <Loading label="Loading the exhibition…" />;
  if (query.error && !exhibition) {
    const missing = query.error.status === 404;
    return (
      <ErrorState
        title={missing ? "No such exhibition" : "The exhibition did not load"}
        error={missing ? { message: `There is no exhibition “${id}” to edit.` } : query.error}
        onRetry={missing ? undefined : query.refetch}
      >
        <Link className="button" to="/exhibitions">
          All exhibitions
        </Link>
      </ErrorState>
    );
  }

  return (
    <>
      <h2 className="section-title">Edit “{exhibition.title}”</h2>
      {exhibition.usage.placed > 0 ? (
        <p className="muted">
          {plural(exhibition.usage.placed, "artifact")} {exhibition.usage.placed === 1 ? "stands" : "stand"} here, so the
          number of cases and the insurance cap cannot go below what is in use.
        </p>
      ) : null}
      {/* key: if the id in the address changes, the form starts again from that record. */}
      <ExhibitionForm
        key={exhibition.id}
        initial={exhibition}
        halls={query.data.halls}
        statuses={query.data.statuses}
        pending={saving.pending}
        serverError={saving.error}
        submitLabel="Save changes"
        onSubmit={handleSubmit}
        onEdit={saving.reset}
        onCancel={() => navigate(`/exhibitions/${exhibition.id}`)}
      />
    </>
  );
}
