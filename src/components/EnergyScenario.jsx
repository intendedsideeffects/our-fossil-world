/**
 * Compares historical energy consumption with a hypothetical scenario
 * using 1965 energy demand and 2024 nuclear and renewable energy values.
 */

import { worldData } from "../data/energy-story";
import { ResponsiveEnergyPieComparison } from "./EnergyPieComparison";

const historical = worldData.find((d) => d.year === 1965);
const current = worldData.find((d) => d.year === 2024);

// Keep historical demand and assign the remaining demand to fossil fuels.
const scenario = {
  year: 2024,
  total: historical.total,
  renewable: current.renewable,
  nuclear: current.nuclear,
  fossil: Math.max(0, historical.total - current.renewable - current.nuclear),
};

const scenarioData = [
  {
    ...historical,
    label: "1965",
    description: "Actual consumption",
  },
  {
    ...scenario,
    label: "Hypothetical scenario",
    description: "1965 demand, 2024 energy supply",
  },
];

export const ResponsiveEnergyScenario = () => (
  <ResponsiveEnergyPieComparison
    data={scenarioData}
    comparison
    label="Historical and hypothetical global energy consumption"
  />
);
