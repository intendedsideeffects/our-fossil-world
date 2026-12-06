import { worldData } from "../data/energy-story";
import { ResponsiveEnergyPieComparison } from "./EnergyPieComparison";

const historical = worldData.find((d) => d.year === 1965);
const current = worldData.find((d) => d.year === 2024);

const scenario = {
  year: 2024,
  total: historical.total,
  renewable: current.renewable,
  nuclear: current.nuclear,
  fossil: Math.max(0, historical.total - current.renewable - current.nuclear),
};

const data = [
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

export const ResponsiveEnergyScenario = () => {
  return (
    <ResponsiveEnergyPieComparison
      data={data}
      label="Historical and hypothetical global energy consumption"
    />
  );
};
