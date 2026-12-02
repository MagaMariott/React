import { lazy } from "react";
import { BrowserRouter, Route, Routes } from "react-router";
import ExhibitionsLayout from "./components/ExhibitionsLayout.jsx";
import RequireAuth from "./components/RequireAuth.jsx";
import RootLayout from "./components/RootLayout.jsx";
import ArtifactList from "./pages/ArtifactList.jsx";
import Home from "./pages/Home.jsx";

// Lazy pages: each becomes its own file in the build and is downloaded the first time
// its route is opened. <Suspense> in RootLayout shows a loader meanwhile.
const About = lazy(() => import("./pages/About.jsx"));
const ArtifactDetail = lazy(() => import("./pages/ArtifactDetail.jsx"));
const Dashboard = lazy(() => import("./pages/Dashboard.jsx"));
const ExhibitionCreate = lazy(() => import("./pages/ExhibitionCreate.jsx"));
const ExhibitionDetail = lazy(() => import("./pages/ExhibitionDetail.jsx"));
const ExhibitionEdit = lazy(() => import("./pages/ExhibitionEdit.jsx"));
const ExhibitionList = lazy(() => import("./pages/ExhibitionList.jsx"));
const Login = lazy(() => import("./pages/Login.jsx"));
const NotFound = lazy(() => import("./pages/NotFound.jsx"));
const Offline = lazy(() => import("./pages/Offline.jsx"));
const Profile = lazy(() => import("./pages/Profile.jsx"));
const Shortlist = lazy(() => import("./pages/Shortlist.jsx"));
const Signup = lazy(() => import("./pages/Signup.jsx"));

// The app lives under /React/vitrine/ on GitHub Pages; the router strips that prefix.
const basename = import.meta.env.BASE_URL.replace(/\/$/, "");

export default function App() {
  return (
    <BrowserRouter basename={basename}>
      <Routes>
        {/* Shared layout: header, navigation and footer around every page. */}
        <Route element={<RootLayout />}>
          <Route index element={<Home />} />
          <Route path="about" element={<About />} />

          <Route path="artifacts" element={<ArtifactList />} />
          <Route path="artifacts/:id" element={<ArtifactDetail />} />

          {/* Nested routes with their own layout. Changing records needs an account. */}
          <Route path="exhibitions" element={<ExhibitionsLayout />}>
            <Route index element={<ExhibitionList />} />
            <Route
              path="new"
              element={
                <RequireAuth>
                  <ExhibitionCreate />
                </RequireAuth>
              }
            />
            <Route path=":id" element={<ExhibitionDetail />} />
            <Route
              path=":id/edit"
              element={
                <RequireAuth>
                  <ExhibitionEdit />
                </RequireAuth>
              }
            />
          </Route>

          <Route path="dashboard" element={<Dashboard />} />
          <Route path="shortlist" element={<Shortlist />} />
          <Route
            path="profile"
            element={
              <RequireAuth>
                <Profile />
              </RequireAuth>
            }
          />

          <Route path="login" element={<Login />} />
          <Route path="signup" element={<Signup />} />
          <Route path="offline" element={<Offline />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
