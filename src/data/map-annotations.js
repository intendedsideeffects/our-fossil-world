export const getMapAnnotations = (year) => {
  const annotations = {
    1965: [
      {
        country: "United States",
        lines: [
          "The US alone accounted for a third",
          "of the world's energy consumption.",
        ],
        position: { x: 0.02, y: 0.48 },
      },
    ],

    1980: [
      {
        country: "France",
        lines: [
          "France began shifting away from",
          "fossil fuels towards nuclear power.",
        ],
        position: { x: 0.33, y: 0.4 },
      },
    ],

    2000: [
      {
        country: "China",
        lines: [
          "At the turn of the century, China",
          "still consumed far less energy",
          "than the US.",
        ],
        position: { x: 0.85, y: 0.02 },
      },
    ],

    2010: [
      {
        country: "China",
        lines: [
          "Just ten years later, China had",
          "overtaken the US as the world's",
          "largest energy consumer.",
        ],
        position: { x: 0.85, y: 0.02 },
      },
    ],

    2024: [
      {
        country: "Brazil",
        lines: [
          "Almost half of Brazil's energy",
          "comes from renewable sources.",
        ],
        position: { x: 0.12, y: 0.72 },
      },
      {
        country: "Germany",
        lines: [
          "Despite the growth of renewables,",
          "three quarters of Germany's energy",
          "still comes from fossil fuels.",
        ],
        position: { x: 0.33, y: 0.4 },
      },
    ],
  };

  return annotations[year] ?? [];
};
