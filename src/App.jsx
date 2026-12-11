/**
 * Defines the editorial structure of the data story.
 * Combines narrative text, responsive visualisations,
 * methodological notes and source references.
 */

import { ResponsiveGlobalEnergyPies } from "./components/GlobalEnergyPies";
import { CountryEnergyExplorer } from "./components/CountryEnergyExplorer";
import { CountryEnergyStreamgraphs } from "./components/CountryEnergyStreamgraphs";
import { ResponsiveEnergyScenario } from "./components/EnergyScenario";
import { EnergyLegend } from "./components/EnergyLegend";

import "./App.css";

function App() {
  return (
    <main className="article">
      {/* 01: OPENING */}

      <header className="opening">
        <div className="opening-copy">
          <div className="eyebrow">Six decades of global energy</div>

          <h1>Our fossil world</h1>

          <p className="opening-lead">
            Fossil fuels make up a smaller share of the world's energy mix than
            they did sixty years ago. Yet global fossil energy consumption has{" "}
            <strong>never been higher.</strong>
          </p>

          <p className="opening-lead opening-question">How can both be true?</p>
        </div>

        <figure className="pie-figure opening-figure">
          <div className="pie-chart">
            <ResponsiveGlobalEnergyPies />
          </div>

          <figcaption className="source">
            Circle area represents total energy consumption. The black area
            represents fossil fuels.
          </figcaption>
        </figure>
      </header>

      {/* 02: GEOGRAPHY OF ENERGY */}

      <section className="chapter map-chapter">
        <h2>Energy consumption 1965–2024</h2>

        <p className="chapter-intro">
          Compare the world in 1965 with that of 2024. The most striking
          difference is not the emergence of renewables or nuclear power, but{" "}
          <strong>the sheer scale of energy consumption</strong>. Even in many
          countries with a more diverse energy mix, fossil fuel consumption has
          continued to grow.
        </p>

        <CountryEnergyExplorer />
      </section>

      {/* 03: GLOBAL AND NATIONAL ENERGY CONSUMPTION */}

      <section className="chapter area-chapter">
        <div className="streamgraph-intro">
          <h2>The demand for more</h2>

          <p>
            The growth of nuclear power and renewables has not led to a decline
            in global fossil fuel consumption. Instead,{" "}
            <strong>the entire energy system has grown.</strong> Today, the
            world consumes more energy from fossil fuels alone than it did from
            all energy sources combined in 1965.
          </p>
        </div>

        <CountryEnergyStreamgraphs />
      </section>

      {/* 04: ENERGY DEMAND SCENARIO */}

      <section className="chapter scenario-chapter">
        <h2>What if demand had never grown?</h2>

        <p className="chapter-intro">
          Imagine a world with the <strong>energy demand of 1965</strong> and
          the renewable and nuclear energy supply of 2024. How much fossil
          energy would we still need?
        </p>

        <figure className="pie-figure scenario-figure">
          <div className="pie-chart">
            <ResponsiveEnergyScenario />
          </div>

          <figcaption className="scenario-caption">
            <EnergyLegend />

            <p className="source source-note">
              Both circles represent the same total energy consumption. The
              hypothetical scenario combines 1965 energy demand with renewable
              and nuclear energy consumption in 2024. The remaining demand is
              assigned to fossil fuels. This is a mathematical comparison, not a
              model of a feasible energy system.
            </p>
          </figcaption>
        </figure>
      </section>

      {/* 05: CONCLUSION */}

      <section className="chapter conclusion">
        <p>
          Adding <span className="renewable-text">renewable energy</span> is not
          the same as replacing fossil fuels.
        </p>
      </section>

      <footer>
        Data:{" "}
        <a
          href="https://github.com/owid/energy-data"
          target="_blank"
          rel="noreferrer"
        >
          Our World in Data, Energy dataset
        </a>
        {" (CC BY 4.0) · 1965–2024"}
        <br />
        Created as part of the{" "}
        <a
          href="https://www.react-graph-gallery.com/react-d3-dataviz-course"
          target="_blank"
          rel="noreferrer"
        >
          D3 ❤️ React course
        </a>
        .
      </footer>
    </main>
  );
}

export default App;
