import { airAt, altitudeZone, PRESSURE_SOURCE, ZONES_SOURCE } from "../expedition/air.js";

const percent = (value) => `${Math.round(value * 100)}%`;

export default function AirReadout({ elevation }) {
  const air = airAt(elevation);
  const zone = altitudeZone(elevation);

  return (
    <div className={`everest-air${zone ? ` everest-air--${zone.id}` : ""}`}>
      <div className="everest-air__row">
        <span className="everest-air__label">Oxygen</span>
        <span className="everest-air__value">{percent(air.oxygen)} of sea level</span>
      </div>
      <meter
        className="everest-air__meter"
        min={0}
        max={1}
        value={air.oxygen}
        aria-label="Oxygen compared with sea level"
        aria-valuetext={`${percent(air.oxygen)} of sea level`}
      />
      <p className="everest-air__meta">
        <a href={PRESSURE_SOURCE} target="_blank" rel="noreferrer">
          {Math.round(air.torr)} mmHg · {air.kpa.toFixed(1)} kPa
        </a>
        {zone && (
          <>
            {" · "}
            <a href={ZONES_SOURCE} target="_blank" rel="noreferrer">{zone.label}</a>
          </>
        )}
      </p>
    </div>
  );
}
