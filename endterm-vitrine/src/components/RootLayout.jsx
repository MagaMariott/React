import { Suspense, useEffect, useState } from "react";
import { Link, Outlet, useLocation } from "react-router";
import { useConnectivity } from "../hooks/useConnectivity.js";
import { Loading } from "./Feedback.jsx";
import NavBar from "./NavBar.jsx";
import PwaBanners from "./PwaBanners.jsx";

// The frame around every page: header with navigation, PWA strips, the page itself
// (through <Outlet />), and the footer.
export default function RootLayout() {
  const { online } = useConnectivity();
  const { pathname } = useLocation();
  // Local UI state: whether the menu is unfolded on a narrow screen.
  const [menuOpen, setMenuOpen] = useState(false);

  // A new page starts at the top with the menu folded.
  // Changing only the query string (filters) does not scroll.
  useEffect(() => {
    window.scrollTo(0, 0);
    setMenuOpen(false);
  }, [pathname]);

  return (
    <div className="app">
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header className="site-header">
        <div className="site-header-top">
          <Link to="/" className="wordmark">
            <span className="wordmark-mark" aria-hidden="true" />
            Vitrine
          </Link>
          <div className="site-header-tools">
            <span className={online ? "net-pill is-online" : "net-pill is-offline"} role="status">
              {online ? "Online" : "Offline"}
            </span>
            <button
              type="button"
              className="nav-toggle"
              aria-expanded={menuOpen}
              aria-controls="main-nav"
              onClick={() => setMenuOpen((open) => !open)}
            >
              {menuOpen ? "Close" : "Menu"}
            </button>
          </div>
        </div>
        <NavBar open={menuOpen} onNavigate={() => setMenuOpen(false)} />
      </header>
      <PwaBanners />
      <main id="main" className="site-main">
        {/* Lazy pages show this fallback while their code is downloading. */}
        <Suspense fallback={<Loading label="Opening the page…" />}>
          <Outlet />
        </Suspense>
      </main>
      <footer className="site-footer">
        <p>Vitrine · depot and exhibition planner · end-term project by Temirlan Satybaldy, KBTU</p>
        <p className="site-footer-build">Build {__APP_VERSION__}</p>
      </footer>
    </div>
  );
}
