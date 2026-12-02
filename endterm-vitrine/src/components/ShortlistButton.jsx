import { useState } from "react";
import { useShortlist } from "../context/ShortlistContext.jsx";
import { useToast } from "../context/ToastContext.jsx";

// Adds an artifact to the personal study list, or takes it off.
export default function ShortlistButton({ artifact, compact = false }) {
  const { has, add, remove, isGuest, status } = useShortlist();
  const { notify } = useToast();
  const [busy, setBusy] = useState(false);
  const listed = has(artifact.id);

  async function toggle() {
    setBusy(true);
    try {
      if (listed) {
        await remove(artifact.id);
        notify(`${artifact.title} was taken off your study list.`, "info");
      } else {
        const result = await add(artifact);
        if (isGuest) notify("Added to the study list in this browser. Log in to keep it with your account.", "info");
        else if (result.mode === "device") notify("Added on this device. It will sync when the cloud is reachable.", "info");
        else notify(`${artifact.title} is on your study list.`);
      }
    } finally {
      setBusy(false);
    }
  }

  const label = listed ? "On study list" : "Add to study list";
  return (
    <button
      type="button"
      className={`shortlist-toggle${listed ? " is-on" : ""}${compact ? " is-compact" : ""}`}
      onClick={toggle}
      disabled={busy || status !== "ready"}
      aria-pressed={listed}
      aria-label={compact ? `${label}: ${artifact.title}` : undefined}
      title={compact ? label : undefined}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M6 3h12v18l-6-4.5L6 21z" />
      </svg>
      {compact ? null : <span>{busy ? "Saving…" : label}</span>}
    </button>
  );
}
