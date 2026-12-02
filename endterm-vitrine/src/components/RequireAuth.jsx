import { Navigate, useLocation } from "react-router";
import { useAuth } from "../context/AuthContext.jsx";
import { Loading } from "./Feedback.jsx";

// Wraps pages that need an account. While Firebase is still restoring the session
// nothing is decided; after that a guest is sent to /login, which remembers where
// they were going and returns them there.
export default function RequireAuth({ children }) {
  const { user, ready } = useAuth();
  const location = useLocation();

  if (!ready) return <Loading label="Checking your session…" />;
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  return children;
}
