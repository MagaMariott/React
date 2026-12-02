import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router";
import ConfirmButton from "../components/ConfirmButton.jsx";
import { ErrorState, Loading, Notice } from "../components/Feedback.jsx";
import Field from "../components/Field.jsx";
import PlacementList from "../components/PlacementList.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useShortlist } from "../context/ShortlistContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { useExhibitions, usePlacements } from "../hooks/useData.js";
import { useDocumentTitle } from "../hooks/useDocumentTitle.js";
import { useMutation } from "../hooks/useMutation.js";
import { resetDepot } from "../services/api/admin.js";
import { authErrorMessage } from "../services/authErrors.js";
import { formatDateTime, plural } from "../services/format.js";
import { PRIORITIES, PRIORITY_LABELS } from "../services/shortlistStore.js";

const SYNC_TEXT = {
  cloud: "Synced with Cloud Firestore",
  device: "Saved on this device (cloud not reachable)",
  guest: "Browser only",
};

// Reached only through <RequireAuth>, so `user` is always set here.
export default function Profile() {
  useDocumentTitle("Profile");
  const { user, logout, rename } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();
  const shortlist = useShortlist();
  const myPlacements = usePlacements({ userId: user.uid });
  const myExhibitions = useExhibitions({ createdBy: user.uid });

  const reset = useMutation(resetDepot);

  const [name, setName] = useState(user.displayName);
  const [saving, setSaving] = useState(false);
  const [nameError, setNameError] = useState("");

  const byPriority = useMemo(
    () => PRIORITIES.map((value) => ({ value, count: shortlist.items.filter((item) => item.priority === value).length })),
    [shortlist.items],
  );

  async function handleRename(event) {
    event.preventDefault();
    const next = name.trim();
    if (next.length > 40) {
      setNameError("Keep the name under 40 characters.");
      return;
    }
    setSaving(true);
    setNameError("");
    try {
      await rename(next);
      notify("Display name saved.");
    } catch (error) {
      setNameError(authErrorMessage(error));
    } finally {
      setSaving(false);
    }
  }

  async function handleLogout() {
    // Leave first: logging out while still on a protected page would make
    // RequireAuth send the user to /login as if they had asked for that page.
    navigate("/");
    await logout();
    notify("You are logged out.", "info");
  }

  async function handleReset() {
    const result = await reset.run({ uid: user.uid, email: user.email });
    if (result) notify(`Depot records are back to the start: ${plural(result.exhibitions, "exhibition")}.`);
  }

  const placements = myPlacements.data ? myPlacements.data.items : [];
  const activeCount = placements.filter((placement) => placement.active).length;

  return (
    <section className="page">
      <header className="page-head">
        <p className="eyebrow">Signed in</p>
        <h1>{user.displayName || "Your profile"}</h1>
        <p className="lede">{user.email}</p>
      </header>

      <div className="profile-grid">
        <section className="card panel" aria-labelledby="account-title">
          <h2 id="account-title">Account</h2>
          <dl className="fact-list fact-list-single">
            <div>
              <dt>Email</dt>
              <dd>{user.email}</dd>
            </div>
            <div>
              <dt>Sign-in method</dt>
              <dd>{user.provider}</dd>
            </div>
            <div>
              <dt>User id</dt>
              <dd className="mono">{user.uid}</dd>
            </div>
            <div>
              <dt>Account created</dt>
              <dd>{formatDateTime(user.createdAt)}</dd>
            </div>
            <div>
              <dt>Last login</dt>
              <dd>{formatDateTime(user.lastLoginAt)}</dd>
            </div>
          </dl>

          <form className="inline-form" onSubmit={handleRename}>
            <Field label="Display name" error={nameError} hint="Shown in the navigation bar.">
              <input value={name} onChange={(event) => setName(event.target.value)} maxLength={60} autoComplete="name" />
            </Field>
            <button type="submit" className="button" disabled={saving || name.trim() === user.displayName}>
              {saving ? "Saving…" : "Save name"}
            </button>
          </form>

          <button type="button" className="button button-danger" onClick={handleLogout}>
            Log out
          </button>
        </section>

        <section className="card panel" aria-labelledby="list-title">
          <h2 id="list-title">Study list</h2>
          {shortlist.status !== "ready" ? (
            <Loading label="Loading…" />
          ) : (
            <>
              <p className="big-number">{shortlist.items.length}</p>
              <p className="muted">{plural(shortlist.items.length, "artifact")} saved · {SYNC_TEXT[shortlist.mode]}</p>
              <ul className="tag-row">
                {byPriority.map((group) => (
                  <li key={group.value}>
                    {PRIORITY_LABELS[group.value]}: <strong>{group.count}</strong>
                  </li>
                ))}
              </ul>
              {shortlist.mode === "device" ? (
                <Notice tone="warning">Changes are kept on this device and will be sent to the cloud when it answers.</Notice>
              ) : null}
              <Link className="button" to="/shortlist">
                Open the study list
              </Link>
            </>
          )}
        </section>
      </div>

      <section aria-labelledby="activity-title">
        <h2 id="activity-title" className="section-title">
          Your placements
        </h2>
        {myPlacements.loading ? <Loading label="Loading your activity…" /> : null}
        {myPlacements.error && !myPlacements.data ? (
          <ErrorState error={myPlacements.error} onRetry={myPlacements.refetch} />
        ) : null}
        {myPlacements.data && placements.length === 0 ? (
          <p className="muted">
            You have not placed anything yet. Open an artifact in the <Link to="/artifacts?status=storage">catalogue</Link>{" "}
            and place it into an exhibition.
          </p>
        ) : null}
        {placements.length > 0 ? (
          <>
            <p className="muted">
              {plural(placements.length, "placement")} made by you, {activeCount} still on display.
            </p>
            <PlacementList placements={placements} />
          </>
        ) : null}
      </section>

      <section aria-labelledby="mine-title">
        <h2 id="mine-title" className="section-title">
          Exhibitions you created
        </h2>
        {myExhibitions.loading ? <Loading /> : null}
        {myExhibitions.error && !myExhibitions.data ? (
          <ErrorState error={myExhibitions.error} onRetry={myExhibitions.refetch} />
        ) : null}
        {myExhibitions.data && myExhibitions.data.items.length === 0 ? (
          <p className="muted">
            None yet. <Link to="/exhibitions/new">Create an exhibition</Link>.
          </p>
        ) : null}
        {myExhibitions.data && myExhibitions.data.items.length > 0 ? (
          <ul className="link-list">
            {myExhibitions.data.items.map((exhibition) => (
              <li key={exhibition.id}>
                <Link to={`/exhibitions/${exhibition.id}`}>{exhibition.title}</Link>
                <span className="muted">
                  {" "}
                  · {exhibition.status} · {exhibition.usage.placed} of {exhibition.capacity} cases
                </span>
              </li>
            ))}
          </ul>
        ) : null}
      </section>

      <section className="card panel" aria-labelledby="reset-title">
        <h2 id="reset-title">Depot records on this device</h2>
        <p className="muted">
          Exhibitions and placements are saved in this browser. Resetting removes every change made here and restores
          the four starting exhibitions. Your account and study list are not touched.
        </p>
        {reset.error ? <Notice tone="error">{reset.error.message}</Notice> : null}
        <ConfirmButton confirmLabel="Yes, reset the depot" pending={reset.pending} onConfirm={handleReset}>
          {reset.pending ? "Resetting…" : "Reset depot records"}
        </ConfirmButton>
      </section>
    </section>
  );
}
