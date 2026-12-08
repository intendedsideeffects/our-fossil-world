/**
 * Combines the interactive year navigation, responsive energy map
 * and shared legend into a single figure.
 */

import { useState } from "react";
import { ResponsiveEnergyMap } from "./EnergyMap";
import { EnergyNavigation } from "./EnergyNavigation";
import { EnergyLegend } from "./EnergyLegend";
import { getMapAnnotations } from "../data/map-annotations";

// Available historical snapshots.
const years = [1965, 1980, 2000, 2010, 2024];

const options = years.map((year) => ({
  value: year,
  label: String(year),
}));

export const CountryEnergyExplorer = () => {
  const [year, setYear] = useState(1965);

  // Retrieve editorial annotations for the selected year.
  const annotations = getMapAnnotations(year);

  return (
    <figure className="snapshot-explorer">
      <EnergyNavigation
        options={options}
        value={year}
        onChange={setYear}
        label="Select year"
      />

      <div className="energy-map-container">
        <ResponsiveEnergyMap year={year} annotations={annotations} />
      </div>

      <figcaption className="figure-footer">
        <p className="source">
          Circle area represents national energy consumption (TWh). Selected
          countries.
        </p>

        <EnergyLegend />
      </figcaption>
    </figure>
  );
};
