import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { FOCUS_PARAM, focusValue, parseFocus } from "./expedition/focusParam.js";
import { sessionStore, takeClimb } from "./expedition/handoff.js";
import { CHECKPOINTS } from "./expedition/route.js";
import EverestCanvas from "./scene/EverestCanvas.jsx";
import SceneErrorBoundary from "./scene/SceneErrorBoundary.jsx";
import Overlay from "./ui/Overlay.jsx";
import ExpeditionFallback from "./ui/ExpeditionFallback.jsx";
import { useDocumentTitle, useMediaQuery, usePageVisible } from "./hooks/useBrowserState.js";
import { useExpedition } from "./hooks/useExpedition.js";
import { useHeightField } from "./hooks/useHeightField.js";
import { useSummitWeather } from "./hooks/useSummitWeather.js";
import { useSunClock } from "./hooks/useSunClock.js";
import { useWebGLSupport } from "./hooks/useWebGLSupport.js";
import "./EverestPage.scss";

export default function EverestPage() {
  useDocumentTitle("Everest — Beyond the Clouds");
  // Shared by the weather panel and the checkpoint detail; fetched on request.
  const weather = useSummitWeather();

  const gpuTier = useWebGLSupport();
  const terrain = useHeightField(gpuTier);
  const [searchParams, setSearchParams] = useSearchParams();
  const [linked] = useState(() => parseFocus(searchParams.get(FOCUS_PARAM)));
  // A climb kept across a visit to Downhill; coming back skips the intro.
  const [restored] = useState(() => takeClimb(sessionStore(), CHECKPOINTS.length));
  const [expedition, dispatch] = useExpedition(linked?.checkpoint ?? null, restored);
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const visible = usePageVisible();
  const clock = useSunClock();
  const altitudeRef = useRef(null);
  const headingRef = useRef(null);
  // Pixels the panels cover at the bottom of the view, halved; written by the
  // overlay, read by the scene each frame.
  const viewShiftRef = useRef(0);
  const [northRequest, setNorthRequest] = useState(0);
  const faceNorth = useCallback(() => setNorthRequest((n) => n + 1), []);

  // A peak or landmark id. Choosing one clears the route focus, and the reverse.
  const [placeFocus, setPlaceFocus] = useState(linked?.place ?? null);
  const [peakLabels, setPeakLabels] = useState(true);
  const [routePoint, setRoutePoint] = useState(null);
  const routeDispatch = useCallback(
    (action) => {
      setPlaceFocus(null);
      dispatch(action);
    },
    [dispatch],
  );
  const selectPlace = useCallback(
    (id) => {
      dispatch({ type: "overview" });
      setPlaceFocus(id);
    },
    [dispatch],
  );

  const showCheckpoint = useCallback(
    (id) => routeDispatch({ type: "focus", index: CHECKPOINTS.findIndex((c) => c.id === id) }),
    [routeDispatch],
  );

  // Keep `?focus=` in step with the selection, replacing the history entry so
  // Back still leaves the page. Other query parameters are kept.
  const focus = focusValue(expedition.focus, placeFocus);
  useEffect(() => {
    if ((searchParams.get(FOCUS_PARAM) ?? null) === focus) return;
    setSearchParams(
      (params) => {
        if (focus) params.set(FOCUS_PARAM, focus);
        else params.delete(FOCUS_PARAM);
        return params;
      },
      { replace: true },
    );
  }, [focus, searchParams, setSearchParams]);

  const [sceneFailure, setSceneFailure] = useState(null);
  const handleRenderError = useCallback(() => setSceneFailure("render-error"), []);
  const handleContextLost = useCallback(() => setSceneFailure("context-lost"), []);

  let fallbackReason = sceneFailure;
  if (gpuTier === "none") fallbackReason = "no-webgl";
  else if (terrain.status === "error") fallbackReason = "terrain";

  if (fallbackReason) {
    return <ExpeditionFallback reason={fallbackReason} expedition={expedition} dispatch={dispatch} focus={focus} weather={weather} />;
  }

  return (
    <main className="everest-page">
      {terrain.status === "ready" ? (
        <SceneErrorBoundary onError={handleRenderError}>
          <EverestCanvas
            field={terrain.field}
            gpuTier={gpuTier}
            expedition={expedition}
            dispatch={routeDispatch}
            reducedMotion={reducedMotion}
            sun={clock.sun}
            placeFocus={placeFocus}
            peakLabels={peakLabels}
            routePoint={routePoint}
            onSelectPlace={selectPlace}
            active={visible}
            altitudeRef={altitudeRef}
            headingRef={headingRef}
            northRequest={northRequest}
            onContextLost={handleContextLost}
            viewShiftRef={viewShiftRef}
            skipIntro={restored != null}
          />
        </SceneErrorBoundary>
      ) : (
        <p className="everest-page__loading" role="status">Loading terrain…</p>
      )}
      <Overlay
        expedition={expedition}
        dispatch={routeDispatch}
        altitudeRef={altitudeRef}
        headingRef={headingRef}
        onFaceNorth={faceNorth}
        clock={clock}
        onShowCheckpoint={showCheckpoint}
        onProfilePoint={setRoutePoint}
        refining={terrain.refining}
        focus={focus}
        weather={weather}
        viewShiftRef={viewShiftRef}
        peaks={{
          focusedId: placeFocus,
          onSelect: selectPlace,
          onOverview: () => routeDispatch({ type: "overview" }),
          labelsVisible: peakLabels,
          onToggleLabels: setPeakLabels,
        }}
        landmarks={{
          focusedId: placeFocus,
          onSelect: selectPlace,
          onOverview: () => routeDispatch({ type: "overview" }),
        }}
      />
    </main>
  );
}
