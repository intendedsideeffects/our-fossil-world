/**
 * Responsive streamgraphs with animated energy consumption bars
 * and synchronized country comparisons.
 */

import { useRef, useState } from "react";
import { useSpring, animated } from "@react-spring/web";
import * as d3 from "d3";
import { useDimensions } from "../hooks/use-dimensions";
import { EnergyLegend } from "./EnergyLegend";

import {
  worldData,
  countryData,
  storyKeys,
  storyColors,
  storyLabels,
  formatTWh,
} from "../data/energy-story";

const selectedCountries = [
  "United States",
  "China",
  "Germany",
  "India",
  "Japan",
  "Brazil",
];

const countries = selectedCountries.map((name) =>
  countryData.find((d) => d.country === name),
);

const worldMax = d3.max(worldData, (d) => d.total);

const barMax = d3.max(worldData.flatMap((d) => storyKeys.map((key) => d[key])));

// Animated bar

const BarItem = ({ x, y, width, color }) => {
  const springProps = useSpring({
    to: { width },
    config: { friction: 10, bounce: 0 },
  });

  return (
    <animated.rect
      x={x}
      y={y + 3}
      width={springProps.width}
      height={6}
      fill={color}
    />
  );
};

// World labels and bars

const EnergyLabels = ({
  series,
  selectedData,
  yScale,
  boundsWidth,
  boundsHeight,
  compact,
}) => {
  const xStart = compact ? 0 : boundsWidth + 30;

  const xScale = d3
    .scaleLinear()
    .domain([0, barMax])
    .range([0, compact ? boundsWidth : 190]);

  const labels = series
    .map((layer) => {
      const lastItem = layer[layer.length - 1];

      return {
        key: layer.key,
        position: yScale((lastItem[0] + lastItem[1]) / 2),
        value: selectedData[layer.key],
        color: storyColors[layer.key],
      };
    })
    .sort((a, b) => a.position - b.position);

  const minGap = 40;

  labels.forEach((label, i) => {
    label.y = Math.max(label.position, i === 0 ? 10 : labels[i - 1].y + minGap);
  });

  const overflow = labels[labels.length - 1].y - boundsHeight + 10;

  if (overflow > 0) {
    labels.forEach((label) => {
      label.y -= overflow;
    });
  }

  return (
    <g>
      {labels.map((label, i) => {
        const y = compact ? boundsHeight + 65 + i * 36 : label.y;

        return (
          <g key={label.key}>
            {!compact && (
              <path
                d={`M ${boundsWidth + 2} ${label.position}
                    L ${boundsWidth + 15} ${label.position}
                    L ${xStart - 3} ${y}`}
                className="streamgraph-label-line"
              />
            )}

            <BarItem
              x={xStart}
              y={y}
              width={xScale(label.value)}
              color={label.color}
            />

            <text x={xStart} y={y - 4} className="streamgraph-bar-text">
              {storyLabels[label.key]}
            </text>

            <text
              x={xStart + (compact ? boundsWidth : 190)}
              y={y - 4}
              textAnchor="end"
              className="streamgraph-bar-text streamgraph-bar-value"
            >
              {formatTWh(label.value)}
            </text>
          </g>
        );
      })}

      <text
        x={xStart}
        y={compact ? boundsHeight + 165 : boundsHeight + 18}
        className="energy-axis"
      >
        Energy consumption (TWh)
      </text>
    </g>
  );
};

// Streamgraph

