const COMPASS = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
const COMPASS_WORDS = {
  N: "north",
  NE: "north-east",
  E: "east",
  SE: "south-east",
  S: "south",
  SW: "south-west",
  W: "west",
  NW: "north-west",
};

function compassPoint(azimuth) {
  return COMPASS[Math.round(azimuth / 45) % 8];
}

function formatHour(hour) {
  const minutes = Math.round(hour * 60) % (24 * 60);
  return `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
}

function describeSun({ elevation, azimuth }) {
  const degrees = Math.abs(Math.round(elevation));
  const side = elevation >= 0 ? "above" : "below";
  const point = compassPoint(azimuth);
  return {
    short: `${degrees}° ${side} horizon · ${point}`,
    long: `${degrees}° ${side} the horizon, ${COMPASS_WORDS[point]}`,
  };
}

export default function SunControl({ clock }) {
  const { live, liveIsNight, hour, sun, setHour, goLive } = clock;
  const time = formatHour(hour);
  const description = describeSun(sun);

  return (
    <section className="everest-sun" aria-labelledby="everest-sun-title">
      <div className="everest-sun__head">
        <h2 id="everest-sun-title" className="everest-sun__title">Sun</h2>
        <span className="everest-sun__time">
          {live && <span className="everest-sun__live">Live</span>}
          {time} NPT
        </span>
      </div>
      <input
        className="everest-sun__slider"
        type="range"
        min={0}
        max={23.75}
        step={0.25}
        value={Math.min(23.75, Math.round(hour * 4) / 4)}
        onChange={(event) => setHour(Number(event.target.value))}
        aria-label="Time of day, Nepal time"
        aria-valuetext={`${time}, sun ${description.long}`}
      />
      <div className="everest-sun__foot">
        <p className="everest-sun__readout">{description.short}</p>
        {!live && (
          <button
            type="button"
            className="everest-button everest-sun__reset"
            onClick={goLive}
            title={liveIsNight ? "Back to live time (it is night in Nepal now)" : "Back to live time"}
          >
            {liveIsNight ? "Live · night" : "Live"}
          </button>
        )}
      </div>
    </section>
  );
}
