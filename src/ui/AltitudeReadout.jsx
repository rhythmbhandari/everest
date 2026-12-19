import { useEffect, useState } from "react";

const SAMPLE_MS = 150;

export default function AltitudeReadout({ altitudeRef }) {
  const [meters, setMeters] = useState(null);

  useEffect(() => {
    const id = setInterval(() => setMeters(altitudeRef.current), SAMPLE_MS);
    return () => clearInterval(id);
  }, [altitudeRef]);

  return (
    <div className="everest-altitude" aria-hidden="true">
      <span className="everest-altitude__label">Camera altitude</span>
      <span className="everest-altitude__value">
        {meters == null ? "—" : meters.toLocaleString("en-US")}
        <span className="everest-altitude__unit"> m</span>
      </span>
    </div>
  );
}
