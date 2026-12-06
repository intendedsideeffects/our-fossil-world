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

const selectedCountries = [
  "United States",
  "China",
  "Germany",
  "India",
  "Japan",
  "Brazil",
];

const modes = [
  { value: "annual", label: "Annual consumption" },
  { value: "share", label: "Share of energy" },
  { value: "cumulative", label: "Total since 1965" },
];

const prepareData = (values, mode) => {
  const sorted = [...values].sort((a, b) => a.year - b.year);

  const cumulative = {
    fossil: 0,
    nuclear: 0,
    renewable: 0,
  };

  return sorted.map((d) => {
    if (mode === "share") {
      const total = d3.sum(storyKeys, (key) => d[key]);

      return {
        ...d,
        fossil: d.fossil / total,
        nuclear: d.nuclear / total,
        renewable: d.renewable / total,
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

const formatTick = (value, mode) => {
  if (mode === "share") {
    return d3.format(".0%")(value);
  }

  if (value >= 1000000) {
    return `${d3.format(".2~f")(value / 1000000)}m`;
  }

  return formatAxis(value);
};

export const EnergyArea = ({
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

  const series = d3.stack().keys(storyKeys)(data);

  const area = d3
    .area()
    .x((d) => xScale(d.data.year))
    .y0((d) => yScale(d[0]))
    .y1((d) => yScale(d[1]));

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

        {series.map((layer) => (
          <path key={layer.key} d={area(layer)} fill={storyColors[layer.key]} />
        ))}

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

export const ResponsiveEnergyArea = (props) => {
  const chartRef = useRef(null);
  const { width, height } = useDimensions(chartRef);

  return (
    <div ref={chartRef} style={{ width: "100%", height: "100%" }}>
      <EnergyArea width={width} height={height} {...props} />
    </div>
  );
};

export const CountryEnergyMultiples = () => {
  const [mode, setMode] = useState("annual");

  const world = prepareData(worldData, mode);

  const countries = selectedCountries
    .map((name) => {
      const country = countryData.find((d) => d.country === name);

      if (!country) return null;

      return {
        country: name,
        values: prepareData(country.values, mode),
      };
    })
    .filter(Boolean);

  const worldMax = getMaxValue([world], mode);

  const countryMax = getMaxValue(
    countries.map((d) => d.values),
    mode,
  );

  const captions = {
    annual: "Annual primary energy consumption (TWh)",
    share: "Share of primary energy consumption (%)",
    cumulative: "Total primary energy consumed since 1965 (TWh)",
  };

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
