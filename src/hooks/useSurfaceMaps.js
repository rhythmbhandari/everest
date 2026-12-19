import { useEffect, useState } from "react";

// Builds the per-pixel surface maps off the main thread. Returns null until
// they are ready, or for good if the worker fails; the terrain keeps its
// vertex shading in that case.
export function useSurfaceMaps(field, enabled) {
  const [maps, setMaps] = useState(null);

  useEffect(() => {
    setMaps(null);
    if (!enabled) return undefined;

    const worker = new Worker(new URL("../terrain/surfaceMaps.worker.js", import.meta.url), { type: "module" });
    worker.onmessage = ({ data }) => setMaps(data);
    worker.onerror = (event) => {
      console.error("[everest] surface maps failed", event.message);
      worker.terminate();
    };
    worker.postMessage({ width: field.width, height: field.height, elevations: field.elevations });

    return () => worker.terminate();
  }, [field, enabled]);

  return maps;
}
