import { barometricPressure, PRESSURE_SOURCE } from "../expedition/air.js";
import { CHECKPOINTS } from "../expedition/route.js";
import {
  compassPoint,
  conditionsAt,
  currentHour,
  dailySummary,
  levelsAboveGround,
  SUMMIT,
  WEATHER_SOURCE,
} from "../weather/summitWeather.js";
import { dayLabel, meters, nepalTime, range, signed } from "./weatherFormat.js";

const HPA_PER_TORR = 1.33322;
const MODEL_PRESSURE = barometricPressure(SUMMIT.elevation) * HPA_PER_TORR;

function uncoveredNote(rows, gridElevation, lowestLevel) {
  const names = rows.map((row) => row.checkpoint.name).join(", ");
  const grid = Number.isFinite(gridElevation) ? ` (its grid cell here averages ${meters(gridElevation)})` : "";
  return `${names}: no forecast. The model smooths the terrain${grid}, and its lowest level above that is at ${meters(lowestLevel)}.`;
}

// `weather` comes from useSummitWeather in the page, shared with the
// checkpoint detail.
export default function WeatherPanel({ weather, defaultOpen = false }) {
  const { status, forecast, fetchedAt, load } = weather;
  const now = forecast && currentHour(forecast.hours, fetchedAt);
  const route = now ? CHECKPOINTS.map((checkpoint) => ({ checkpoint, here: conditionsAt(now, checkpoint.elevation) })) : [];
  const covered = route.filter((row) => row.here);
  const uncovered = route.filter((row) => !row.here);
  const lowest = now && levelsAboveGround(now)[0];

  return (
    <details className="everest-help everest-weather" open={defaultOpen || undefined}>
      <summary>Mountain weather</summary>

      {!forecast && (
        <p className="everest-weather__intro">
          Forecast for the summit ({SUMMIT.elevation.toLocaleString("en-US")} m) and the upper camps from the GFS weather
          model. Loading it sends a request to open-meteo.com.
        </p>
      )}

      {forecast && now && (
        <>
          <h3 className="everest-weather__caption everest-weather__caption--first">At the summit now</h3>
          <dl className="everest-weather__now">
            <div>
              <dt>Temperature</dt>
              <dd>{signed(now.temperature)} °C</dd>
            </div>
            <div>
              <dt>Wind</dt>
              <dd>
                {Math.round(now.windSpeed)} km/h from the {compassPoint(now.windFrom)}
              </dd>
            </div>
            <div>
              <dt>Air pressure</dt>
              <dd>{Math.round(now.pressure)} hPa</dd>
            </div>
            <div>
              <dt>Model atmosphere</dt>
              <dd>
                {Math.round(MODEL_PRESSURE)} hPa ·{" "}
                <a href={PRESSURE_SOURCE} target="_blank" rel="noreferrer">
                  West 1996
                </a>
              </dd>
            </div>
          </dl>
          <table className="everest-weather__days">
            <caption className="everest-weather__caption">Summit by day, Nepal time</caption>
            <thead>
              <tr>
                <th scope="col">Day</th>
                <th scope="col">Temperature</th>
                <th scope="col">Wind</th>
              </tr>
            </thead>
            <tbody>
              {dailySummary(forecast.hours).map((day) => (
                <tr key={day.date}>
                  <th scope="row">{dayLabel(day.date)}</th>
                  <td>{range(day.minTemperature, day.maxTemperature, "°C")}</td>
                  <td>{range(day.minWind, day.maxWind, "km/h")}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <table className="everest-weather__days everest-weather__route">
            <caption className="everest-weather__caption">Now along the route</caption>
            <thead>
              <tr>
                <th scope="col">Place</th>
                <th scope="col">Temperature</th>
                <th scope="col">Wind</th>
              </tr>
            </thead>
            <tbody>
              {covered.map(({ checkpoint, here }) => (
                <tr key={checkpoint.id}>
                  <th scope="row">{checkpoint.name}</th>
                  <td>{signed(here.temperature)} °C</td>
                  <td>
                    {Math.round(here.windSpeed)} km/h {compassPoint(here.windFrom)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {uncovered.length > 0 && lowest && (
            <p className="everest-weather__credit">{uncoveredNote(uncovered, forecast.grid.elevation, lowest.height)}</p>
          )}
        </>
      )}

      <p className="everest-weather__status" role="status">
        {status === "loading" && "Loading forecast…"}
        {status === "error" && "The forecast couldn't be loaded."}
        {status === "ready" && now && `Forecast for ${nepalTime(now.time)} NPT.`}
      </p>

      {/* One button throughout, so keyboard focus stays on it after loading. */}
      <button
        type="button"
        className="everest-button everest-weather__load"
        aria-disabled={status === "loading"}
        onClick={() => status !== "loading" && load()}
      >
        {status === "error" ? "Try again" : forecast ? "Refresh" : "Load forecast"}
      </button>

      <p className="everest-weather__credit">
        <a href={WEATHER_SOURCE.provider} target="_blank" rel="noreferrer">
          Weather data by Open-Meteo.com
        </a>{" "}
        (
        <a href={WEATHER_SOURCE.licence} target="_blank" rel="noreferrer">
          CC BY 4.0
        </a>
        ) from the{" "}
        <a href={WEATHER_SOURCE.model} target="_blank" rel="noreferrer">
          NOAA GFS
        </a>{" "}
        model, interpolated to each altitude between the pressure levels around it. A model forecast, not a measurement.
      </p>
    </details>
  );
}
