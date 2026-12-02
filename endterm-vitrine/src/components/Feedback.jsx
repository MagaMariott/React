// The three states every data screen can be in besides "here is the data".

export function Loading({ label = "Loading…" }) {
  return (
    <div className="state state-loading" role="status">
      <span className="spinner" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}

export function ErrorState({ title = "That did not load", error, onRetry, children }) {
  return (
    <div className="state state-error" role="alert">
      <h2>{title}</h2>
      <p>{error && error.message ? error.message : "Something went wrong."}</p>
      <div className="state-actions">
        {onRetry ? (
          <button type="button" className="button" onClick={onRetry}>
            Try again
          </button>
        ) : null}
        {children}
      </div>
    </div>
  );
}

export function EmptyState({ title, children }) {
  return (
    <div className="state state-empty">
      <h2>{title}</h2>
      {children}
    </div>
  );
}

// An inline message under a form or next to a button.
export function Notice({ tone = "info", children }) {
  return (
    <p className={`notice notice-${tone}`} role={tone === "error" ? "alert" : "status"}>
      {children}
    </p>
  );
}
