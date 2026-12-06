import { ResponsiveGlobalEnergyPies } from "./components/GlobalEnergyPies";
import { CountryEnergyExplorer } from "./components/CountryEnergyExplorer";
import { CountryEnergyMultiples } from "./components/CountryEnergyMultiples";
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
            The good news: the share of fossil fuels has fallen.
            <br />
            The bad news: we consume{" "}
            <strong>more than three times as much fossil energy</strong> as we
            did in 1965.
            <br />
            <br />
            How did we get to this point?
          </p>
        </div>

        <figure className="pie-figure opening-figure">
          <div className="pie-chart">
            <ResponsiveGlobalEnergyPies />
          </div>

          <figcaption className="source">
            Fossil energy consumption as a share (%) and in TWh. Circle area
            represents total energy consumption.
          </figcaption>
        </figure>
      </header>

      {/* 02: GEOGRAPHY OF ENERGY */}

      <section className="chapter map-chapter">
        <h2>Who consumes the most energy?</h2>

        <p className="chapter-intro">
          In 1965, the United States was the largest energy consumer in the
          world. Today, China consumes more energy than any other country. How
          has this changed over time?
        </p>

        <EnergyLegend />

        <CountryEnergyExplorer />
      </section>

      {/* 03: GLOBAL AND NATIONAL ENERGY CONSUMPTION */}

      <section className="chapter area-chapter">
        <h2>The demand for more</h2>

        <p className="chapter-intro">
          Over the past six decades, we have changed the way we produce energy,
          expanding our use of nuclear power and renewables. But we have also
          dramatically increased the amount of energy we consume. So far,
          renewables have largely added to our energy supply rather than
          replaced fossil fuels.
        </p>

        <EnergyLegend />

        <CountryEnergyMultiples />
      </section>

      {/* 04: ENERGY DEMAND SCENARIO */}

      <section className="chapter scenario-chapter">
        <h2>What if demand had never grown?</h2>

        <p className="chapter-intro">
          Imagine we still consumed as much energy as we did in 1965, but had
          access to the amount of renewable and nuclear energy we use today. How
          much fossil energy would we still need?
        </p>

        <EnergyLegend />

        <figure className="pie-figure scenario-figure">
          <div className="pie-chart">
            <ResponsiveEnergyScenario />
          </div>

          <figcaption className="source">
            Fossil energy consumption as a share (%) and in TWh. Circle area
            represents total energy consumption.
            <span className="source-note">
              The hypothetical scenario combines energy demand in 1965 with
              renewable and nuclear energy consumption in 2024. The remaining
              demand is assigned to fossil fuels. This is a mathematical
              comparison, not a model of a feasible energy system.
            </span>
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
        Source:{" "}
        <a
          href="https://ourworldindata.org/energy"
          target="_blank"
          rel="noreferrer"
        >
          Our World in Data
        </a>
        {" · "}Global primary energy consumption
        {" · "}1965–2024
      </footer>
    </main>
  );
}

export default App;
