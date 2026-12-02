import { Link } from "react-router";
import { applyUpdate, useAppUpdate } from "../hooks/useAppUpdate.js";
import { useConnectivity, useRecheckConnection } from "../hooks/useConnectivity.js";
import { useInstallPrompt } from "../hooks/useInstallPrompt.js";

// Strips under the header: offline, "new build ready", and "install the app".
export default function PwaBanners() {
  const connection = useConnectivity();
  const recheck = useRecheckConnection();
  const update = useAppUpdate();
  const { canInstall, install } = useInstallPrompt();

  return (
    <div className="pwa-banners" aria-live="polite">
      {!connection.online ? (
        <div className="strip strip-offline">
          <p>
            {connection.checking
              ? "Checking the connection…"
              : "You are offline. The catalogue and your depot records still work from this device."}{" "}
            <Link to="/offline">What works offline?</Link>
          </p>
          <button type="button" onClick={() => recheck()} disabled={connection.checking}>
            Retry connection
          </button>
        </div>
      ) : null}
      {update.updateReady ? (
        <div className="strip strip-update">
          <p>A newer build of Vitrine is ready.</p>
          <button type="button" onClick={applyUpdate}>
            Update
          </button>
        </div>
      ) : null}
      {canInstall ? (
        <div className="strip strip-install">
          <p>Install Vitrine on this device to open it in its own window.</p>
          <button type="button" onClick={install}>
            Install
          </button>
        </div>
      ) : null}
    </div>
  );
}
