import { useNavigate } from "react-router";
import ExhibitionForm from "../components/ExhibitionForm.jsx";
import { ErrorState, Loading } from "../components/Feedback.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { useExhibitions } from "../hooks/useData.js";
import { useDocumentTitle } from "../hooks/useDocumentTitle.js";
import { useMutation } from "../hooks/useMutation.js";
import { createExhibition } from "../services/api/exhibitions.js";

export default function ExhibitionCreate() {
  useDocumentTitle("New exhibition");
  const navigate = useNavigate();
  const { user } = useAuth();
  const { notify } = useToast();
  // The list answer also carries the halls and statuses the API accepts.
  const options = useExhibitions();
  const creation = useMutation(createExhibition);

  async function handleSubmit(values) {
    const created = await creation.run(values, { uid: user.uid, email: user.email });
    if (!created) return;
    notify(`“${created.title}” was created.`);
    navigate(`/exhibitions/${created.id}`);
  }

  if (options.loading) return <Loading label="Preparing the form…" />;
  if (options.error && !options.data) return <ErrorState error={options.error} onRetry={options.refetch} />;

  return (
    <>
      <h2 className="section-title">New exhibition</h2>
      <ExhibitionForm
        halls={options.data.halls}
        statuses={options.data.statuses}
        pending={creation.pending}
        serverError={creation.error}
        submitLabel="Create exhibition"
        onSubmit={handleSubmit}
        onEdit={creation.reset}
        onCancel={() => navigate("/exhibitions")}
      />
    </>
  );
}
