import { useState } from "react";
import { ResponsiveEnergyMap } from "./EnergyMap";
import { EnergyNavigation } from "./EnergyNavigation";
import { getMapAnnotations } from "../data/map-annotations";

const years = [1965, 1980, 2000, 2010, 2024];

const options = years.map((year) => ({
  value: year,
  label: String(year),
}));

export const CountryEnergyExplorer = () => {
  const [year, setYear] = useState(1965);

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

      <figcaption className="source">
        National primary energy consumption (TWh). Circle area represents total
        consumption. Selected countries.
      </figcaption>
    </figure>
  );
};
