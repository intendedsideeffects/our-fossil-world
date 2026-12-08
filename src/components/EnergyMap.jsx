/**
 * Renders a world map with proportional pie charts showing
 * national energy consumption and the energy mix for a selected year.
 * Supports responsive layouts and editorial annotations.
 */

import { useRef, useMemo } from "react";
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

// Resolve naming differences between energy and geographic data.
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

/**
 * Matches national energy records with geographic features
 * and projects their geographic centres onto the map.
 */
const getSelectedCountries = (year, projection) =>
  countryData
    .map(({ country, values }) => {
      const row = values.find((d) => d.year === year);

      const countryFeature = geography.features.find(
        (d) => d.properties.name === (countryNames[country] ?? country),
      );

      if (!row || !countryFeature) return null;

      return {
        ...row,
        country,
        position: projection(d3.geoCentroid(countryFeature)),
      };
    })
    .filter(Boolean)
    .sort((a, b) => b.total - a.total);

/**
 * Calculates annotation positions and connecting lines.
 * On smaller screens, annotations are placed below the map.
 */
const getAnnotationLayout = (
  annotation,
  country,
  radius,
  width,
  height,
  compact,
  annotationSpace,
) => {
  const [cx, cy] = country.position;

  const tx = compact
    ? 16
    : Math.max(12, Math.min(annotation.position.x * width, width - 200 - 12));

  const ty = compact
    ? height - annotationSpace + 20
    : Math.max(20, Math.min(annotation.position.y * height, height - 90));

  const endX = tx + 4;
  const endY = ty - 16;

  // Start the connecting line just outside the pie chart.
  const angle = Math.atan2(endY - cy, endX - cx);
  const r = radius(country.total);

  const startX = cx + Math.cos(angle) * (r + 3);
  const startY = cy + Math.sin(angle) * (r + 3);

  const line = `M ${startX} ${startY}
                L ${startX} ${endY}
                H ${endX}`;

  return { tx, ty, line };
};

/**
 * Renders the geographic features, pie charts and annotations
 * using dimensions supplied by the responsive wrapper.
 */
const EnergyMap = ({ width, height, year, annotations = [] }) => {
  const compact = width < 600;
  const annotationSpace = compact ? 90 : 0;

  // Recalculate the projection only when the available space changes.
  const projection = useMemo(() => {
    if (width < 100 || height < 150) return null;

    return d3.geoNaturalEarth1().fitExtent(
      [
        [12, 12],
        [width - 12, height - annotationSpace - 12],
      ],
      geography,
    );
  }, [width, height, annotationSpace]);

  if (!projection) return null;

  const path = d3.geoPath(projection);

  // Scale circle area proportionally to national energy consumption.
  const radius = d3
    .scaleSqrt()
    .domain([0, maxConsumption])
    .range([0, Math.min(width * 0.045, (height - annotationSpace) * 0.11)]);

  const selectedCountries = getSelectedCountries(year, projection);

  // Only display annotations for countries visible on the map.
  const visibleAnnotations = annotations
    .filter((annotation) =>
      selectedCountries.some((d) => d.country === annotation.country),
    )
    .slice(0, compact ? 1 : 2);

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
          const r = radius(d.total);

          const segments = pie(
            storyKeys.map((key) => ({
              key,
              value: d[key],
            })),
          );

          const arc = d3.arc().innerRadius(0).outerRadius(r);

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
      <g className="map-annotations" pointerEvents="none">
        {visibleAnnotations.map((annotation) => {
          const country = selectedCountries.find(
            (d) => d.country === annotation.country,
          );

          const { tx, ty, line } = getAnnotationLayout(
            annotation,
            country,
            radius,
            width,
            height,
            compact,
            annotationSpace,
          );

          return (
            <g key={annotation.country}>
              <path d={line} className="map-annotation-line" />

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

// Measure the container and pass its dimensions to the map.
export const ResponsiveEnergyMap = (props) => {
  const chartRef = useRef(null);
  const { width, height } = useDimensions(chartRef);

  return (
    <div ref={chartRef} style={{ width: "100%", height: "100%" }}>
      <EnergyMap width={width} height={height} {...props} />
    </div>
  );
};
