import { useConnectivity } from "../hooks/useConnectivity.js";
import { formatDateTime } from "../services/format.js";

// Shown above catalogue data when it comes from the copy the service worker saved.
export default function CachedNotice({ cachedAt }) {
  const { online } = useConnectivity();
  if (!cachedAt && online) return null;

  return (
    <p className="cache-note" role="status">
      {cachedAt
        ? `Offline copy: the catalogue was saved on this device on ${formatDateTime(cachedAt)}. It refreshes when the connection returns.`
        : "You are offline. This screen is served from what was saved on this device."}
    </p>
  );
}
