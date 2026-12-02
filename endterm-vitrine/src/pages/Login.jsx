import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router";
import { Loading, Notice } from "../components/Feedback.jsx";
import Field from "../components/Field.jsx";
import GoogleButton from "../components/GoogleButton.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { useDocumentTitle } from "../hooks/useDocumentTitle.js";
import { authErrorMessage } from "../services/authErrors.js";
import { validateLogin } from "../services/validation.js";

// Where to go after a successful login: back to the page that asked for it.
function destination(location) {
  const from = location.state && location.state.from;
  if (!from || !from.pathname || from.pathname === "/login" || from.pathname === "/signup") return "/profile";
  return `${from.pathname}${from.search || ""}`;
}

export default function Login() {
  useDocumentTitle("Log in");
  const { user, ready, configured, login, loginWithGoogle } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const target = destination(location);

  const [values, setValues] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [failure, setFailure] = useState("");
  const [pending, setPending] = useState(false);

  if (!ready) return <Loading label="Checking your session…" />;
  // Already signed in (or just signed in): leave the form.
  if (user) return <Navigate to={target} replace />;

  function change(name, value) {
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
    setFailure("");
  }

  async function finish(action, successMessage) {
    setPending(true);
    setFailure("");
    try {
      await action();
      notify(successMessage);
      navigate(target, { replace: true });
    } catch (error) {
      setFailure(authErrorMessage(error));
      setPending(false);
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    const found = validateLogin(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    finish(() => login(values.email.trim(), values.password), "Welcome back.");
  }

  return (
    <section className="page auth-page">
      <div className="card auth-card">
        <p className="eyebrow">Account</p>
        <h1>Log in</h1>
        {location.state && location.state.from ? (
          <Notice>Log in to continue to the page you asked for.</Notice>
        ) : null}
        {!configured ? <Notice tone="error">{authErrorMessage({ code: "auth/missing-config" })}</Notice> : null}

        <form onSubmit={handleSubmit} noValidate>
          <Field label="Email" error={errors.email}>
            <input
              type="email"
              value={values.email}
              onChange={(event) => change("email", event.target.value)}
              autoComplete="email"
              inputMode="email"
            />
          </Field>
          <Field label="Password" error={errors.password}>
            <input
              type="password"
              value={values.password}
              onChange={(event) => change("password", event.target.value)}
              autoComplete="current-password"
            />
          </Field>
          {failure ? <Notice tone="error">{failure}</Notice> : null}
          <button type="submit" className="button button-primary button-wide" disabled={pending}>
            {pending ? "Logging in…" : "Log in"}
          </button>
        </form>

        <p className="divider">
          <span>or</span>
        </p>
        <GoogleButton disabled={pending} onClick={() => finish(loginWithGoogle, "Signed in with Google.")} />

        <p className="auth-switch">
          No account yet?{" "}
          <Link to="/signup" state={location.state}>
            Sign up
          </Link>
        </p>
      </div>
    </section>
  );
}
