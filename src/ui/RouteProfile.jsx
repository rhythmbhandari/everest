import { useState } from "react";
import { checkpointState } from "../expedition/expedition.js";
import { LANDMARKS } from "../discover/landmarks.js";
import { ROUTE_PROFILE } from "../expedition/profile.js";

const WIDTH = 300;
const HEIGHT = 96;
const PAD = { top: 8, right: 8, bottom: 18, left: 28 };
const MIN_M = 5000;
const MAX_M = 9000;
const GRID_M = [6000, 7000, 8000];
const KM_TICKS = [0, 5, 10];

const { points, checkpoints: stops, landmarks, length } = ROUTE_PROFILE;

// Landmark names by route point, for the hover readout.
const LANDMARK_AT = new Map(landmarks.map((stop, i) => [stop.index, LANDMARKS[i].name]));

const x = (km) => PAD.left + (km / length) * (WIDTH - PAD.left - PAD.right);
const y = (m) => PAD.top + ((MAX_M - m) / (MAX_M - MIN_M)) * (HEIGHT - PAD.top - PAD.bottom);
const BASE = y(MIN_M);

const LINE = points.map((p, i) => `${i ? "L" : "M"}${x(p.distance).toFixed(1)},${y(p.elevation).toFixed(1)}`).join("");
const AREA = `${LINE}L${x(length).toFixed(1)},${BASE}L${x(0)},${BASE}Z`;

const formatMeters = (m) => `${Math.round(m).toLocaleString("en-US")} m`;
const SUMMARY = `Elevation profile: ${length.toFixed(1)} km from ${formatMeters(points[0].elevation)} at Base Camp to ${formatMeters(points.at(-1).elevation)} at the summit on the terrain model.`;

const describe = (p, index) =>
  [`${p.distance.toFixed(1)} km`, formatMeters(p.elevation), LANDMARK_AT.get(index)].filter(Boolean).join(" · ");

function nearestIndex(km) {
  let best = 0;
  points.forEach((p, i) => {
    if (Math.abs(p.distance - km) < Math.abs(points[best].distance - km)) best = i;
  });
  return best;
}

const STEP_KEYS = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 };

// `onPointChange` receives the hovered route point index, or null, so the 3D
// view can mark the same spot.
export default function RouteProfile({ expedition, onPointChange }) {
  const [index, setIndex] = useState(null);
  const hover = index == null ? null : points[index];
  const reachedIndex = expedition.reached > 0 ? stops[expedition.reached - 1].index : -1;
  const reachedKm = reachedIndex >= 0 ? points[reachedIndex].distance : 0;
  const current = hover ?? points[Math.max(0, reachedIndex)];

  const show = (next) => {
    if (next === index) return;
    setIndex(next);
    onPointChange?.(next);
  };

  const onPointerMove = (event) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const vx = ((event.clientX - rect.left) / rect.width) * WIDTH;
    const km = ((vx - PAD.left) / (WIDTH - PAD.left - PAD.right)) * length;
    show(nearestIndex(Math.min(length, Math.max(0, km))));
  };

  // Arrow keys walk the route. They are kept from the window listener that
  // orbits the camera.
  const onKeyDown = (event) => {
    let next = null;
    if (event.key in STEP_KEYS) {
      const from = index ?? Math.max(0, reachedIndex);
      next = Math.min(points.length - 1, Math.max(0, from + STEP_KEYS[event.key]));
    } else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = points.length - 1;
    else if (event.key === "Escape" && index != null) next = -1;
    else return;
    event.preventDefault();
    event.stopPropagation();
    show(next === -1 ? null : next);
  };

  return (
    <figure className="everest-profile">
      <svg
        className="everest-profile__chart"
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        role="slider"
        aria-label="Position along the route"
        aria-describedby="everest-profile-summary"
        aria-valuemin={0}
        aria-valuemax={Number(length.toFixed(1))}
        aria-valuenow={Number(current.distance.toFixed(1))}
        aria-valuetext={describe(current, index ?? Math.max(0, reachedIndex))}
        tabIndex={0}
        onPointerMove={onPointerMove}
        onPointerLeave={() => show(null)}
        onKeyDown={onKeyDown}
        onBlur={() => show(null)}
      >
        <defs>
          <clipPath id="everest-profile-reached">
            <rect x={0} y={0} width={x(reachedKm)} height={HEIGHT} />
          </clipPath>
        </defs>

        {GRID_M.map((m) => (
          <g key={m}>
            <line
              className={`everest-profile__grid${m === 8000 ? " everest-profile__grid--death" : ""}`}
              x1={PAD.left}
              x2={WIDTH - PAD.right}
              y1={y(m)}
              y2={y(m)}
            />
            <text className="everest-profile__tick" x={PAD.left - 4} y={y(m) + 3} textAnchor="end">
              {m / 1000}k
            </text>
          </g>
        ))}
        {KM_TICKS.map((km) => (
          <text key={km} className="everest-profile__tick" x={x(km)} y={HEIGHT - 4} textAnchor="middle">
            {km} km
          </text>
        ))}

        <path className="everest-profile__area" d={AREA} />
        <path className="everest-profile__line" d={LINE} />
        {reachedIndex > 0 && (
          <path className="everest-profile__line everest-profile__line--reached" d={LINE} clipPath="url(#everest-profile-reached)" />
        )}

        {landmarks.map((stop) => (
          <rect
            key={stop.id}
            className="everest-profile__landmark"
            x={x(stop.distance) - 2.5}
            y={y(stop.elevation) - 2.5}
            width={5}
            height={5}
            transform={`rotate(45 ${x(stop.distance)} ${y(stop.elevation)})`}
          />
        ))}

        {stops.map((stop, index) => {
          const state = checkpointState(expedition, index);
          const focused = expedition.focus === index;
          return (
            <circle
              key={stop.id}
              className={`everest-profile__stop everest-profile__stop--${state}${focused ? " is-focused" : ""}`}
              cx={x(stop.distance)}
              cy={y(stop.elevation)}
              r={focused ? 4.5 : 3.5}
            />
          );
        })}

        {hover && (
          <g className="everest-profile__hover" aria-hidden="true">
            <line x1={x(hover.distance)} x2={x(hover.distance)} y1={PAD.top} y2={BASE} />
            <circle cx={x(hover.distance)} cy={y(hover.elevation)} r={3} />
          </g>
        )}
      </svg>
      <figcaption className="everest-profile__caption" aria-hidden="true">
        {hover ? describe(hover, index) : `${length.toFixed(1)} km · terrain model`}
      </figcaption>
      <p id="everest-profile-summary" className="everest-visually-hidden">
        {SUMMARY} Use the arrow keys to walk the route.
      </p>
    </figure>
  );
}
