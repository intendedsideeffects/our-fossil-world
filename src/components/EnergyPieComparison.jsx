/**
 * Renders proportional pie charts for the opening
 * and hypothetical energy scenario.
 */

import { useRef } from "react";
import * as d3 from "d3";
import { useDimensions } from "../hooks/use-dimensions";
import {
  worldData,
  storyKeys,
  storyColors,
  formatTWh,
} from "../data/energy-story";

const referenceTotal = d3.max(worldData, (d) => d.total);

const pie = d3
  .pie()
  .sort(null)
  .value((d) => d.value);

const formatShare = d3.format(".1%");
const formatGrowth = d3.format(".1f");
const formatChange = d3.format(".0%");

/**
 * Arranges the opening pies horizontally or vertically
 * depending on the available width.
 */
const getPieLayout = (width, height, data) => {
  const vertical = width < 600;
  const columnWidth = width / data.length;
  const labelHeight = 100;
  const annotationHeight = vertical ? 100 : 115;

  const relativeRadii = data.map((d) => Math.sqrt(d.total / referenceTotal));

  const maxRadius = vertical
    ? Math.min(
        width * 0.32,
        110,
        (height - data.length * labelHeight - annotationHeight - 24) /
          (2 * d3.sum(relativeRadii)),
      )
    : Math.min(
        columnWidth * 0.43,
        (height - labelHeight - annotationHeight - 12) / 2,
      );

  // Circle area is proportional to total energy consumption.
  const radius = d3
    .scaleSqrt()
    .domain([0, referenceTotal])
    .range([0, Math.max(0, maxRadius)]);

  let cursor = 12;

  const positions = data.map((d, i) => {
    const r = radius(d.total);

    // Reserve space for the annotation on mobile.
    if (vertical && i === data.length - 1) {
      cursor += annotationHeight;
    }

    const baseline = vertical ? cursor + 2 * r : height - labelHeight;

    cursor += 2 * r + labelHeight;

    return {
      x: vertical ? width / 2 : columnWidth * (i + 0.5),
      y: baseline - r,
      baseline,
      r,
    };
  });

  return { vertical, positions };
};

/**
 * Arranges the scenario pies side by side.
 * Uses a local scale to make the comparison more readable.
 */
const getComparisonLayout = (width, height, data) => {
  const columnWidth = width / data.length;
  const annotationHeight = width < 600 ? 100 : 130;
  const labelHeight = 90;

  const maxRadius = Math.max(
    0,
    Math.min(
      columnWidth * 0.38,
      120,
      (height - annotationHeight - labelHeight) / 2,
    ),
  );

  const radius = d3
    .scaleSqrt()
    .domain([0, d3.max(data, (d) => d.total)])
    .range([0, maxRadius]);

  const positions = data.map((d, i) => {
    const r = radius(d.total);
    const y = annotationHeight + maxRadius;

    return {
      x: columnWidth * (i + 0.5),
      y,
      baseline: y + r,
      r,
    };
  });

  return { vertical: false, positions };
};

/**
 * Renders pie segments, annotations and consumption labels.
 */
const EnergyPieComparison = ({
  width,
  height,
  data,
  comparison = false,
  label,
}) => {
  if (width < 100 || height < 120 || !data.length) {
    return null;
  }

  const { vertical, positions } = comparison
    ? getComparisonLayout(width, height, data)
    : getPieLayout(width, height, data);

  const first = data[0];
  const last = data[data.length - 1];
  const lastPosition = positions[positions.length - 1];

  const fossilGrowth = last.fossil / first.fossil;

  // Position the opening annotation above the final pie.
  const annotationX = vertical
    ? width / 2
    : Math.min(width - 12, lastPosition.x + lastPosition.r);

  const annotationY = lastPosition.y - lastPosition.r - 50;

  return (
    <svg width={width} height={height} role="img" aria-label={label}>
      {/* Scenario or opening annotation */}
      {comparison ? (
        <g textAnchor="middle">
          <text x={width / 2} y={40} className="pie-growth">
            {formatChange(fossilGrowth - 1)}
          </text>

          <text x={width / 2} y={60} className="pie-growth-description">
            fossil energy compared with {first.year}
          </text>

          <path
            d={`
              M ${positions[0].x} 88
              V 78
              H ${lastPosition.x}
              V 88
            `}
            className="pie-comparison-line"
          />
        </g>
      ) : (
        <g
          transform={`translate(${annotationX}, ${annotationY})`}
          textAnchor={vertical ? "middle" : "end"}
        >
          <text className="pie-growth">{formatGrowth(fossilGrowth)}×</text>

          <text y={20} className="pie-growth-description">
            as much fossil energy as in {first.year}
          </text>
        </g>
      )}

      {/* Pie charts and labels */}
      {data.map((d, i) => {
        const { x, y, baseline, r } = positions[i];

        const arc = d3.arc().innerRadius(0).outerRadius(r);

        const segments = pie(
          storyKeys.map((key) => ({
            key,
            value: d[key],
          })),
        );

        // Only show fossil fuels in the opening chart.
        const visibleSegments = comparison
          ? segments
          : segments.filter((segment) => segment.data.key === "fossil");

        return (
          <g key={i}>
            <g transform={`translate(${x}, ${y})`}>
              {visibleSegments.map((segment) => (
                <path
                  key={segment.data.key}
                  d={arc(segment)}
                  fill={storyColors[segment.data.key]}
                />
              ))}
            </g>

            <g transform={`translate(${x}, ${baseline})`} textAnchor="middle">
              <text y={24} className="pie-year">
                {d.label ?? d.year}
              </text>

              <text y={58} className="opening-pie-amount">
                {formatTWh(d.fossil)}
              </text>

              <text y={80} className="opening-pie-detail">
                TWh · {formatShare(d.fossil / d.total)}
              </text>
            </g>
          </g>
        );
      })}
    </svg>
  );
};

// Measure the container and pass its dimensions to the chart.
export const ResponsiveEnergyPieComparison = (props) => {
  const chartRef = useRef(null);
  const { width, height } = useDimensions(chartRef);

  return (
    <div ref={chartRef} style={{ width: "100%", height: "100%" }}>
      <EnergyPieComparison width={width} height={height} {...props} />
    </div>
  );
};
