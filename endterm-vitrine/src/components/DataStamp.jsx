import { useEffect, useState } from "react";
import { formatAge } from "../services/format.js";

// Says where the data on screen came from: a fresh request, or the in-memory cache.
// The Refresh button skips the cache.
export default function DataStamp({ query }) {
  const [, tick] = useState(0);

  // Re-render every few seconds so "12 s ago" keeps counting.
  useEffect(() => {
    const timer = setInterval(() => tick((value) => value + 1), 5000);
    return () => clearInterval(timer);
  }, []);

  if (!query.updatedAt) return null;
  return (
    <p className="data-stamp">
      <span>
        {query.fetching
          ? "Refreshing…"
          : `${query.fromCache ? "From cache, fetched" : "Fetched"} ${formatAge(query.updatedAt)}`}
      </span>
      <button type="button" className="link-button" onClick={query.refetch} disabled={query.fetching}>
        Refresh
      </button>
    </p>
  );
}
