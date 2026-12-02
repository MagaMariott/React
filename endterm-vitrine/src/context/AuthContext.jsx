import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from "firebase/auth";
import { auth, firebaseConfigured, googleProvider } from "../services/firebase.js";

const AuthContext = createContext(null);

function missingConfig() {
  const error = new Error("Firebase is not configured.");
  error.code = "auth/missing-config";
  return error;
}

// A plain snapshot of the Firebase user: only what the UI shows.
function toAccount(firebaseUser) {
  if (!firebaseUser) return null;
  const provider = firebaseUser.providerData[0];
  return {
    uid: firebaseUser.uid,
    email: firebaseUser.email || "",
    displayName: firebaseUser.displayName || "",
    photoURL: firebaseUser.photoURL || "",
    provider: provider && provider.providerId === "google.com" ? "Google" : "Email and password",
    createdAt: firebaseUser.metadata.creationTime || null,
    lastLoginAt: firebaseUser.metadata.lastSignInTime || null,
  };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  // "ready" turns true once Firebase has reported whether a saved session exists.
  const [ready, setReady] = useState(!firebaseConfigured);

  useEffect(() => {
    if (!auth) return undefined;
    // Fires on login, on logout, and once at start with the restored session.
    return onAuthStateChanged(auth, (next) => {
      setUser(toAccount(next));
      setReady(true);
    });
  }, []);

  const signup = useCallback(async (email, password, displayName) => {
    if (!auth) throw missingConfig();
    const credential = await createUserWithEmailAndPassword(auth, email, password);
    if (displayName) {
      await updateProfile(credential.user, { displayName });
      setUser(toAccount(credential.user));
    }
    return credential.user;
  }, []);

  const login = useCallback((email, password) => {
    if (!auth) return Promise.reject(missingConfig());
    return signInWithEmailAndPassword(auth, email, password);
  }, []);

  const loginWithGoogle = useCallback(() => {
    if (!auth) return Promise.reject(missingConfig());
    return signInWithPopup(auth, googleProvider);
  }, []);

  const logout = useCallback(() => (auth ? signOut(auth) : Promise.resolve()), []);

  const rename = useCallback(async (displayName) => {
    if (!auth || !auth.currentUser) throw missingConfig();
    await updateProfile(auth.currentUser, { displayName });
    setUser(toAccount(auth.currentUser));
  }, []);

  const value = useMemo(
    () => ({ user, ready, configured: firebaseConfigured, signup, login, loginWithGoogle, logout, rename }),
    [user, ready, signup, login, loginWithGoogle, logout, rename],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used inside AuthProvider");
  return value;
}
