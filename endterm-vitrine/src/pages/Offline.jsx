import { Link } from "react-router";
import { useAppUpdate } from "../hooks/useAppUpdate.js";
import { useConnectivity, useRecheckConnection } from "../hooks/useConnectivity.js";
import { useDocumentTitle } from "../hooks/useDocumentTitle.js";

// The in-app offline page. (public/offline.html is the fallback the service worker
// serves when even the app shell cannot start.)
export default function Offline() {
  useDocumentTitle("Offline");
  const connection = useConnectivity();
  const recheck = useRecheckConnection();
  const { offlineReady } = useAppUpdate();

  return (
    <section className="page prose">
      <header className="page-head">
        <p className="eyebrow">{connection.online ? "You are online" : "You are offline"}</p>
        <h1>{connection.online ? "The connection is working" : "There is no connection"}</h1>
        <p className="lede">
          {connection.online
            ? "Everything is available. This page explains what keeps working when the network drops."
            : "Vitrine keeps working from what is saved on this device. Here is what you can and cannot do."}
        </p>
      </header>

      <div className="card offline-status">
        <p>
          <strong>Connection:</strong> {connection.checking ? "checking…" : connection.online ? "online" : "offline"}
          {connection.checkedAt ? ` · checked at ${new Date(connection.checkedAt).toLocaleTimeString()}` : ""}
        </p>
        <p>
          <strong>Offline copy:</strong>{" "}
          {offlineReady
            ? "saved. The app can start without a network."
            : "not saved yet. It is stored the first time the site is opened online."}
        </p>
        <button type="button" className="button" onClick={() => recheck()} disabled={connection.checking}>
          {connection.checking ? "Checking…" : "Retry connection"}
        </button>
      </div>

      <h2>Works offline</h2>
      <ul>
        <li>
          Every page of the app, and the <Link to="/artifacts">catalogue</Link> with search, filters and sorting.
        </li>
        <li>
          <Link to="/exhibitions">Exhibitions</Link> and placements, if you were already signed in.
        </li>
        <li>
          The <Link to="/dashboard">dashboard</Link> and your <Link to="/shortlist">study list</Link>. Changes to the
          list are kept on this device and sent to your account when the connection returns.
        </li>
      </ul>

      <h2>Needs the network</h2>
      <ul>
        <li>Logging in, signing up, and signing in with Google.</li>
        <li>Syncing the study list with your account.</li>
        <li>Downloading a new version of the app.</li>
      </ul>
    </section>
  );
}
