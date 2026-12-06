import { useRef } from "react";
import * as d3 from "d3";
import { useDimensions } from "../hooks/use-dimensions";
import { worldData, storyColors, formatTWh } from "../data/energy-story";

const years = [1965, 2000, 2024];

const data = years
  .map((year) => worldData.find((d) => d.year === year))
  .filter(Boolean);

export const GlobalEnergyPies = ({ width, height }) => {
  if (width < 100 || height < 120) return null;

  const vertical = width < 600;
  const columnWidth = width / data.length;

  const maxRadius = vertical
    ? Math.min(width * 0.32, 110, (height - 300) / 6)
    : Math.min(columnWidth * 0.43, (height - 110) / 2);

  const radius = d3
    .scaleSqrt()
    .domain([0, d3.max(data, (d) => d.total)])
    .range([0, Math.max(0, maxRadius)]);

  const verticalPositions = [];
  let cursor = 12;

  data.forEach((d) => {
    const r = radius(d.total);

    verticalPositions.push({
      cy: cursor + r,
      baseline: cursor + 2 * r,
    });

    cursor += 2 * r + 100;
  });

  return (
    <svg
      width={width}
      height={height}
      role="img"
      aria-label="Global fossil energy consumption in 1965, 2000 and 2024"
    >
      {data.map((d, i) => {
        const r = radius(d.total);

        const cx = vertical ? width / 2 : columnWidth * (i + 0.5);

        const baseline = vertical
          ? verticalPositions[i].baseline
          : height - 100;

        const cy = baseline - r;

        const fossilShare = d.fossil / d.total;

        const arc = d3
          .arc()
          .innerRadius(0)
          .outerRadius(r)
          .startAngle(0)
          .endAngle(fossilShare * 2 * Math.PI);

        return (
          <g key={d.year}>
            <path
              d={arc()}
              transform={`translate(${cx}, ${cy})`}
              fill={storyColors.fossil}
            />

            <text
              x={cx}
              y={baseline + 26}
              textAnchor="middle"
              className="hero-pie-year"
              fontSize={15}
            >
              {d.year}
            </text>

            <text
              x={cx}
              y={baseline + 60}
              textAnchor="middle"
              className="hero-pie-share"
              fontSize={34}
            >
              {d3.format(".1%")(fossilShare)}
            </text>

            <text
              x={cx}
              y={baseline + 83}
              textAnchor="middle"
              className="hero-pie-value"
              fontSize={14}
            >
              {formatTWh(d.fossil)} TWh
            </text>
          </g>
        );
      })}
    </svg>
  );
};

export const ResponsiveGlobalEnergyPies = (props) => {
  const chartRef = useRef(null);
  const { width, height } = useDimensions(chartRef);

  return (
    <div ref={chartRef} style={{ width: "100%", height: "100%" }}>
      <GlobalEnergyPies width={width} height={height} {...props} />
    </div>
  );
};
