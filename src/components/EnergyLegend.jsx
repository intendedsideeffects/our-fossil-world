import { storyKeys, storyColors, storyLabels } from "../data/energy-story";

export const EnergyLegend = () => {
  return (
    <div className="energy-legend" aria-label="Energy sources">
      {storyKeys.map((key) => (
        <span className="energy-legend-item" key={key}>
          <span
            className="energy-legend-swatch"
            style={{ backgroundColor: storyColors[key] }}
            aria-hidden="true"
          />
          {storyLabels[key]}
        </span>
      ))}
    </div>
  );
};
