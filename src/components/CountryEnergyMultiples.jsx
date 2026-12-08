/**
 * Compares global and national energy consumption using stacked area charts.
 * Supports annual consumption, percentage shares and cumulative consumption.
 * All national charts share a common scale for direct comparison.
 */

import { useRef, useState } from "react";
import * as d3 from "d3";
import { useDimensions } from "../hooks/use-dimensions";
import { EnergyNavigation } from "./EnergyNavigation";
import { EnergyLegend } from "./EnergyLegend";
import {
  worldData,
  countryData,
  storyKeys,
  storyColors,
  formatAxis,
} from "../data/energy-story";

// Countries displayed in the small multiples.
const selectedCountries = [
  "United States",
  "China",
  "Germany",
  "India",
  "Japan",
  "Brazil",
];

// Available chart modes and their corresponding captions.
const modes = [
  { value: "annual", label: "Annual consumption" },
  { value: "share", label: "Share of energy" },
  { value: "cumulative", label: "Total since 1965" },
];

const captions = {
  annual: "Annual primary energy consumption (TWh)",
  share: "Share of primary energy consumption (%)",
  cumulative: "Total primary energy consumed since 1965 (TWh)",
};

const formatPercent = d3.format(".0%");
const formatMillions = d3.format(".2~f");

// Select the national datasets once, preserving their display order.
const selectedCountryData = selectedCountries
  .map((name) => countryData.find((d) => d.country === name))
  .filter(Boolean);

/**
 * Transforms the chronological energy data into the selected measure.
 * Annual consumption uses the original values, shares are normalised,
 * and cumulative consumption adds up all preceding annual values.
 */
const prepareData = (values, mode) => {
  if (mode === "annual") return values;

  const cumulative = {
    fossil: 0,
    nuclear: 0,
    renewable: 0,
  };

  return values.map((d) => {
    if (mode === "share") {
      return {
        ...d,
        fossil: d.fossil / d.total,
        nuclear: d.nuclear / d.total,
        renewable: d.renewable / d.total,
      };
    }

    if (mode === "cumulative") {
      storyKeys.forEach((key) => {
        cumulative[key] += d[key];
      });

      return {
        ...d,
        ...cumulative,
      };
    }

    return d;
  });
};

/**
 * Calculates the upper limit of the y-axis across one or more datasets.
 * Percentage charts always use a fixed domain from 0 to 1.
 */
const getMaxValue = (datasets, mode) => {
  if (mode === "share") return 1;

  const max = d3.max(datasets, (values) =>
    d3.max(values, (d) => d3.sum(storyKeys, (key) => d[key])),
  );

  return d3
    .scaleLinear()
    .domain([0, max || 1])
    .nice(3)
    .domain()[1];
};

// Format axis labels according to the selected measure.
const formatTick = (value, mode) => {
  if (mode === "share") {
    return formatPercent(value);
  }

  if (value >= 1000000) {
    return `${formatMillions(value / 1000000)}m`;
  }

  return formatAxis(value);
};

/**
 * Renders a single stacked area chart.
 * D3 calculates scales and area paths, while React renders the SVG.
 */
