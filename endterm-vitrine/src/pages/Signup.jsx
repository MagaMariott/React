import { useMemo, useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router";
import { Loading, Notice } from "../components/Feedback.jsx";
import Field from "../components/Field.jsx";
import GoogleButton from "../components/GoogleButton.jsx";
import PasswordChecklist from "../components/PasswordChecklist.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { useDocumentTitle } from "../hooks/useDocumentTitle.js";
import { authErrorMessage } from "../services/authErrors.js";
import { checkPassword, validateSignup } from "../services/validation.js";

export default function Signup() {
  useDocumentTitle("Sign up");
  const { user, ready, configured, signup, loginWithGoogle } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state && location.state.from;
  const target = from && from.pathname ? `${from.pathname}${from.search || ""}` : "/profile";

  const [values, setValues] = useState({ name: "", email: "", password: "", confirm: "" });
  const [errors, setErrors] = useState({});
  const [failure, setFailure] = useState("");
  const [pending, setPending] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  // Recomputed only when the password itself changes, not on every other keystroke.
  const rules = useMemo(() => checkPassword(values.password), [values.password]);

  if (!ready) return <Loading label="Checking your session…" />;
  if (user && !pending) return <Navigate to={target} replace />;

  function change(name, value) {
    const next = { ...values, [name]: value };
    setValues(next);
    setFailure("");
    if (submitted) setErrors(validateSignup(next));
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
    setSubmitted(true);
    const found = validateSignup(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    finish(() => signup(values.email.trim(), values.password, values.name.trim()), "Account created. You are logged in.");
  }

  return (
    <section className="page auth-page">
      <div className="card auth-card">
        <p className="eyebrow">Account</p>
        <h1>Sign up</h1>
        <p className="muted">An account lets you place artifacts, manage exhibitions and keep a study list.</p>
        {!configured ? <Notice tone="error">{authErrorMessage({ code: "auth/missing-config" })}</Notice> : null}

        <form onSubmit={handleSubmit} noValidate>
          <Field label="Name (optional)">
            <input
              value={values.name}
              onChange={(event) => change("name", event.target.value)}
              autoComplete="name"
              maxLength={40}
            />
          </Field>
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
              autoComplete="new-password"
            />
          </Field>
          <PasswordChecklist rules={rules} />
          <Field label="Repeat password" error={errors.confirm}>
            <input
              type="password"
              value={values.confirm}
              onChange={(event) => change("confirm", event.target.value)}
              autoComplete="new-password"
            />
          </Field>
          {failure ? <Notice tone="error">{failure}</Notice> : null}
          <button type="submit" className="button button-primary button-wide" disabled={pending}>
            {pending ? "Creating the account…" : "Create account"}
          </button>
        </form>

        <p className="divider">
          <span>or</span>
        </p>
        <GoogleButton disabled={pending} onClick={() => finish(loginWithGoogle, "Signed in with Google.")}>
          Sign up with Google
        </GoogleButton>

        <p className="auth-switch">
          Already have an account?{" "}
          <Link to="/login" state={location.state}>
            Log in
          </Link>
        </p>
      </div>
    </section>
  );
}
