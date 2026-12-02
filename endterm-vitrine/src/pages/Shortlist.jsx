import { useMemo, useState } from "react";
import { Link } from "react-router";
import ArtifactGlyph from "../components/ArtifactGlyph.jsx";
import { EmptyState, Loading, Notice } from "../components/Feedback.jsx";
import { useShortlist } from "../context/ShortlistContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { useDocumentTitle } from "../hooks/useDocumentTitle.js";
import { formatDate, plural } from "../services/format.js";
import { PRIORITIES, PRIORITY_LABELS } from "../services/shortlistStore.js";

// One entry of the list with its own small edit form (note + priority).
function Entry({ entry, onSave, onRemove }) {
  const [note, setNote] = useState(entry.note);
  const [priority, setPriority] = useState(entry.priority);
  const [busy, setBusy] = useState(false);
  const changed = note.trim() !== entry.note || priority !== entry.priority;

  async function run(action) {
    setBusy(true);
    try {
      await action();
    } finally {
      setBusy(false);
    }
  }

  return (
    <li className="card shortlist-entry">
      <ArtifactGlyph category={entry.category} size="small" />
      <div className="shortlist-entry-body">
        <p className="accession">{entry.accession}</p>
        <h2>
          <Link to={`/artifacts/${entry.artifactId}`}>{entry.title}</Link>
        </h2>
        <p className="muted small">
          {entry.category} · added {formatDate(entry.addedAt)}
        </p>
        <form
          className="shortlist-form"
          onSubmit={(event) => {
            event.preventDefault();
            run(() => onSave(entry, { note: note.trim().slice(0, 200), priority }));
          }}
        >
          <label className="filter">
            <span>Priority</span>
            <select value={priority} onChange={(event) => setPriority(event.target.value)} disabled={busy}>
              {PRIORITIES.map((value) => (
                <option key={value} value={value}>
                  {PRIORITY_LABELS[value]}
                </option>
              ))}
            </select>
          </label>
          <label className="filter shortlist-note">
            <span>Note</span>
            <input
              value={note}
              onChange={(event) => setNote(event.target.value)}
              maxLength={200}
              placeholder="Why it matters, what to check…"
              disabled={busy}
            />
          </label>
          <div className="shortlist-actions">
            <button type="submit" className="button button-small button-primary" disabled={!changed || busy}>
              {busy ? "Saving…" : "Save"}
            </button>
            <button
              type="button"
              className="button button-small button-danger"
              disabled={busy}
              onClick={() => run(() => onRemove(entry))}
            >
              Remove
            </button>
          </div>
        </form>
      </div>
    </li>
  );
}

const MODE_TEXT = {
  guest: "This list is kept in this browser only. Log in and it will be stored with your account.",
  cloud: "Stored with your account in the cloud. It follows you across logouts and devices, and only you can read it.",
  device:
    "The cloud could not be reached, so changes are saved on this device under your account and will sync on the next connection.",
};

export default function Shortlist() {
  useDocumentTitle("Study list");
  const { items, status, mode, isGuest, guestItems, update, remove, importGuest } = useShortlist();
  const { notify } = useToast();
  const [only, setOnly] = useState("");
  const [importing, setImporting] = useState(false);

  const visible = useMemo(() => (only ? items.filter((item) => item.priority === only) : items), [items, only]);

  async function handleSave(entry, patch) {
    const result = await update(entry, patch);
    notify(result.mode === "device" ? "Saved on this device. It will sync later." : "Entry saved.");
  }

  async function handleRemove(entry) {
    await remove(entry.artifactId);
    notify(`${entry.title} was removed from your study list.`, "info");
  }

  async function handleImport() {
    setImporting(true);
    try {
      const result = await importGuest();
      notify(`${plural(result.imported, "entry", "entries")} moved into your account.`);
    } finally {
      setImporting(false);
    }
  }

  return (
    <section className="page">
      <header className="page-head">
        <p className="eyebrow">Personal</p>
        <h1>Study list</h1>
        <p className="lede">Artifacts you want to look at, each with a priority and a note of your own.</p>
      </header>

      {status === "ready" ? <Notice tone={mode === "device" ? "warning" : "info"}>{MODE_TEXT[mode]}</Notice> : null}
      {isGuest ? (
        <p>
          <Link className="button button-primary" to="/login" state={{ from: { pathname: "/shortlist" } }}>
            Log in to keep this list
          </Link>
        </p>
      ) : null}

      {!isGuest && guestItems > 0 ? (
        <div className="card import-box">
          <p>
            {plural(guestItems, "entry", "entries")} you saved before logging in {guestItems === 1 ? "is" : "are"} still
            in this browser.
          </p>
          <button type="button" className="button" onClick={handleImport} disabled={importing}>
            {importing ? "Moving…" : "Move into my account"}
          </button>
        </div>
      ) : null}

      {status !== "ready" ? <Loading label="Loading your study list…" /> : null}

      {status === "ready" && items.length === 0 ? (
        <EmptyState title="Your study list is empty">
          <p>Open the catalogue and press the bookmark on any artifact.</p>
          <Link className="button button-primary" to="/artifacts">
            Browse the catalogue
          </Link>
        </EmptyState>
      ) : null}

      {status === "ready" && items.length > 0 ? (
        <>
          <div className="results-head">
            <p className="results-count">
              {only ? `${visible.length} of ${plural(items.length, "entry", "entries")}` : plural(items.length, "entry", "entries")}
            </p>
            <label className="filter filter-inline">
              <span>Show</span>
              <select value={only} onChange={(event) => setOnly(event.target.value)}>
                <option value="">All priorities</option>
                {PRIORITIES.map((value) => (
                  <option key={value} value={value}>
                    {PRIORITY_LABELS[value]}
                  </option>
                ))}
              </select>
            </label>
          </div>
          {visible.length === 0 ? <p className="muted">No entry has this priority.</p> : null}
          <ul className="shortlist">
            {visible.map((entry) => (
              // updatedAt in the key: after a save the row takes the stored values again.
              <Entry key={`${entry.artifactId}-${entry.updatedAt}`} entry={entry} onSave={handleSave} onRemove={handleRemove} />
            ))}
          </ul>
        </>
      ) : null}
    </section>
  );
}
