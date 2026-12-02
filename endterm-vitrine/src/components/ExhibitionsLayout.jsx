import { NavLink, Outlet } from "react-router";

// Nested layout: the heading and tabs stay while the list, a single exhibition,
// or the form is rendered into <Outlet />.
export default function ExhibitionsLayout() {
  return (
    <section className="page">
      <header className="page-head">
        <p className="eyebrow">Secondary records</p>
        <h1>Exhibitions</h1>
        <p className="lede">
          Each exhibition has a hall, a number of display cases and an insurance cap. Artifacts are placed into
          exhibitions from the catalogue.
        </p>
        <nav className="tabs" aria-label="Exhibition pages">
          <NavLink to="/exhibitions" end>
            All exhibitions
          </NavLink>
          <NavLink to="/exhibitions/new">New exhibition</NavLink>
        </nav>
      </header>
      <Outlet />
    </section>
  );
}
