/**
 * Compares global and national energy consumption using stacked area charts.
 * Supports annual consumption, percentage shares and cumulative consumption.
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

const selectedCountryData = selectedCountries.map((name) =>
  countryData.find((d) => d.country === name),
);

// Chart modes and captions.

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

/**
 * Converts annual energy values into shares or cumulative consumption.
 */
const prepareData = (values, mode) => {
  if (mode === "annual") return values;

  if (mode === "share") {
    return values.map((d) => ({
      ...d,
      fossil: d.fossil / d.total,
      nuclear: d.nuclear / d.total,
      renewable: d.renewable / d.total,
    }));
  }

  let fossil = 0;
  let nuclear = 0;
  let renewable = 0;

  return values.map((d) => {
    fossil += d.fossil;
    nuclear += d.nuclear;
    renewable += d.renewable;

    return {
      ...d,
      fossil,
      nuclear,
      renewable,
    };
  });
};

/**
 * Calculates a common y-axis limit for the supplied datasets.
 */
const getMaxValue = (datasets, mode) => {
  if (mode === "share") return 1;

  const max = d3.max(
    datasets.flat(),
    (d) => d.fossil + d.nuclear + d.renewable,
  );

  return d3.scaleLinear().domain([0, max]).nice(3).domain()[1];
};

// Format axis labels according to the selected measure.

const formatTick = (value, mode) => {
  if (mode === "share") return formatPercent(value);

  if (value >= 1000000) {
    return `${formatMillions(value / 1000000)}m`;
  }

  return formatAxis(value);
};

/**
 * Renders a single stacked area chart.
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

  // Calculate stacked areas.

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
        {/* Y-axis and gridlines */}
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

        {/* Stacked areas */}
        {series.map((layer) => (
          <path key={layer.key} d={area(layer)} fill={storyColors[layer.key]} />
        ))}

        {/* X-axis */}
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

// Responsive chart wrapper.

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
 * Combines the world chart and national small multiples.
 * A shared state controls the measure displayed in all charts.
 */
export const CountryEnergyMultiples = () => {
  const [mode, setMode] = useState("annual");

  const world = prepareData(worldData, mode);

  const countries = selectedCountryData.map(({ country, values }) => ({
    country,
    values: prepareData(values, mode),
  }));

  // National charts share a scale; the world chart uses its own.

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
