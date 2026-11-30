import EvidenceNote from "./EvidenceNote.jsx";
import { PRESETS, SUPPORTS, matchPreset, presetSupports } from "./evidence.js";

export default function SupportsPanel({ supports, onChange, disabled }) {
  const activePreset = matchPreset(supports);
  return (
    <section className="supports-panel" aria-labelledby="supports-heading">
      <div className="supports-heading-row">
        <h2 id="supports-heading">My reading supports</h2>
        {disabled && <span className="study-lock">Set by the study</span>}
      </div>
      <div className="preset-row" role="group" aria-label="Quick setups">
        {PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            className="preset-chip"
            aria-pressed={activePreset?.id === preset.id}
            disabled={disabled}
            title={preset.description}
            onClick={() => onChange(presetSupports(preset.id))}
          >
            {preset.label}
          </button>
        ))}
        {!activePreset && <span className="preset-chip custom">Custom mix</span>}
      </div>
      <ul className="support-toggles">
        {SUPPORTS.map((support) => (
          <li key={support.id} className={supports[support.id] ? "on" : ""}>
            <label>
              <input
                type="checkbox"
                checked={supports[support.id]}
                disabled={disabled}
                onChange={(event) =>
                  onChange({ ...supports, [support.id]: event.target.checked })
                }
              />
              <span className="support-icon" aria-hidden="true">
                {support.icon}
              </span>
              <span className="support-copy">
                <strong>{support.label}</strong>
                <small>{support.kidHelp}</small>
              </span>
            </label>
            <EvidenceNote finding={support.finding} citations={support.citations} />
          </li>
        ))}
      </ul>
    </section>
  );
}
