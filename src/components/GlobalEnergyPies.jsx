import { worldData } from "../data/energy-story";
import { ResponsiveEnergyPieComparison } from "./EnergyPieComparison";

const years = [1965, 2000, 2024];

const data = years
  .map((year) => worldData.find((d) => d.year === year))
  .filter(Boolean);

export const ResponsiveGlobalEnergyPies = () => {
  return (
    <ResponsiveEnergyPieComparison
      data={data}
      monochrome
      label="Global fossil energy consumption in 1965, 2000 and 2024"
    />
  );
};
