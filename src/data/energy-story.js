import * as d3 from "d3";
import { data } from "./energy";

export const storyKeys = ["fossil", "nuclear", "renewable"];

export const storyColors = {
  fossil: "#242625",
  nuclear: "#B5B7AF",
  renewable: "#397F79",
};

export const storyLabels = {
  fossil: "Fossil fuels",
  nuclear: "Nuclear",
  renewable: "Renewables",
};

const renewableKeys = ["hydro", "solar", "wind", "biofuel", "other_renewable"];

const prepareRow = (d) => {
  const fossil = d3.sum([d.coal, d.oil, d.gas]);

  const nuclear = Number(d.nuclear ?? 0);

  const renewable = d3.sum(renewableKeys, (key) => d[key]);

  const total = Number(d.primary_energy);

  return {
    country: d.country ?? d.entity,
    year: Number(d.year),
    fossil,
    nuclear,
    renewable,
    total,
    unallocated: Math.max(0, total - fossil - nuclear - renewable),
  };
};

export const storyData = data
  .map(prepareRow)
  .filter(
    (d) =>
      d.country &&
      Number.isFinite(d.year) &&
      Number.isFinite(d.total) &&
      d.total > 0,
  )
  .sort((a, b) => a.year - b.year);

export const worldData = storyData.filter((d) => d.country === "World");

export const countryData = Array.from(
  d3.group(
    storyData.filter((d) => d.country !== "World"),
    (d) => d.country,
  ),
  ([country, values]) => ({
    country,
    values,
    latest: values[values.length - 1],
  }),
).sort((a, b) => b.latest.total - a.latest.total);

export const formatTWh = d3.format(",.0f");

export const formatAxis = (value) =>
  value >= 1000 ? `${d3.format(".3~g")(value / 1000)}k` : formatTWh(value);
