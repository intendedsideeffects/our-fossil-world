/**
 * Compares historical energy consumption with a hypothetical scenario
 * in which energy demand remains at its 1965 level, while nuclear
 * and renewable energy consumption reach their 2024 levels.
 */

import { worldData } from "../data/energy-story";
import { ResponsiveEnergyPieComparison } from "./EnergyPieComparison";

const historical = worldData.find((d) => d.year === 1965);
const current = worldData.find((d) => d.year === 2024);

// Keep total energy demand at its 1965 level.
// Use nuclear and renewable energy values from 2024.
// The remaining demand is met by fossil fuels.

const scenario = {
  year: 2024,
  total: historical.total,
  renewable: current.renewable,
  nuclear: current.nuclear,
  fossil: Math.max(0, historical.total - current.renewable - current.nuclear),
};

// Add display labels to the historical and hypothetical records.

const scenarioData = [
  {
    ...historical,
    label: "1965",
    description: "Actual consumption",
  },
  {
    ...current,
    label: "2024",
    description: "Actual consumption",
  },
  {
    ...scenario,
    label: "2024",
    description: "Hypothetical scenario",
  },
];

export const ResponsiveEnergyScenario = () => (
  <ResponsiveEnergyPieComparison
    data={scenarioData}
    label="Historical and hypothetical global energy consumption"
  />
);
