/**
 * Combines year navigation, the responsive energy map
 * and the shared legend.
 */

import { useState } from "react";
import { ResponsiveEnergyMap } from "./EnergyMap";
import { EnergyNavigation } from "./EnergyNavigation";
import { EnergyLegend } from "./EnergyLegend";
import { annotations } from "../data/map-annotations";

const options = [1965, 1980, 2000, 2010, 2024].map((year) => ({
  value: year,
  label: String(year),
}));

export const CountryEnergyExplorer = () => {
  const [year, setYear] = useState(1965);

  return (
    <figure className="snapshot-explorer">
      <EnergyNavigation
        options={options}
        value={year}
        onChange={setYear}
        label="Select year"
      />

      <div className="energy-map-container">
        <ResponsiveEnergyMap year={year} annotations={annotations[year]} />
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
