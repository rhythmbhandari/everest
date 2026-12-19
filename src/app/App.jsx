import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";

// Both pages load on demand. Three.js sits in a chunk they share, and the
// expedition never loads Downhill code.
const EverestPage = lazy(() => import("../EverestPage.jsx"));
const DownhillPage = lazy(() => import("../downhill/DownhillPage.jsx"));

function Loading({ children }) {
  return <div className="app-loading">{children}</div>;
}

export default function App() {
  return (
    <Routes>
      <Route
        path="/"
        element={
          <Suspense fallback={<Loading>Loading terrain</Loading>}>
            <EverestPage />
          </Suspense>
        }
      />
      <Route
        path="/downhill"
        element={
          <Suspense fallback={<Loading>Loading Downhill</Loading>}>
            <DownhillPage />
          </Suspense>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
