import { useRef } from "react";
import * as d3 from "d3";
import { useDimensions } from "../hooks/use-dimensions";
import {
  worldData,
  storyKeys,
  storyColors,
  formatTWh,
} from "../data/energy-story";

const referenceTotal = d3.max(worldData, (d) => d.total);

const pie = d3
  .pie()
  .sort(null)
  .value((d) => d.value);

export const EnergyPieComparison = ({
  width,
  height,
  data,
  monochrome = false,
  label,
}) => {
  if (width < 100 || height < 120 || !data.length) {
    return null;
  }

  const vertical = width < 600;
  const columnWidth = width / data.length;
  const labelHeight = monochrome ? 100 : 122;
  const annotationHeight = monochrome ? 76 : 0;

  const relativeRadii = data.map((d) => Math.sqrt(d.total / referenceTotal));

  const maxRadius = vertical
    ? Math.min(
        width * 0.32,
        110,
        (height - data.length * labelHeight - annotationHeight - 24) /
          (2 * d3.sum(relativeRadii)),
      )
    : Math.min(
        columnWidth * 0.43,
        (height - labelHeight - annotationHeight - 12) / 2,
      );

  const radius = d3
    .scaleSqrt()
    .domain([0, referenceTotal])
    .range([0, Math.max(0, maxRadius)]);

  let cursor = 12;

  const positions = data.map((d, i) => {
    const r = radius(d.total);

    if (vertical && monochrome && i === data.length - 1) {
      cursor += annotationHeight;
    }

    const baseline = vertical ? cursor + 2 * r : height - labelHeight;

    const position = {
      x: vertical ? width / 2 : columnWidth * (i + 0.5),
      y: baseline - r,
      baseline,
      r,
    };

    cursor += 2 * r + labelHeight;

    return position;
  });

  const first = data[0];
  const last = data[data.length - 1];
  const lastPosition = positions[positions.length - 1];

  const fossilGrowth = last.fossil / first.fossil;

  const annotationX = vertical
    ? width / 2
    : Math.min(width - 12, lastPosition.x + lastPosition.r);

  const annotationY = lastPosition.y - lastPosition.r - 44;

  return (
    <svg width={width} height={height} role="img" aria-label={label}>
      {monochrome && (
        <g
          transform={`translate(${annotationX}, ${annotationY})`}
          textAnchor={vertical ? "middle" : "end"}
        >
          <text className="pie-growth">{d3.format(".1f")(fossilGrowth)}×</text>

          <text y={20} className="pie-growth-description">
            as much fossil energy as in {first.year}
          </text>
        </g>
      )}

      {data.map((d, i) => {
        const { x, y, baseline, r } = positions[i];

        const fossilShare = d.fossil / d.total;

        const arc = d3.arc().innerRadius(0).outerRadius(r);

        const segments = pie(
          storyKeys.map((key) => ({
            key,
            value: d[key],
          })),
        );

        return (
          <g key={i}>
            <g transform={`translate(${x}, ${y})`}>
              {segments
                .filter((segment) =>
                  monochrome
                    ? segment.data.key === "fossil"
                    : storyKeys.includes(segment.data.key),
                )
                .map((segment) => (
                  <path
                    key={segment.data.key}
                    d={arc(segment)}
                    fill={storyColors[segment.data.key]}
                  />
                ))}
            </g>

            <g transform={`translate(${x}, ${baseline})`} textAnchor="middle">
              <text y={24} className="pie-year">
                {d.label ?? d.year}
              </text>

              {monochrome ? (
                <>
                  <text y={58} className="opening-pie-amount">
                    {formatTWh(d.fossil)}
                  </text>

                  <text y={80} className="opening-pie-detail">
                    TWh · {d3.format(".1%")(fossilShare)}
                  </text>
                </>
              ) : (
                <>
                  <text y={42} className="pie-description">
                    {d.description ?? ""}
                  </text>

                  <text y={76} className="pie-share">
                    {d3.format(".1%")(fossilShare)}
                  </text>

                  <text y={102} className="pie-value">
                    <tspan className="pie-amount">{formatTWh(d.fossil)}</tspan>
                    <tspan className="pie-unit"> TWh</tspan>
                  </text>
                </>
              )}
            </g>
          </g>
        );
      })}
    </svg>
  );
};

export const ResponsiveEnergyPieComparison = (props) => {
  const chartRef = useRef(null);
  const { width, height } = useDimensions(chartRef);

  return (
    <div ref={chartRef} style={{ width: "100%", height: "100%" }}>
      <EnergyPieComparison width={width} height={height} {...props} />
    </div>
  );
};
