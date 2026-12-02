import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import {
  GUEST,
  guestCount,
  importGuestEntries,
  loadShortlist,
  makeEntry,
  removeEntry,
  saveEntry,
} from "../services/shortlistStore.js";
import { useConnectivity } from "../hooks/useConnectivity.js";
import { useAuth } from "./AuthContext.jsx";

const ShortlistContext = createContext(null);

// Global state for the personal study list. The owner is the signed-in uid, or "guest".
// Whenever the owner changes (login, logout) the list is loaded again for that owner.
export function ShortlistProvider({ children }) {
  const { user, ready } = useAuth();
  const owner = user ? user.uid : GUEST;
  const { online } = useConnectivity();
  const [state, setState] = useState({ items: [], status: "loading", mode: "guest", owner: null });
  const [guestItems, setGuestItems] = useState(0);
  const ownerRef = useRef(owner);
  ownerRef.current = owner;

  // Runs again when the connection returns: that is when changes made offline are
  // pushed to the cloud (see loadShortlist).
  useEffect(() => {
    if (!ready) return undefined;
    let cancelled = false;
    setState((current) => (current.owner === owner ? current : { ...current, items: [], status: "loading" }));
    loadShortlist(owner).then((result) => {
      // A slow answer for a previous owner must not land in the new owner's list.
      if (cancelled) return;
      setState({ items: result.items, status: "ready", mode: result.mode, owner });
      setGuestItems(owner === GUEST ? 0 : guestCount());
    });
    return () => {
      cancelled = true;
    };
  }, [owner, ready, online]);

  const apply = useCallback((startedFor, result) => {
    if (ownerRef.current !== startedFor) return;
    setState({ items: result.items, status: "ready", mode: result.mode, owner: startedFor });
  }, []);

  const add = useCallback(
    async (artifact, options) => {
      const startedFor = ownerRef.current;
      const result = await saveEntry(startedFor, makeEntry(artifact, options));
      apply(startedFor, result);
      return result;
    },
    [apply],
  );

  const update = useCallback(
    async (entry, patch) => {
      const startedFor = ownerRef.current;
      const next = { ...entry, ...patch, updatedAt: new Date().toISOString() };
      const result = await saveEntry(startedFor, next);
      apply(startedFor, result);
      return result;
    },
    [apply],
  );

  const remove = useCallback(
    async (artifactId) => {
      const startedFor = ownerRef.current;
      const result = await removeEntry(startedFor, artifactId);
      apply(startedFor, result);
      return result;
    },
    [apply],
  );

  const importGuest = useCallback(async () => {
    const startedFor = ownerRef.current;
    if (startedFor === GUEST) return { imported: 0 };
    const result = await importGuestEntries(startedFor);
    apply(startedFor, result);
    setGuestItems(0);
    return result;
  }, [apply]);

  // A Set makes "is this artifact on my list?" a constant-time check for every card.
  const ids = useMemo(() => new Set(state.items.map((item) => item.artifactId)), [state.items]);

  const value = useMemo(
    () => ({
      items: state.items,
      status: state.status,
      mode: state.mode,
      isGuest: owner === GUEST,
      guestItems,
      has: (artifactId) => ids.has(artifactId),
      add,
      update,
      remove,
      importGuest,
    }),
    [state, owner, guestItems, ids, add, update, remove, importGuest],
  );

  return <ShortlistContext.Provider value={value}>{children}</ShortlistContext.Provider>;
}

export function useShortlist() {
  const value = useContext(ShortlistContext);
  if (!value) throw new Error("useShortlist must be used inside ShortlistProvider");
  return value;
}
