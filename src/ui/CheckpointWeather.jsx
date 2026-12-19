import { compassPoint, conditionsAt, currentHour, levelsAboveGround } from "../weather/summitWeather.js";
import { meters, nepalTime, signed } from "./weatherFormat.js";

// The loaded forecast at a checkpoint. Renders nothing until the visitor has
// loaded the forecast in the weather panel, so it never makes a request. A
// refresh keeps showing the last forecast until the new one arrives.
export default function CheckpointWeather({ weather, elevation }) {
  if (!weather?.forecast) return null;
  const { forecast, fetchedAt } = weather;

  const hour = currentHour(forecast.hours, fetchedAt);
  const here = conditionsAt(hour, elevation);
  const lowest = levelsAboveGround(hour)[0];

  return (
    <div className="everest-acclim everest-checkpoint-weather">
      <span className="everest-acclim__label">Forecast at {nepalTime(hour.time)} NPT</span>
      <p className="everest-acclim__line">
        {here
          ? `${signed(here.temperature)} °C, wind ${Math.round(here.windSpeed)} km/h from the ${compassPoint(here.windFrom)}.`
          : `No forecast this low: the model's lowest level above its own smoothed terrain is at ${meters(lowest.height)} here.`}
      </p>
    </div>
  );
}
