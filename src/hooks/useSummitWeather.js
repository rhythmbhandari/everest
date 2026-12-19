import { useCallback, useEffect, useRef, useState } from "react";
import { forecastUrl, parseForecast } from "../weather/summitWeather.js";

const TIMEOUT_MS = 15000;

// Fetches the summit forecast only when `load` is called, so the page makes no
// third-party request unless the visitor asks for the weather.
export function useSummitWeather() {
  const [state, setState] = useState({ status: "idle", forecast: null, fetchedAt: null });
  const controllerRef = useRef(null);

  useEffect(() => () => controllerRef.current?.abort(), []);

  const load = useCallback(async () => {
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    setState((current) => ({ ...current, status: "loading" }));

    try {
      const response = await fetch(forecastUrl(), { signal: controller.signal });
      if (!response.ok) throw new Error(`Forecast request failed: ${response.status}`);
      const forecast = parseForecast(await response.json());
      if (controllerRef.current === controller) setState({ status: "ready", forecast, fetchedAt: Date.now() });
    } catch (error) {
      if (controllerRef.current !== controller) return;
      console.error("[everest] summit forecast failed", error);
      setState((current) => ({ ...current, status: "error" }));
    } finally {
      clearTimeout(timer);
    }
  }, []);

  return { ...state, load };
}
