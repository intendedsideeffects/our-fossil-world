/**
 * Renders a responsive world map with proportional pie charts
 * and editorial annotations.
 */

import { useRef } from "react";
import * as d3 from "d3";
import { feature } from "topojson-client";
import { useDimensions } from "../hooks/use-dimensions";
import { countryData, storyKeys, storyColors } from "../data/energy-story";
import world from "../data/world.json";

// Convert TopoJSON into GeoJSON and exclude Antarctica.

const countries = feature(world, world.objects.countries);

const geography = {
  type: "FeatureCollection",
  features: countries.features.filter(
    (d) => d.properties.name !== "Antarctica",
  ),
};

// Resolve naming differences between the datasets.

const countryNames = {
  "United States": "United States of America",
};

// Use the same reference value across all years.

const maxConsumption = d3.max(
  countryData.flatMap(({ values }) => values),
  (d) => d.total,
);

const pie = d3
  .pie()
  .sort(null)
  .value((d) => d.value);

const EnergyMap = ({ width, height, year, annotations }) => {
  if (width < 100 || height < 150) return null;

  const compact = width < 600;
  const annotationSpace = compact ? 90 : 0;

  // Fit the map to the available space.

  const projection = d3.geoNaturalEarth1().fitExtent(
    [
      [12, 12],
      [width - 12, height - annotationSpace - 12],
    ],
    geography,
  );

  const path = d3.geoPath(projection);

  // Scale circle area proportionally to energy consumption.

  const radius = d3
    .scaleSqrt()
    .domain([0, maxConsumption])
    .range([0, Math.min(width * 0.045, (height - annotationSpace) * 0.11)]);

  // Match energy records with geographic features.

  const selectedCountries = countryData
    .map(({ country, values }) => {
      const row = values.find((d) => d.year === year);

      const countryFeature = geography.features.find(
        (d) => d.properties.name === (countryNames[country] ?? country),
      );

      if (!row || !countryFeature) return null;

      return {
        ...row,
        position: projection(d3.geoCentroid(countryFeature)),
      };
    })
    .filter(Boolean)
    .sort((a, b) => b.total - a.total);

  // Display only one annotation on smaller screens.

  const visibleAnnotations = annotations.slice(0, compact ? 1 : 2);

  return (
    <svg
      width={width}
      height={height}
      role="img"
      aria-label={`National energy consumption in ${year}`}
    >
      {/* Geographic background */}

      <g className="map-geography">
        {geography.features.map((d, i) => (
          <path
            key={i}
            d={path(d)}
            fill="#DEDDD5"
            stroke="#F5F3EE"
            strokeWidth={0.5}
          />
        ))}
      </g>

      {/* Proportional pie charts */}

      <g className="map-pies">
        {selectedCountries.map((d) => {
          const arc = d3.arc().innerRadius(0).outerRadius(radius(d.total));

          const segments = pie(
            storyKeys.map((key) => ({
              key,
              value: d[key],
            })),
          );

          return (
            <g key={d.country} transform={`translate(${d.position})`}>
              {segments.map((segment) => (
                <path
                  key={segment.data.key}
                  d={arc(segment)}
                  fill={storyColors[segment.data.key]}
                  stroke="#F5F3EE"
                  strokeWidth={0.5}
                />
              ))}
            </g>
          );
        })}
      </g>

      {/* Editorial annotations */}

      <g className="map-annotations">
        {visibleAnnotations.map((annotation) => {
          const country = selectedCountries.find(
            (d) => d.country === annotation.country,
          );

          if (!country) return null;

          const [cx, cy] = country.position;

          // Position annotation text.

          const tx = compact
            ? 16
            : Math.max(
                12,
                Math.min(annotation.position.x * width, width - 212),
              );

          const ty = compact
            ? height - annotationSpace + 20
            : Math.max(
                20,
                Math.min(annotation.position.y * height, height - 90),
              );

          // Calculate the connecting line.

          const endX = tx + 4;
          const endY = ty - 16;

          const angle = Math.atan2(endY - cy, endX - cx);
          const r = radius(country.total);

          const startX = cx + Math.cos(angle) * (r + 3);
          const startY = cy + Math.sin(angle) * (r + 3);

          return (
            <g key={annotation.country}>
              <path
                d={`M ${startX} ${startY} L ${startX} ${endY} H ${endX}`}
                className="map-annotation-line"
              />

              <text x={tx} y={ty} className="map-annotation-country">
                {annotation.country}
              </text>

              {annotation.lines.map((line, i) => (
                <text
                  key={i}
                  x={tx}
                  y={ty + 19 + i * 16}
                  className="map-annotation-text"
                >
                  {line}
                </text>
              ))}
            </g>
          );
        })}
      </g>
    </svg>
  );
};

// Responsive map wrapper.

export const ResponsiveEnergyMap = (props) => {
  const chartRef = useRef(null);
  const { width, height } = useDimensions(chartRef);

  return (
    <div ref={chartRef} style={{ width: "100%", height: "100%" }}>
      <EnergyMap width={width} height={height} {...props} />
    </div>
  );
};
