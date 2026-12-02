import { useRef } from "react";
import { Navigate, useLocation } from "react-router";
import { useAuth } from "../context/AuthContext.jsx";
import { Loading } from "./Feedback.jsx";

// Wraps pages that need an account. While Firebase is still restoring the session
// nothing is decided; after that a guest is sent to /login, which remembers where
// they were going and returns them there.
export default function RequireAuth({ children }) {
  const { user, ready } = useAuth();
  const location = useLocation();
  // True once this page has been shown to a signed-in user. If the user then
  // disappears, they logged out here: send them home, not to "log in to continue".
  const wasSignedIn = useRef(false);
  if (user) wasSignedIn.current = true;

  if (!ready) return <Loading label="Checking your session…" />;
  if (!user) {
    if (wasSignedIn.current) return <Navigate to="/" replace />;
    return <Navigate to="/login" replace state={{ from: location }} />;
  }
  return children;
}
