import { useRef, useState } from "react";
import * as d3 from "d3";
import { useDimensions } from "../hooks/use-dimensions";
import {
  countryData,
  storyKeys,
  storyColors,
  formatAxis,
} from "../data/energy-story";

const selectedCountries = ["United States", "China", "Germany", "India"];

const modes = [
  { key: "annual", label: "Annual consumption" },
  { key: "share", label: "Share of energy" },
  { key: "cumulative", label: "Total since 1965" },
];

const prepareData = (values, mode) => {
  const sorted = [...values].sort((a, b) => a.year - b.year);

  let cumulative = {
    fossil: 0,
    nuclear: 0,
    renewable: 0,
  };

  return sorted.map((d) => {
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

export const CountryEnergyArea = ({ width, height, data, mode, maxValue }) => {
  if (width < 100 || height < 100 || !data.length) {
    return null;
  }

  const margin = {
    top: 12,
    right: 8,
    bottom: 28,
    left: 42,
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

  const yTicks = mode === "share" ? [0, 0.5, 1] : yScale.ticks(3);

  const formatTick = (value) => {
    if (mode === "share") {
      return d3.format(".0%")(value);
    }

    if (value >= 1000000) {
      return `${d3.format(".2~f")(value / 1000000)}m`;
    }

    return formatAxis(value);
  };

  return (
    <svg
      width={width}
      height={height}
      role="img"
      aria-label={`Energy consumption, ${mode}`}
    >
      <g transform={`translate(${margin.left}, ${margin.top})`}>
        {yTicks.map((tick) => (
          <g key={tick}>
            <line
              x1={0}
              x2={boundsWidth}
              y1={yScale(tick)}
              y2={yScale(tick)}
              className="multiples-gridline"
            />

            <text
              x={-8}
              y={yScale(tick)}
              textAnchor="end"
              dominantBaseline="middle"
              className="multiples-axis"
            >
              {formatTick(tick)}
            </text>
          </g>
        ))}

        {series.map((layer) => (
          <path key={layer.key} d={area(layer)} fill={storyColors[layer.key]} />
        ))}

        <text x={0} y={boundsHeight + 18} className="multiples-axis">
          1965
        </text>

        <text
          x={boundsWidth}
          y={boundsHeight + 18}
          textAnchor="end"
          className="multiples-axis"
        >
          2024
        </text>
      </g>
    </svg>
  );
};

export const ResponsiveCountryEnergyArea = (props) => {
  const chartRef = useRef(null);
  const { width, height } = useDimensions(chartRef);

  return (
    <div ref={chartRef} style={{ width: "100%", height: "100%" }}>
      <CountryEnergyArea width={width} height={height} {...props} />
    </div>
  );
};

export const CountryEnergyMultiples = () => {
  const [mode, setMode] = useState("annual");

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

  const maxValue =
    mode === "share"
      ? 1
      : d3
          .scaleLinear()
          .domain([
            0,
            d3.max(countries, (country) =>
              d3.max(country.values, (d) => d3.sum(storyKeys, (key) => d[key])),
            ) || 1,
          ])
          .nice(3)
          .domain()[1];

  const captions = {
    annual: "Annual primary energy consumption (TWh)",
    share: "Share of primary energy consumption (%)",
    cumulative: "Cumulative primary energy consumption since 1965 (TWh)",
  };

  return (
    <div className="country-multiples">
      <div className="multiples-intro">
        <p>
          But energy demand has not grown everywhere at the same pace. Compare
          how energy consumption has evolved across countries since 1965.
        </p>
      </div>

      <div className="multiples-tabs">
        {modes.map(({ key, label }) => (
          <button
            key={key}
            type="button"
            className={mode === key ? "active" : ""}
            aria-pressed={mode === key}
            onClick={() => setMode(key)}
          >
            {label}
          </button>
        ))}
      </div>

      <figure className="multiples-figure">
        <div className="multiples-grid">
          {countries.map(({ country, values }) => (
            <div className="multiple" key={country}>
              <h3>{country}</h3>

              <div className="multiple-chart">
                <ResponsiveCountryEnergyArea
                  data={values}
                  mode={mode}
                  maxValue={maxValue}
                />
              </div>
            </div>
          ))}
        </div>

        <figcaption className="source">{captions[mode]}</figcaption>
      </figure>
    </div>
  );
};