const EnergyArea = ({
  width,
  height,
  data,
  mode,
  maxValue,
  large = false,
  name,
}) => {
  if (width < 100 || height < 80 || !data.length) {
    return null;
  }

  // Reserve space for axis labels around the plotting area.
  const margin = {
    top: 10,
    right: 8,
    bottom: 28,
    left: large ? 48 : 44,
  };

  const boundsWidth = width - margin.left - margin.right;
  const boundsHeight = height - margin.top - margin.bottom;

  const xScale = d3.scaleLinear().domain([1965, 2024]).range([0, boundsWidth]);

  const yScale = d3
    .scaleLinear()
    .domain([0, maxValue])
    .range([boundsHeight, 0]);

  // Calculate the lower and upper boundaries of each energy category.
  const series = d3.stack().keys(storyKeys)(data);

  const area = d3
    .area()
    .x((d) => xScale(d.data.year))
    .y0((d) => yScale(d[0]))
    .y1((d) => yScale(d[1]));

  // Reduce the number of axis labels in smaller charts.
  const yTicks = mode === "share" ? [0, 0.5, 1] : yScale.ticks(large ? 4 : 2);

  const xTicks = large && width > 380 ? [1965, 1980, 2000, 2024] : [1965, 2024];

  return (
    <svg
      width={width}
      height={height}
      role="img"
      aria-label={`${name}: ${mode} energy consumption`}
    >
      <g transform={`translate(${margin.left}, ${margin.top})`}>
        {/* Horizontal gridlines and y-axis labels */}
        {yTicks.map((tick) => (
          <g key={tick}>
            <line
              x1={0}
              x2={boundsWidth}
              y1={yScale(tick)}
              y2={yScale(tick)}
              className="energy-gridline"
            />

            <text
              x={-7}
              y={yScale(tick)}
              textAnchor="end"
              dominantBaseline="middle"
              className="energy-axis"
            >
              {formatTick(tick, mode)}
            </text>
          </g>
        ))}

        {/* Stacked energy categories */}
        {series.map((layer) => (
          <path key={layer.key} d={area(layer)} fill={storyColors[layer.key]} />
        ))}

        {/* X-axis labels */}
        {xTicks.map((year, i) => (
          <text
            key={year}
            x={xScale(year)}
            y={boundsHeight + 18}
            textAnchor={
              i === 0 ? "start" : i === xTicks.length - 1 ? "end" : "middle"
            }
            className="energy-axis"
          >
            {year}
          </text>
        ))}
      </g>
    </svg>
  );
};

// Measure the container and pass its dimensions to the chart.
const ResponsiveEnergyArea = (props) => {
  const chartRef = useRef(null);
  const { width, height } = useDimensions(chartRef);

  return (
    <div ref={chartRef} style={{ width: "100%", height: "100%" }}>
      <EnergyArea width={width} height={height} {...props} />
    </div>
  );
};

/**
 * Combines the global chart and national small multiples.
 * A shared state controls the measure displayed in all charts.
 */
export const CountryEnergyMultiples = () => {
  const [mode, setMode] = useState("annual");

  // Prepare all datasets using the same selected measure.
  const world = prepareData(worldData, mode);

  const countries = selectedCountryData.map(({ country, values }) => ({
    country,
    values: prepareData(values, mode),
  }));

  // The world chart uses its own scale.
  // All national charts use a shared scale for comparison.
  const worldMax = getMaxValue([world], mode);

  const countryMax = getMaxValue(
    countries.map((d) => d.values),
    mode,
  );

  return (
    <div className="energy-comparison">
      <EnergyNavigation
        options={modes}
        value={mode}
        onChange={setMode}
        label="Select energy consumption measure"
      />

      <figure className="energy-comparison-figure">
        <div className="energy-comparison-layout">
          {/* Global energy consumption */}
          <div className="energy-world">
            <h3>World</h3>

            <div className="energy-world-chart">
              <ResponsiveEnergyArea
                data={world}
                mode={mode}
                maxValue={worldMax}
                large
                name="World"
              />
            </div>
          </div>

          {/* National small multiples */}
          <div className="energy-country-grid">
            {countries.map(({ country, values }) => (
              <div className="energy-country" key={country}>
                <h3>{country}</h3>

                <div className="energy-country-chart">
                  <ResponsiveEnergyArea
                    data={values}
                    mode={mode}
                    maxValue={countryMax}
                    name={country}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <figcaption className="figure-footer">
          <p className="source">
            {captions[mode]}
            {mode !== "share" &&
              ". Country charts share a common scale; World uses a separate scale."}
          </p>

          <EnergyLegend />
        </figcaption>
      </figure>
    </div>
  );
};
