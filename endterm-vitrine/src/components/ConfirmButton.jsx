import { useEffect, useState } from "react";

// A destructive button that asks once more before acting: the first click arms it,
// the second click runs the action. It disarms by itself after a few seconds.
export default function ConfirmButton({ children, confirmLabel, onConfirm, pending = false, className = "button button-danger" }) {
  const [armed, setArmed] = useState(false);

  useEffect(() => {
    if (!armed) return undefined;
    const timer = setTimeout(() => setArmed(false), 5000);
    return () => clearTimeout(timer);
  }, [armed]);

  if (!armed) {
    return (
      <button type="button" className={className} onClick={() => setArmed(true)} disabled={pending}>
        {children}
      </button>
    );
  }

  return (
    <span className="confirm">
      <button
        type="button"
        className={className}
        onClick={() => {
          setArmed(false);
          onConfirm();
        }}
        disabled={pending}
      >
        {confirmLabel}
      </button>
      <button type="button" className="button button-quiet" onClick={() => setArmed(false)}>
        Cancel
      </button>
    </span>
  );
}
