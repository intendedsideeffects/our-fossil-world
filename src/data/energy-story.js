/**
 * Prepares energy data and defines shared chart colours,
 * labels and number formats.
 */

import * as d3 from "d3";
import { data } from "./energy";

// Energy categories used across all charts.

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

// Combine energy sources and sort by year.

const storyData = data
  .map((row) => {
    const fossil = row.coal + row.oil + row.gas;
    const nuclear = row.nuclear;

    const renewable =
      row.hydro + row.solar + row.wind + row.biofuel + row.other_renewable;

    return {
      country: row.country,
      year: row.year,
      fossil,
      nuclear,
      renewable,
      total: fossil + nuclear + renewable,
    };
  })
  .sort((a, b) => a.year - b.year);

// Separate global data from individual countries.

export const worldData = storyData.filter((d) => d.country === "World");

const groupedCountries = d3.group(
  storyData.filter((d) => d.country !== "World"),
  (d) => d.country,
);

export const countryData = Array.from(
  groupedCountries,
  ([country, values]) => ({ country, values }),
);

// Number formatting for labels and axes.

export const formatTWh = d3.format(",.0f");

export const formatAxis = (value) =>
  value >= 1000 ? `${d3.format(".3~g")(value / 1000)}k` : formatTWh(value);
