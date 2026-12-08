/**
 * Prepares the raw energy dataset for the visualisations.
 * Groups energy sources into three categories, separates global
 * and national data, and provides shared formatting functions.
 */

import * as d3 from "d3";
import { data } from "./energy";

// Shared categories, colours and labels for all visualisations.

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

const fossilKeys = ["coal", "oil", "gas"];

const renewableKeys = ["hydro", "solar", "wind", "biofuel", "other_renewable"];

// Aggregate individual energy sources into three categories.
// Total consumption is calculated from these categories
// to keep absolute values and percentage shares consistent.

const prepareRow = (row) => {
  const fossil = d3.sum(fossilKeys, (key) => row[key]);
  const nuclear = Number(row.nuclear ?? 0);
  const renewable = d3.sum(renewableKeys, (key) => row[key]);

  return {
    country: row.country ?? row.entity,
    year: Number(row.year),
    fossil,
    nuclear,
    renewable,
    total: fossil + nuclear + renewable,
  };
};

// Remove invalid records and sort chronologically.

const storyData = data
  .map(prepareRow)
  .filter(
    (d) =>
      d.country &&
      Number.isFinite(d.year) &&
      Number.isFinite(d.total) &&
      d.total > 0,
  )
  .sort((a, b) => a.year - b.year);

// Global time series.

export const worldData = storyData.filter((d) => d.country === "World");

// Group national time series by country.
// Each group includes its most recent record.
// Countries are sorted by their latest energy consumption.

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

// Shared number formatters for chart labels and axes.

export const formatTWh = d3.format(",.0f");

const formatThousands = d3.format(".3~g");

export const formatAxis = (value) =>
  value >= 1000 ? `${formatThousands(value / 1000)}k` : formatTWh(value);
