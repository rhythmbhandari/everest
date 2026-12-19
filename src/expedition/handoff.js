// Keeps the climb across a visit to Everest Downhill. The expedition lives
// in React state, so leaving the route would reset it. Before the "Play
// Downhill" link navigates, the climb and the page's address (with its
// `?focus=`) go to sessionStorage; Downhill links back to that address, and
// the expedition restores the climb once when it mounts. sessionStorage
// survives a reload of either page in the same tab and nothing else.

export const HANDOFF_KEY = "everest:downhill-handoff:v1";
// Paths are relative to the router's basename (see src/base.js).
export const EXPEDITION_HOME = "/";
const STATUSES = new Set(["idle", "active", "complete"]);
const MAX_RESTS = 99;

function read(storage) {
  try {
    const value = JSON.parse(storage?.getItem(HANDOFF_KEY) ?? "null");
    return value && typeof value === "object" ? value : null;
  } catch {
    return null;
  }
}

function write(storage, value) {
  try {
    if (value) storage?.setItem(HANDOFF_KEY, JSON.stringify(value));
    else storage?.removeItem(HANDOFF_KEY);
  } catch {
    // Without storage the link still works; the climb starts over.
  }
}

// An address on the expedition page, never Downhill itself or another site.
export function safeReturnPath(path) {
  if (typeof path !== "string" || !/^\/(?:[?#]|$)/.test(path)) return EXPEDITION_HOME;
  return path;
}

export function validClimb(climb, total) {
  if (!climb || !STATUSES.has(climb.status)) return null;
  const { status, reached, rests = 0 } = climb;
  if (!Number.isInteger(reached) || !Number.isInteger(rests) || rests < 0 || rests > MAX_RESTS) return null;
  if (status === "idle" && reached !== 0) return null;
  if (status === "active" && (reached < 1 || reached >= total)) return null;
  if (status === "complete" && reached !== total) return null;
  return { status, reached, rests: status === "idle" ? 0 : rests };
}

export function saveHandoff(storage, { path, expedition }) {
  const { status, reached, rests } = expedition;
  write(storage, { path: safeReturnPath(path), climb: { status, reached, rests } });
}

export function returnPath(storage) {
  return safeReturnPath(read(storage)?.path);
}

// The saved climb, once: it is cleared from storage, keeping the return
// address for Downhill's link.
export function takeClimb(storage, total) {
  const saved = read(storage);
  if (!saved?.climb) return null;
  write(storage, { path: saved.path });
  return validClimb(saved.climb, total);
}

export function sessionStore() {
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
}
