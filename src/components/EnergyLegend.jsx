/**
 * Renders a shared legend for the three energy categories.
 * Colours, labels and category order come from energy-story.js
 * to ensure consistency across all visualisations.
 */

import { storyKeys, storyColors, storyLabels } from "../data/energy-story";

export const EnergyLegend = () => (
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
