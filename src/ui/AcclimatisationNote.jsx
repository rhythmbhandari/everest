import { CHECKPOINTS } from "../expedition/route.js";
import { acclimatisation, ASCENT_SOURCE, GUIDELINE, guidelineNights } from "../expedition/acclimatisation.js";

const meters = (m) => `${m.toLocaleString("en-US")} m`;

export default function AcclimatisationNote({ index }) {
  const leg = acclimatisation(CHECKPOINTS, index);

  let gain = null;
  if (leg.gain != null && !leg.sleeps) {
    gain = `+${meters(leg.gain)} from ${leg.from} on summit day, then back down. Nobody sleeps here.`;
  } else if (leg.gain != null) {
    gain = `+${meters(leg.gain)} of sleeping altitude from ${leg.from}, ${
      leg.overGuideline ? "more than" : "within"
    } the ${meters(GUIDELINE.perNight)}-a-night guideline.`;
  }

  return (
    <div className="everest-acclim">
      <span className="everest-acclim__label">Acclimatisation</span>
      {gain && <p className="everest-acclim__line">{gain}</p>}
      {leg.nights != null && (
        <p className="everest-acclim__line">
          About {leg.nights} nights of gradual ascent from {meters(GUIDELINE.above)} to sleep here at the guideline pace.{" "}
          <a href={ASCENT_SOURCE} target="_blank" rel="noreferrer">
            Guideline
          </a>
        </p>
      )}
      <p className="everest-acclim__line everest-acclim__line--muted">
        The climb counts nights against this guideline, starting at Base Camp on night{" "}
        {guidelineNights(CHECKPOINTS[0].elevation)} after a trek at the same pace. Everest expeditions acclimatise
        differently, with rotations between camps and supplemental oxygen high on the mountain.
      </p>
    </div>
  );
}
