import { useCallback, useEffect, useMemo, useState } from "react";
import { CHECKPOINTS } from "../expedition/route.js";
import { nepalHour, nepalTimeOnDay, solarPosition } from "../lighting/sun.js";

const SUMMIT = CHECKPOINTS.at(-1);
const LIVE_REFRESH_MS = 60000;
const DAYTIME_HOUR = 9;

const sunAt = (date) => solarPosition(date, SUMMIT.lat, SUMMIT.lon);

// The sun over the summit, either live or at a chosen hour (Nepal time) today.
// When it is night in Nepal the view opens at a morning hour instead, so first
// visits show the range in daylight; live is one step away.
export function useSunClock() {
  const [now, setNow] = useState(() => new Date());
  const [hour, setHour] = useState(() => (sunAt(new Date()).elevation < 0 ? DAYTIME_HOUR : null));

  useEffect(() => {
    if (hour !== null) return undefined;
    const id = setInterval(() => setNow(new Date()), LIVE_REFRESH_MS);
    return () => clearInterval(id);
  }, [hour]);

  const goLive = useCallback(() => {
    setNow(new Date());
    setHour(null);
  }, []);

  return useMemo(() => {
    const liveSun = sunAt(now);
    return {
      live: hour === null,
      liveIsNight: liveSun.elevation < 0,
      hour: hour ?? nepalHour(now),
      sun: hour === null ? liveSun : sunAt(nepalTimeOnDay(now, hour)),
      setHour,
      goLive,
    };
  }, [now, hour, goLive]);
}
