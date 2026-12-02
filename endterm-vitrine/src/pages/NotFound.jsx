import { Link, useLocation } from "react-router";
import { useDocumentTitle } from "../hooks/useDocumentTitle.js";

export default function NotFound() {
  useDocumentTitle("Page not found");
  const { pathname } = useLocation();

  return (
    <section className="page not-found">
      <div className="empty-case" aria-hidden="true" />
      <p className="eyebrow">Error 404</p>
      <h1>This case is empty</h1>
      <p className="lede">
        There is no page at <code>{pathname}</code>. The address may be mistyped, or the page was moved.
      </p>
      <div className="hero-actions">
        <Link className="button button-primary" to="/">
          Go to the start page
        </Link>
        <Link className="button" to="/artifacts">
          Browse the catalogue
        </Link>
      </div>
    </section>
  );
}
