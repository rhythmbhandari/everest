import { BASE } from "../base.js";

// The terrain licence ships next to the heightmaps (public/terrain-license.txt)
// with the credit, the liability notice and the source.
export default function TerrainLicenceLink() {
  return (
    <a className="everest-licence-link" href={`${BASE}terrain-license.txt`} target="_blank" rel="noreferrer">
      Terrain licence
    </a>
  );
}
