import { ResponsiveGlobalEnergyPies } from "./components/GlobalEnergyPies";
import { CountryEnergyExplorer } from "./components/CountryEnergyExplorer";
import { ResponsiveGlobalEnergyArea } from "./components/GlobalEnergyArea";
import { FossilChangeExplorer } from "./components/FossilChangeChart";
import { CountryEnergyMultiples } from "./components/CountryEnergyMultiples";
import { EnergyTransitionExplorer } from "./components/EnergyTransitionScatter";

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
            The good news: the share of fossil fuels has fallen. <br />
            The bad news: we consume{" "}
            <strong>more than three times as much fossil energy</strong> as we
            did in 1965. <br />
            <br />
            How did we get to this point?
          </p>
        </div>

        <figure className="opening-figure">
          <div className="opening-chart">
            <ResponsiveGlobalEnergyPies />
          </div>

          <figcaption className="source">
            Fossil energy consumption · Share of total energy (%) and absolute
            consumption (TWh)
          </figcaption>
        </figure>
      </header>

      <section className="chapter map-chapter">
        <h2>Who consumes the most energy?</h2>

        <p className="chapter-intro">
          In 1965, the United States was the largest energy consumer in the
          world. Today, China consumes more energy than any other country. How
          has this changed over time?
        </p>

        <CountryEnergyExplorer />
      </section>

      <section className="chapter area-chapter">
        <h2>The demand for more</h2>

        <p className="chapter-intro">
          Over the past six decades, we have changed the way we produce energy,
          expanding our use of nuclear power and renewables. But we have also
          dramatically increased the amount of energy we consume. So far,
          renewables have largely added to our energy supply rather than
          replaced fossil fuels.
        </p>

        <div className="global-area-legend">
          <span className="legend-fossil">Fossil fuels</span>
          <span className="legend-nuclear">Nuclear</span>
          <span className="legend-renewable">Renewables</span>
        </div>

        <figure className="global-area-figure">
          <div className="global-area-chart">
            <ResponsiveGlobalEnergyArea />
          </div>

          <figcaption className="source">
            Global primary energy consumption (TWh)
          </figcaption>
        </figure>

        <CountryEnergyMultiples />
      </section>

      {/* 03: CHANGE IN FOSSIL ENERGY CONSUMPTION */}

      <section className="chapter transition-chapter">
        <h2>Is renewable energy replacing fossil fuels?</h2>

        <p className="chapter-intro">
          The growth of renewable energy tells only part of the story. In some
          countries, it coincides with declining fossil energy consumption. In
          others, both continue to grow.
        </p>

        <EnergyTransitionExplorer />
      </section>

      {/* CONCLUSION */}

      <section className="chapter conclusion">
        <p>
          Adding <span className="renewable-text">renewable energy</span> is not
          the same as replacing fossil fuels.
        </p>
      </section>

      <footer>
        Source: Our World in Data · Global primary energy consumption ·
        1965–2024
      </footer>
    </main>
  );
}

export default App;
