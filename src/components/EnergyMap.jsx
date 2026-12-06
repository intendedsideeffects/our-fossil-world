import { useRef, useMemo, useState } from "react";
import * as d3 from "d3";
import { feature } from "topojson-client";
import { useDimensions } from "../hooks/use-dimensions";
import { countryData, storyColors, formatTWh } from "../data/energy-story";
import world from "../data/world.json";

const countries = feature(world, world.objects.countries);

const countryNames = {
  "United States": "United States of America",
  "United Kingdom": "United Kingdom",
  "South Korea": "South Korea",
  Russia: "Russia",
};

const geography = {
  type: "FeatureCollection",
  features: countries.features.filter(
    (d) => d.properties.name !== "Antarctica",
  ),
};

const maxConsumption = d3.max(
  countryData.flatMap(({ values }) => values),
  (d) => d.total,
);

const pie = d3
  .pie()
  .sort(null)
  .value((d) => d.value);

export const EnergyMap = ({ width, height, year, annotations = [] }) => {
  const [hoveredCountry, setHoveredCountry] = useState(null);

  const compact = width < 600;

  const annotationSpace = compact ? 90 : 0;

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

  const radius = d3
    .scaleSqrt()
    .domain([0, maxConsumption])
    .range([0, Math.min(width * 0.045, (height - annotationSpace) * 0.11)]);

  const selectedCountries = countryData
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
      {/* Geography */}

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

      {/* Country pies */}

      <g>
        {selectedCountries.map((d) => {
          const r = radius(d.total);

          const segments = pie([
            { key: "fossil", value: d.fossil },
            { key: "nuclear", value: d.nuclear },
            { key: "renewable", value: d.renewable },
          ]);

          const arc = d3.arc().innerRadius(0).outerRadius(r);

          const isHovered =
            hoveredCountry?.country === d.country &&
            hoveredCountry?.year === year;

          return (
            <g
              key={d.country}
              transform={`translate(${d.position})`}
              onPointerEnter={(event) => {
                if (event.pointerType === "mouse") {
                  setHoveredCountry({
                    country: d.country,
                    year,
                  });
                }
              }}
              onPointerLeave={(event) => {
                if (event.pointerType === "mouse") {
                  setHoveredCountry(null);
                }
              }}
              onClick={() =>
                setHoveredCountry(
                  isHovered ? null : { country: d.country, year },
                )
              }
              onFocus={() =>
                setHoveredCountry({
                  country: d.country,
                  year,
                })
              }
              onBlur={() => setHoveredCountry(null)}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();

                  setHoveredCountry(
                    isHovered ? null : { country: d.country, year },
                  );
                }
              }}
              tabIndex={0}
              role="button"
              aria-label={`${d.country}, ${formatTWh(d.total)} TWh`}
              opacity={hoveredCountry?.year === year && !isHovered ? 0.4 : 1}
              style={{ cursor: "pointer" }}
            >
              {segments.map((segment) => (
                <path
                  key={segment.data.key}
                  d={arc(segment)}
                  fill={storyColors[segment.data.key]}
                  stroke="#F5F3EE"
                  strokeWidth={0.5}
                />
              ))}

              <title>
                {`${d.country}
${year}
Total: ${formatTWh(d.total)} TWh
Fossil fuels: ${d3.format(".1%")(d.fossil / d.total)}
Nuclear: ${d3.format(".1%")(d.nuclear / d.total)}
Renewables: ${d3.format(".1%")(d.renewable / d.total)}`}
              </title>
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

          const [cx, cy] = country.position;

          const textWidth = compact ? 190 : 200;

          const tx = compact
            ? 16
            : Math.max(
                12,
                Math.min(annotation.position.x * width, width - textWidth - 12),
              );

          const ty = compact
            ? height - annotationSpace + 20
            : Math.max(
                20,
                Math.min(annotation.position.y * height, height - 90),
              );

          const endX = tx + 4;
          const endY = ty - 16;

          const angle = Math.atan2(endY - cy, endX - cx);

          const r = radius(country.total);

          const startX = cx + Math.cos(angle) * (r + 3);

          const startY = cy + Math.sin(angle) * (r + 3);

          return (
            <g key={annotation.country}>
              <path
                d={`M ${startX} ${startY}
                    L ${startX} ${endY}
                    H ${endX}`}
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

      {/* Selected country on hover or touch */}

      {hoveredCountry?.year === year &&
        (() => {
          const selected = selectedCountries.find(
            (d) => d.country === hoveredCountry.country,
          );

          if (!selected) return null;

          return (
            <g pointerEvents="none">
              <text
                x={width / 2}
                y={16}
                textAnchor="middle"
                className="map-selected-country"
              >
                {selected.country} · {formatTWh(selected.total)} TWh
              </text>
            </g>
          );
        })()}
    </svg>
  );
};

export const ResponsiveEnergyMap = (props) => {
  const chartRef = useRef(null);

  const { width, height } = useDimensions(chartRef);

  return (
    <div
      ref={chartRef}
      style={{
        width: "100%",
        height: "100%",
      }}
    >
      <EnergyMap width={width} height={height} {...props} />
    </div>
  );
};
