import { useState } from "react";
import { ResponsiveEnergyMap } from "./EnergyMap";
import { storyColors } from "../data/energy-story";
import { getMapAnnotations } from "../data/map-annotations";

const years = [1965, 1980, 2000, 2010, 2024];

export const CountryEnergyExplorer = () => {
  const [year, setYear] = useState(1965);

  const annotations = getMapAnnotations(year);

  return (
    <figure className="energy-explorer snapshot-explorer">
      <div className="snapshot-years" role="group" aria-label="Select year">
        {years.map((snapshot) => (
          <button
            key={snapshot}
            type="button"
            className={`snapshot-year ${year === snapshot ? "active" : ""}`}
            aria-pressed={year === snapshot}
            onClick={() => setYear(snapshot)}
          >
            {snapshot}
          </button>
        ))}
      </div>

      <div className="energy-map-container">
        <ResponsiveEnergyMap year={year} annotations={annotations} />
      </div>

      <div className="snapshot-legend">
        <span style={{ color: storyColors.fossil }}>Fossil fuels</span>

        <span style={{ color: "#777972" }}>Nuclear</span>

        <span style={{ color: storyColors.renewable }}>Renewables</span>
      </div>

      <figcaption className="source">
        National primary energy consumption · Circle area represents total
        consumption. Selected countries.
      </figcaption>
    </figure>
  );
};
