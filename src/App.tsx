import { lazy, Suspense } from "react";
import { BrowserRouter, HashRouter, Routes, Route, Link } from "react-router-dom";
import { Toaster } from "sonner";
import { MotionConfig } from "framer-motion";
import Layout from "./components/Layout";
import ErrorBoundary from "./components/ErrorBoundary";
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Planner = lazy(() => import("./pages/Planner"));
const Itinerary = lazy(() => import("./pages/Itinerary"));
const Budget = lazy(() => import("./pages/Budget"));
const Catalog = lazy(() => import("./pages/CatalogPage"));
const Packing = lazy(() => import("./pages/Packing"));
const MapPage = lazy(() => import("./pages/MapPage"));
const Work = lazy(() => import("./pages/Work"));
const Weather = lazy(() => import("./pages/Weather"));
const Gallery = lazy(() => import("./pages/Gallery"));
const Settings = lazy(() => import("./pages/Settings"));
const HealthSafety = lazy(() => import("./pages/HealthSafety"));
const Router = import.meta.env.BASE_URL === "/" ? BrowserRouter : HashRouter;
export default function App() {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <Router>
          <Suspense
            fallback={
              <div className="loading-screen">
                <div className="skeleton" />
                <p>Pregătim următorul capitol…</p>
              </div>
            }
          >
            <Routes>
              <Route element={<Layout />}>
                <Route index element={<Dashboard />} />
                <Route path="planner" element={<Planner />} />
                <Route path="itinerary" element={<Itinerary />} />
                <Route path="budget" element={<Budget />} />
                <Route path="packing" element={<Packing />} />
                <Route path="map" element={<MapPage />} />
                <Route path="work" element={<Work />} />
                <Route path="weather" element={<Weather />} />
                <Route path="gallery" element={<Gallery />} />
                <Route path="settings" element={<Settings />} />
                <Route path="health-safety" element={<HealthSafety />} />
                {[
                  "destinations",
                  "accommodation",
                  "transport",
                  "experiences",
                  "diving",
                  "trekking",
                  "beaches",
                  "food",
                  "gear",
                  "documents",
                  "journal",
                  "bucket",
                ].map((p) => (
                  <Route key={p} path={p} element={<Catalog />} />
                ))}
                <Route
                  path="*"
                  element={
                    <div className="empty">
                      <h1>Ai ieșit puțin de pe traseu.</h1>
                      <Link to="/">Înapoi la aventură</Link>
                    </div>
                  }
                />
              </Route>
            </Routes>
          </Suspense>
          <Toaster richColors position="bottom-right" />
        </Router>
      </MotionConfig>
    </ErrorBoundary>
  );
}
