import { Link } from "react-router";
import { useDocumentTitle } from "../hooks/useDocumentTitle.js";

export default function About() {
  useDocumentTitle("About");

  return (
    <section className="page prose">
      <header className="page-head">
        <p className="eyebrow">About</p>
        <h1>What Vitrine is</h1>
        <p className="lede">
          An end-term project for the React course at KBTU: a planning tool for a museum depot. “Vitrine” is the word
          for a glass display case.
        </p>
      </header>

      <h2>The idea</h2>
      <p>
        A museum shows only a small part of what it owns. The rest waits in the depot. Before each exhibition a
        registrar decides which objects leave their shelves, and has to respect limits: how many display cases a hall
        has, how much the insurance policy covers, whether an object is stable enough to be moved, and whether
        daylight would damage it. Vitrine keeps those records and checks those limits.
      </p>

      <h2>Three kinds of records</h2>
      <ul>
        <li>
          <strong>Artifacts</strong>: 132 catalogue records with search, six filters, sorting and pages.{" "}
          <Link to="/artifacts">Open the catalogue</Link>.
        </li>
        <li>
          <strong>Exhibitions</strong>: created, edited and deleted by signed-in users.{" "}
          <Link to="/exhibitions">Open exhibitions</Link>.
        </li>
        <li>
          <strong>Placements</strong>: the link between the two. Placing an artifact changes its status, takes a case
          and counts its value against the exhibition's insurance.
        </li>
      </ul>

      <h2>Where the data comes from</h2>
      <p>
        The collection is invented for this project. The catalogue is a JSON file served with the site. A fake API
        inside the app answers requests the way a REST server would: it reads query parameters, filters, sorts and
        pages the records, validates writes and answers with HTTP-style errors. Exhibitions and placements are saved
        in this browser, so they survive a reload. Accounts are real: sign-in goes through Firebase Authentication,
        and the personal study list is stored per account.
      </p>

      <h2>Works offline</h2>
      <p>
        Vitrine is an installable app. After the first visit the pages, the catalogue and your depot records open
        without a connection. Signing in and syncing the study list need the network. See{" "}
        <Link to="/offline">what works offline</Link>.
      </p>

      <h2>Built with</h2>
      <p>
        React 18, React Router, Firebase Authentication and Cloud Firestore, a hand-written service worker, and Vite.
        No UI library: the styles are plain CSS.
      </p>

      <h2>Author</h2>
      <dl className="fact-list fact-list-single">
        <div>
          <dt>Name</dt>
          <dd>Temirlan Satybaldy</dd>
        </div>
        <div>
          <dt>University</dt>
          <dd>KBTU</dd>
        </div>
        <div>
          <dt>GitHub</dt>
          <dd>
            <a href="https://github.com/MagaMariott/React" target="_blank" rel="noreferrer">
              MagaMariott/React
            </a>
          </dd>
        </div>
        <div>
          <dt>Address</dt>
          <dd>Planet Earth</dd>
        </div>
      </dl>
    </section>
  );
}
