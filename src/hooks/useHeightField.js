import { useEffect, useState } from "react";
import { decodeGrayPng, inflateInBrowser } from "../terrain/png.js";
import { createHeightField } from "../terrain/heightField.js";
import { BASE } from "../base.js";

const HEIGHTMAPS = {
  high: `${BASE}heightmap.png`,
  low: `${BASE}heightmap@1x.png`,
};

async function loadHeightField(url, signal) {
  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error(`Heightmap request failed: ${response.status} ${url}`);
  const bytes = new Uint8Array(await response.arrayBuffer());
  return createHeightField(await decodeGrayPng(bytes, inflateInBrowser));
}

// The high tier also fetches the 83 kB low heightmap and shows it while the
// 3.7 MB one downloads (`refining`). If only one of the two loads, the page
// keeps it; it fails only when neither does.
export function useHeightField(gpuTier) {
  const [state, setState] = useState({ status: "loading", field: null, refining: false });

  useEffect(() => {
    const target = HEIGHTMAPS[gpuTier];
    if (!target) return undefined;

    const controller = new AbortController();
    const { signal } = controller;
    let final = false;
    setState({ status: "loading", field: null, refining: false });

    const full = loadHeightField(target, signal).then((field) => {
      if (signal.aborted) return;
      final = true;
      setState({ status: "ready", field, refining: false });
    });

    const preview =
      gpuTier === "high"
        ? loadHeightField(HEIGHTMAPS.low, signal).then((field) => {
            if (!signal.aborted && !final) setState({ status: "ready", field, refining: true });
          })
        : full;

    Promise.allSettled([full, preview]).then(([fullResult, previewResult]) => {
      if (signal.aborted || fullResult.status === "fulfilled") return;
      console.error("[everest] terrain failed to load", fullResult.reason);
      if (previewResult.status === "fulfilled" && gpuTier === "high") {
        setState((current) => ({ ...current, refining: false }));
      } else {
        setState({ status: "error", field: null, refining: false });
      }
    });

    return () => controller.abort();
  }, [gpuTier]);

  return state;
}
