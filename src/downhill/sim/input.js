// Combines keyboard and touch into one { steer, brake } input.
// Keys give full steer; the keyboard target is eased so a tap makes a small
// correction and a held key a full turn. Touch steering is analog.

export const KEY_RAMP = 0.18; // seconds from centre to full steer on a key

export const STEER_LEFT_KEYS = new Set(["ArrowLeft", "a", "A"]);
export const STEER_RIGHT_KEYS = new Set(["ArrowRight", "d", "D"]);
export const BRAKE_KEYS = new Set(["ArrowDown", "s", "S", " "]);

export function createInputState() {
  return { left: false, right: false, keyBrake: false, keySteer: 0, touchSteer: 0, touchBrake: false };
}

export function keyTarget(state) {
  return (state.right ? 1 : 0) - (state.left ? 1 : 0);
}

// Moves the eased keyboard steer toward the keys held, then returns the
// input for this frame. Touch overrides the keys while a thumb is down.
export function readInput(state, dt) {
  const target = keyTarget(state);
  const step = dt / KEY_RAMP;
  const diff = target - state.keySteer;
  state.keySteer += Math.abs(diff) <= step ? diff : Math.sign(diff) * step;
  const steer = state.touchSteer !== 0 ? state.touchSteer : state.keySteer;
  return { steer, brake: state.keyBrake || state.touchBrake ? 1 : 0 };
}

export function releaseAll(state) {
  Object.assign(state, createInputState());
}

// Steer from a pointer's position on the touch pad: −1 at the left end,
// +1 at the right, with a small dead zone in the middle.
export function padSteer(offsetX, width, deadZone = 0.08) {
  const half = width / 2;
  const raw = Math.max(-1, Math.min(1, (offsetX - half) / (half * 0.8)));
  if (Math.abs(raw) < deadZone) return 0;
  return Math.sign(raw) * ((Math.abs(raw) - deadZone) / (1 - deadZone));
}
