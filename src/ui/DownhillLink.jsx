import { Link, useLocation } from "react-router-dom";
import { saveHandoff, sessionStore } from "../expedition/handoff.js";

export const DOWNHILL_PATH = "/downhill/";

// Leaves for Everest Downhill, keeping the climb and this view's address so
// the game's "Back to the expedition" link returns here.
export default function DownhillLink({ expedition, className = "" }) {
  const { pathname, search, hash } = useLocation();
  const keep = () => {
    saveHandoff(sessionStore(), { path: pathname + search + hash, expedition });
  };

  return (
    <Link to={DOWNHILL_PATH} className={`everest-button everest-downhill-link ${className}`} onClick={keep}>
      Play Downhill
    </Link>
  );
}
