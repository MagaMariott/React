// What happens when the connection comes back: answers held in memory may have been
// produced offline, so they are dropped and every visible list fetches again.
import { subscribeConnectivity } from "./connectivity.js";
import { invalidate } from "./queryCache.js";
import { reloadCatalog } from "./server/db.js";

let started = false;

export function startReconnectSync() {
  if (started) return;
  started = true;
  subscribeConnectivity((state, previous) => {
    if (state.online && !previous.online) {
      reloadCatalog()
        .catch(() => {})
        .then(() => invalidate(["/"]));
    }
  });
}
