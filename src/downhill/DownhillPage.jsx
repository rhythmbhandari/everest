import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CEDAR_LINE } from "./course/courses.js";
import { gradeCourse } from "./course/grade.js";
import { buildTrack } from "./course/track.js";
import { browserStorage, readBestTimes, recordBestTime } from "./sim/bestTimes.js";
import { GEAR, isGear } from "./sim/gear.js";
import { BRAKE_KEYS, createInputState, releaseAll, STEER_LEFT_KEYS, STEER_RIGHT_KEYS } from "./sim/input.js";
import { createRun, runResult } from "./sim/run.js";
import DownhillCanvas from "./scene/DownhillCanvas.jsx";
import DownhillFallback from "./ui/DownhillFallback.jsx";
import Hud from "./ui/Hud.jsx";
import { FinishScreen, PauseScreen, StartScreen } from "./ui/Screens.jsx";
import TouchControls from "./ui/TouchControls.jsx";
import { plural, spokenTime } from "./ui/format.js";
import { returnPath, sessionStore } from "../expedition/handoff.js";
import SceneErrorBoundary from "../scene/SceneErrorBoundary.jsx";
import { useDocumentTitle, useMediaQuery, usePageVisible } from "../hooks/useBrowserState.js";
import { useWebGLSupport } from "../hooks/useWebGLSupport.js";
import "./DownhillPage.scss";

const COURSE = CEDAR_LINE;
const GEAR_KEY = "everest-downhill:gear";
const CANVAS_LABEL = `Everest Downhill: the ${COURSE.name} course, seen from behind the rider`;

function savedGear() {
  try {
    const id = browserStorage()?.getItem(GEAR_KEY);
    return isGear(id) ? id : "skis";
  } catch {
    return "skis";
  }
}

