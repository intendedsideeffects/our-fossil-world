/**
 * Renders a reusable navigation for selecting years or chart modes.
 * The selected value and change handler are controlled by the parent.
 */

export const EnergyNavigation = ({ options, value, onChange, label }) => (
  <div className="energy-navigation" role="group" aria-label={label}>
    {options.map((option) => (
      <button
        key={option.value}
        type="button"
        className={value === option.value ? "active" : ""}
        aria-pressed={value === option.value}
        onClick={() => onChange(option.value)}
      >
        {option.label}
      </button>
    ))}
  </div>
);
