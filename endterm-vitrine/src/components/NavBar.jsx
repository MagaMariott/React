import { NavLink, useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext.jsx";
import { useShortlist } from "../context/ShortlistContext.jsx";
import { useToast } from "../context/ToastContext.jsx";

const links = [
  { to: "/artifacts", label: "Catalogue" },
  { to: "/exhibitions", label: "Exhibitions" },
  { to: "/dashboard", label: "Dashboard" },
  { to: "/shortlist", label: "Study list" },
  { to: "/about", label: "About" },
];

export default function NavBar({ open = false, onNavigate }) {
  const { user, ready, logout } = useAuth();
  const { items } = useShortlist();
  const { notify } = useToast();
  const navigate = useNavigate();

  async function handleLogout() {
    // Leave first: logging out while still on a protected page would make
    // RequireAuth send the user to /login as if they had asked for that page.
    navigate("/");
    await logout();
    notify("You are logged out.", "info");
  }

  return (
    <nav id="main-nav" className={open ? "nav is-open" : "nav"} aria-label="Main" onClick={onNavigate}>
      <ul className="nav-links">
        {links.map((link) => (
          <li key={link.to}>
            <NavLink to={link.to}>
              {link.label}
              {link.to === "/shortlist" && items.length > 0 ? <span className="nav-count">{items.length}</span> : null}
            </NavLink>
          </li>
        ))}
      </ul>
      <ul className="nav-links nav-account">
        {!ready ? (
          <li className="nav-muted">Checking session…</li>
        ) : user ? (
          <>
            <li>
              <NavLink to="/profile">{user.displayName || user.email}</NavLink>
            </li>
            <li>
              <button type="button" className="nav-button" onClick={handleLogout}>
                Log out
              </button>
            </li>
          </>
        ) : (
          <>
            <li>
              <NavLink to="/login">Log in</NavLink>
            </li>
            <li>
              <NavLink to="/signup" className="nav-cta">
                Sign up
              </NavLink>
            </li>
          </>
        )}
      </ul>
    </nav>
  );
}