// Screens: "menu" (course, gear, mode, how to ride), "riding", "paused" and
// "finished". The run itself lives in a ref stepped by the simulator; React
// state changes only on screen changes, gates and the finish.
export default function DownhillPage() {
  useDocumentTitle(`Everest Downhill · ${COURSE.name}`);
  const gpuTier = useWebGLSupport();
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const touch = useMediaQuery("(any-pointer: coarse)");
  const visible = usePageVisible();
  const track = useMemo(() => buildTrack(COURSE), []);
  const grade = useMemo(() => gradeCourse(COURSE), []);
  const [backTo] = useState(() => returnPath(sessionStore()));

  const [gearId, setGearId] = useState(savedGear);
  const [practice, setPractice] = useState(false);
  const [screen, setScreen] = useState("menu");
  const [runKey, setRunKey] = useState(0);
  const [gateStatus, setGateStatus] = useState(() => track.gates.map(() => "pending"));
  const [finish, setFinish] = useState(null);
  const [settled, setSettled] = useState(false);
  const [bests, setBests] = useState(() => readBestTimes(browserStorage(), COURSE.id));
  const [announcement, setAnnouncement] = useState("");
  const [failure, setFailure] = useState(null);
  const [canvasKey, setCanvasKey] = useState(0);

  const runRef = useRef(null);
  const inputRef = useRef(createInputState());
  const hudRef = useRef(null);
  const stage = useRef(null);
  const gear = GEAR[gearId];

  const chooseGear = useCallback((id) => {
    setGearId(id);
    try {
      browserStorage()?.setItem(GEAR_KEY, id);
    } catch {
      // Remembering the gear is a convenience only.
    }
  }, []);

  const startRun = useCallback(() => {
    releaseAll(inputRef.current);
    runRef.current = createRun(track, gear, { practice });
    hudRef.current = null;
    setGateStatus(runRef.current.gates);
    setFinish(null);
    setSettled(false);
    setAnnouncement(practice ? "Practice run started." : "Run started.");
    setRunKey((k) => k + 1);
    setScreen("riding");
  }, [track, gear, practice]);

  const pause = useCallback(() => {
    releaseAll(inputRef.current);
    setScreen((s) => (s === "riding" ? "paused" : s));
  }, []);
  const resume = useCallback(() => setScreen((s) => (s === "paused" ? "riding" : s)), []);
  const toMenu = useCallback(() => {
    releaseAll(inputRef.current);
    runRef.current = null;
    setGateStatus(track.gates.map(() => "pending"));
    setRunKey((k) => k + 1);
    setScreen("menu");
  }, [track]);

  const handleEvents = useCallback(
    (events, run) => {
      if (events.some((e) => e.type === "gate")) setGateStatus(run.gates);
      const missed = events.filter((e) => e.type === "gate" && !e.passed);
      if (missed.length) setAnnouncement(`Missed gate ${missed.map((e) => e.index + 1).join(" and ")}.`);

      if (events.some((e) => e.type === "finish")) {
        const result = runResult(run);
        let best = null;
        let improved = false;
        if (!result.practice) {
          ({ best, improved } = recordBestTime(browserStorage(), COURSE.id, run.gear, result));
          setBests(readBestTimes(browserStorage(), COURSE.id));
        }
        releaseAll(inputRef.current);
        setFinish({ result, best, improved, gear: run.gear });
        setScreen("finished");
        setAnnouncement(
          result.practice
            ? `Practice run complete. ${result.passed} of ${result.total} gates.`
            : `Finished in ${spokenTime(result.time)}${
                result.missed ? `, including ${result.penalty} seconds for ${plural(result.missed, "missed gate")}` : ""
              }.${improved ? " New best time." : ""}`,
        );
      }
    },
    [],
  );

  // The run-out keeps rendering after the finish until the rider stops.
  useEffect(() => {
    if (screen !== "finished" || settled) return undefined;
    const id = setInterval(() => {
      if ((runRef.current?.rider.speed ?? 0) === 0) setSettled(true);
    }, 250);
    return () => clearInterval(id);
  }, [screen, settled]);

  // Pause when the tab is hidden or the window loses focus.
  useEffect(() => {
    if (!visible) pause();
  }, [visible, pause]);
  useEffect(() => {
    window.addEventListener("blur", pause);
    return () => window.removeEventListener("blur", pause);
  }, [pause]);

  // Keyboard play. Keys with Ctrl, Alt or Meta are left to the browser.
  useEffect(() => {
    const input = inputRef.current;
    const onKey = (event) => {
      if (event.ctrlKey || event.altKey || event.metaKey) return;
      const down = event.type === "keydown";
      const key = event.key;

      if (screen === "riding") {
        let used = true;
        if (STEER_LEFT_KEYS.has(key)) input.left = down;
        else if (STEER_RIGHT_KEYS.has(key)) input.right = down;
        else if (BRAKE_KEYS.has(key)) input.keyBrake = down;
        else if (down && (key === "Escape" || key === "p" || key === "P")) pause();
        else if (down && (key === "r" || key === "R") && !event.repeat) startRun();
        else used = false;
        if (used) event.preventDefault();
        return;
      }
      if (!down || event.repeat) return;
      if (screen === "paused" && (key === "Escape" || key === "p" || key === "P")) {
        event.preventDefault();
        resume();
      } else if ((screen === "paused" || screen === "finished") && (key === "r" || key === "R")) {
        event.preventDefault();
        startRun();
      }
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("keyup", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("keyup", onKey);
    };
  }, [screen, pause, resume, startRun]);

  // While riding, focus sits on the stage so Space brakes rather than
  // pressing whichever button had focus.
  useEffect(() => {
    if (screen === "riding") stage.current?.focus({ preventScroll: true });
  }, [screen, runKey]);

  const handleContextLost = useCallback(() => setFailure("context-lost"), []);
  const handleRenderError = useCallback(() => setFailure("render-error"), []);
  const retryGame = useCallback(() => {
    setFailure(null);
    runRef.current = null;
    setScreen("menu");
    setCanvasKey((k) => k + 1);
  }, []);

  const fallbackReason = gpuTier === "none" ? "no-webgl" : failure;
  if (fallbackReason) return <DownhillFallback reason={fallbackReason} backTo={backTo} onRetry={retryGame} />;

  const playing = screen === "riding" || (screen === "finished" && !settled);

  return (
    <main className={`downhill downhill--${screen}`}>
      <div
        ref={stage}
        className="downhill-stage"
        tabIndex={-1}
        role="application"
        aria-label={`${COURSE.name}, riding on ${gear.name.toLowerCase()}`}
      >
        <SceneErrorBoundary key={canvasKey} label="downhill" onError={handleRenderError}>
          <DownhillCanvas
            track={track}
            gear={gear}
            gpuTier={gpuTier}
            gateStatus={gateStatus}
            runRef={runRef}
            inputRef={inputRef}
            hudRef={hudRef}
            playing={playing}
            active={visible}
            reducedMotion={reducedMotion}
            runKey={runKey}
            onEvents={handleEvents}
            onContextLost={handleContextLost}
            label={CANVAS_LABEL}
          />
        </SceneErrorBoundary>
      </div>

      {screen === "riding" && (
        <>
          <Hud hudRef={hudRef} onPause={pause} onRetry={startRun} />
          {touch && <TouchControls inputRef={inputRef} />}
        </>
      )}

      {screen === "menu" && (
        <StartScreen
          course={COURSE}
          grade={grade}
          gearId={gearId}
          onGear={chooseGear}
          practice={practice}
          onPractice={setPractice}
          bests={bests}
          onRide={startRun}
          backTo={backTo}
          touch={touch}
        />
      )}
      {screen === "paused" && (
        <PauseScreen onResume={resume} onRetry={startRun} onMenu={toMenu} backTo={backTo} touch={touch} />
      )}
      {screen === "finished" && finish && (
        <FinishScreen
          result={finish.result}
          gearName={GEAR[finish.gear].name}
          best={finish.best}
          improved={finish.improved}
          onRetry={startRun}
          onMenu={toMenu}
          backTo={backTo}
        />
      )}

      <p className="downhill-sr" role="status" aria-live="polite">
        {announcement}
      </p>
    </main>
  );
}