const EnergyStreamgraph = ({
  width,
  height,
  data,
  maxValue,
  name,
  large = false,
  sharedYear,
  onYearChange,
  showAxis = true,
}) => {
  const [worldYear, setWorldYear] = useState(2024);

  const selectedYear = large ? worldYear : sharedYear;

  if (width < 100 || height < 80) return null;

  const compact = large && width < 900;

  const margin = {
    top: large ? 28 : 8,
    right: large && !compact ? 230 : 12,
    bottom: compact ? 190 : 28,
    left: large && !compact ? 230 : 12,
  };

  const boundsWidth = width - margin.left - margin.right;
  const boundsHeight = height - margin.top - margin.bottom;

  if (boundsWidth <= 0 || boundsHeight <= 0) return null;

  const xScale = d3.scaleLinear().domain([1965, 2024]).range([0, boundsWidth]);

  const yScale = d3
    .scaleLinear()
    .domain([-maxValue / 2, maxValue / 2])
    .range([boundsHeight, 0]);

  const series = d3.stack().keys(storyKeys).offset(d3.stackOffsetSilhouette)(
    data,
  );

  const area = d3
    .area()
    .x((d) => xScale(d.data.year))
    .y0((d) => yScale(d[0]))
    .y1((d) => yScale(d[1]))
    .curve(d3.curveMonotoneX);

  const selectedData = data.find((d) => d.year === selectedYear);

  const xTicks =
    large && boundsWidth > 380 ? [1965, 1980, 2000, 2024] : [1965, 2024];

  const handlePointerMove = (event) => {
    const [mouseX] = d3.pointer(event.nativeEvent, event.currentTarget);

    const year = Math.max(
      1965,
      Math.min(2024, Math.round(xScale.invert(mouseX))),
    );

    if (large) {
      setWorldYear(year);
    } else {
      onYearChange(year);
    }
  };

  const handlePointerLeave = (event) => {
    if (event.pointerType !== "mouse") return;

    if (large) {
      setWorldYear(2024);
    } else {
      onYearChange(null);
    }
  };

  return (
    <svg
      width={width}
      height={height}
      role="img"
      aria-label={`${name}: annual energy consumption`}
    >
      <g transform={`translate(${margin.left}, ${margin.top})`}>
        {large &&
          xTicks.map((year) => (
            <line
              key={year}
              x1={xScale(year)}
              x2={xScale(year)}
              y1={0}
              y2={boundsHeight}
              className="energy-gridline"
            />
          ))}

        {series.map((layer) => (
          <path key={layer.key} d={area(layer)} fill={storyColors[layer.key]} />
        ))}

        {showAxis &&
          xTicks.map((year) => (
            <text
              key={year}
              x={xScale(year)}
              y={boundsHeight + 18}
              textAnchor={
                year === 1965 ? "start" : year === 2024 ? "end" : "middle"
              }
              className="energy-axis"
            >
              {year}
            </text>
          ))}

        {large && (
          <EnergyLabels
            series={series}
            selectedData={selectedData}
            yScale={yScale}
            boundsWidth={boundsWidth}
            boundsHeight={boundsHeight}
            compact={compact}
          />
        )}

        {selectedYear != null && (
          <>
            <line
              x1={xScale(selectedYear)}
              x2={xScale(selectedYear)}
              y1={0}
              y2={boundsHeight}
              className={
                large ? "streamgraph-cursor" : "streamgraph-country-cursor"
              }
            />

            {large && (
              <text
                x={xScale(selectedYear)}
                y={-10}
                textAnchor={
                  selectedYear < 1970
                    ? "start"
                    : selectedYear > 2019
                      ? "end"
                      : "middle"
                }
                className="streamgraph-cursor-label"
              >
                {selectedYear}
              </text>
            )}
          </>
        )}

        <rect
          width={boundsWidth}
          height={boundsHeight}
          fill="transparent"
          className="streamgraph-interaction"
          onPointerMove={handlePointerMove}
          onPointerDown={handlePointerMove}
          onPointerLeave={handlePointerLeave}
        />
      </g>
    </svg>
  );
};

// Responsive wrapper

const ResponsiveEnergyStreamgraph = (props) => {
  const chartRef = useRef(null);
  const { width, height } = useDimensions(chartRef);

  return (
    <div ref={chartRef} style={{ width: "100%", height: "100%" }}>
      <EnergyStreamgraph width={width} height={height} {...props} />
    </div>
  );
};

// World and country comparison

export const CountryEnergyStreamgraphs = () => {
  const [sharedYear, setSharedYear] = useState(null);

  return (
    <figure className="energy-streamgraphs">
      <div className="streamgraph-world">
        <h3>World</h3>

        <div className="streamgraph-world-chart">
          <ResponsiveEnergyStreamgraph
            data={worldData}
            maxValue={worldMax}
            name="World"
            large
          />
        </div>
      </div>

      <div className="streamgraph-intro">
        <h2>Patterns of consumption</h2>

        <p>
          While global energy demand has grown, individual countries show very
          different patterns of consumption.
        </p>
      </div>

      <div className="streamgraph-country-section">
        <div className="streamgraph-shared-year">
          <span>{sharedYear ?? ""}</span>
        </div>

        <div className="streamgraph-country-grid">
          {countries.map(({ country, values }, i) => {
            const selectedData = values.find((d) => d.year === sharedYear);

            return (
              <div className="streamgraph-country" key={country}>
                <div className="streamgraph-country-heading">
                  <h3>{country}</h3>

                  <span className="streamgraph-country-value">
                    {selectedData ? `${formatTWh(selectedData.total)} TWh` : ""}
                  </span>
                </div>

                <div className="streamgraph-country-chart">
                  <ResponsiveEnergyStreamgraph
                    data={values}
                    maxValue={d3.max(values, (d) => d.total)}
                    name={country}
                    sharedYear={sharedYear}
                    onYearChange={setSharedYear}
                    showAxis={i >= 3}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <EnergyLegend />

      <figcaption className="source">
        Each country has its own scale. Hover to compare annual consumption in
        TWh.
      </figcaption>
    </figure>
  );
};
