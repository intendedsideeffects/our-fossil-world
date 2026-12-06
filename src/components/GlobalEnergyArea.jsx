import { useRef, useState } from "react";
import * as d3 from "d3";
import { useDimensions } from "../hooks/use-dimensions";
import { worldData, storyColors, formatTWh } from "../data/energy-story";

const keys = ["fossil", "nuclear", "renewable", "unallocated"];

const labels = {
  fossil: "Fossil fuels",
  nuclear: "Nuclear",
  renewable: "Renewables",
};

const stackedData = d3.stack().keys(keys)(worldData);

export const GlobalEnergyArea = ({ width, height }) => {
  const [hoveredYear, setHoveredYear] = useState(null);

  if (width < 100 || height < 150) return null;

  const compact = width < 600;

  const margin = {
    top: 24,
    right: compact ? 12 : 24,
    bottom: 40,
    left: compact ? 42 : 65,
  };

  const boundsWidth = width - margin.left - margin.right;
  const boundsHeight = height - margin.top - margin.bottom;

  const xScale = d3
    .scaleLinear()
    .domain(d3.extent(worldData, (d) => d.year))
    .range([0, boundsWidth]);

  const yScale = d3
    .scaleLinear()
    .domain([0, d3.max(stackedData, (layer) => d3.max(layer, (d) => d[1]))])
    .nice()
    .range([boundsHeight, 0]);

  const areaGenerator = d3
    .area()
    .x((d) => xScale(d.data.year))
    .y0((d) => yScale(d[0]))
    .y1((d) => yScale(d[1]));

  const xTicks = compact
    ? [1965, 1990, 2024]
    : [1965, 1980, 1990, 2000, 2010, 2024];

  const yTicks = yScale.ticks(compact ? 4 : 5);

  const selected = worldData.find((d) => d.year === hoveredYear);

  const handlePointer = (event) => {
    const [pointerX] = d3.pointer(event.nativeEvent, event.currentTarget);

    const year = xScale.invert(pointerX);

    const index = d3.bisector((d) => d.year).center(worldData, year);

    setHoveredYear(worldData[index].year);
  };

  const tooltipWidth = compact ? 165 : 200;

  const tooltipX = selected
    ? Math.max(
        0,
        Math.min(xScale(selected.year) + 12, boundsWidth - tooltipWidth),
      )
    : 0;

  return (
    <svg
      width={width}
      height={height}
      role="img"
      aria-label="Global primary energy consumption by energy source from 1965 to 2024"
    >
      <g transform={`translate(${margin.left}, ${margin.top})`}>
        {/* Y-axis and horizontal grid */}

        {yTicks.map((tick) => (
          <g key={tick}>
            <line
              x1={0}
              x2={boundsWidth}
              y1={yScale(tick)}
              y2={yScale(tick)}
              stroke="#C9CBC4"
              strokeWidth={0.6}
            />

            <text
              x={-10}
              y={yScale(tick)}
              textAnchor="end"
              dominantBaseline="middle"
              className="global-area-axis"
            >
              {tick === 0 ? "0" : `${tick / 1000}k`}
            </text>
          </g>
        ))}

        <text x={0} y={-10} className="global-area-axis">
          TWh
        </text>

        {/* Stacked areas */}

        {stackedData.map((layer) => (
          <path
            key={layer.key}
            d={areaGenerator(layer)}
            fill={storyColors[layer.key]}
          />
        ))}

        {/* X-axis */}

        {xTicks.map((tick, i) => (
          <text
            key={tick}
            x={xScale(tick)}
            y={boundsHeight + 24}
            textAnchor={
              i === 0 ? "start" : i === xTicks.length - 1 ? "end" : "middle"
            }
            className="global-area-axis"
          >
            {tick}
          </text>
        ))}

        {/* Selected year */}

        {selected && (
          <g pointerEvents="none">
            <line
              x1={xScale(selected.year)}
              x2={xScale(selected.year)}
              y1={0}
              y2={boundsHeight}
              stroke="#777972"
              strokeWidth={1}
              strokeDasharray="4 4"
            />

            {stackedData.map((layer) => {
              const point = layer.find((d) => d.data.year === selected.year);

              if (!point) return null;

              return (
                <circle
                  key={layer.key}
                  cx={xScale(selected.year)}
                  cy={yScale(point[1])}
                  r={3}
                  fill={storyColors[layer.key]}
                  stroke="#F5F3EE"
                  strokeWidth={1}
                />
              );
            })}

            {/* Tooltip */}

            <g transform={`translate(${tooltipX}, 8)`}>
              <rect
                width={tooltipWidth}
                height={140}
                fill="#F5F3EE"
                stroke="#C9CBC4"
                strokeWidth={0.7}
              />

              <text x={12} y={24} className="global-area-tooltip-year">
                {selected.year}
              </text>

              {keys.map((key, i) => (
                <g key={key} transform={`translate(12, ${46 + i * 19})`}>
                  <text
                    className="global-area-tooltip-label"
                    fill={
                      key === "nuclear" || key === "unallocated"
                        ? "#777972"
                        : storyColors[key]
                    }
                  >
                    {labels[key]}
                  </text>

                  <text
                    x={tooltipWidth - 24}
                    textAnchor="end"
                    className="global-area-tooltip-value"
                  >
                    {formatTWh(selected[key])}
                  </text>
                </g>
              ))}

              <text x={12} y={128} className="global-area-tooltip-value">
                Total: {formatTWh(selected.total)} TWh
              </text>
            </g>
          </g>
        )}

        {/* Interaction layer */}

        <rect
          x={0}
          y={0}
          width={boundsWidth}
          height={boundsHeight}
          fill="transparent"
          onPointerMove={(event) => {
            if (event.pointerType === "mouse") {
              handlePointer(event);
            }
          }}
          onPointerDown={handlePointer}
          onPointerLeave={(event) => {
            if (event.pointerType === "mouse") {
              setHoveredYear(null);
            }
          }}
          style={{
            cursor: "crosshair",
            touchAction: "pan-y",
          }}
        />
      </g>
    </svg>
  );
};

export const ResponsiveGlobalEnergyArea = (props) => {
  const chartRef = useRef(null);
  const { width, height } = useDimensions(chartRef);

  return (
    <div ref={chartRef} style={{ width: "100%", height: "100%" }}>
      <GlobalEnergyArea width={width} height={height} {...props} />
    </div>
  );
};
