import { useEffect, useRef } from "react";
import { PRESETS, SUPPORTS, matchPreset, presetSupports } from "./evidence.js";

const PRESET_ICONS = { plain: "📄", listen: "🎧", pace: "🏃", focus: "🎯" };
const TEXT_SIZES = [
  { id: "standard", label: "A", name: "Normal text" },
  { id: "large", label: "A+", name: "Bigger text" },
  { id: "extra-large", label: "A++", name: "Biggest text" },
];

export default function HelpersDrawer({
  supports,
  onChange,
  locked,
  font,
  onFont,
  textSize,
  onTextSize,
  onClose,
}) {
  const dialogRef = useRef(null);
  const activePreset = matchPreset(supports);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
    return () => dialog?.open && dialog.close();
  }, []);

  return (
    <dialog
      className="helpers-drawer"
      ref={dialogRef}
      aria-labelledby="helpers-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <div className="drawer-header">
        <h2 id="helpers-title">My helpers</h2>
        <button className="drawer-close" type="button" onClick={onClose} aria-label="Close" autoFocus>
          ✕
        </button>
      </div>

      {locked ? (
        <p className="drawer-note">
          Your helpers are set for today’s reading. You can still change how the words look below.
        </p>
      ) : (
        <>
          <h3>Pick a style</h3>
          <div className="kid-presets">
            {PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                className="kid-preset"
                aria-pressed={activePreset?.id === preset.id}
                onClick={() => onChange(presetSupports(preset.id))}
              >
                <span className="kid-preset-icon" aria-hidden="true">
                  {PRESET_ICONS[preset.id]}
                </span>
                <strong>{preset.label}</strong>
              </button>
            ))}
          </div>

          <h3>Or switch helpers on and off</h3>
          <ul className="kid-toggles">
            {SUPPORTS.map((support) => (
              <li key={support.id}>
                <button
                  type="button"
                  className="kid-toggle"
                  role="switch"
                  aria-checked={supports[support.id]}
                  onClick={() => onChange({ ...supports, [support.id]: !supports[support.id] })}
                >
                  <span className="kid-toggle-icon" aria-hidden="true">
                    {support.icon}
                  </span>
                  <span className="kid-toggle-copy">
                    <strong>{support.label}</strong>
                    <small>{support.kidHelp}</small>
                  </span>
                  <span className="kid-switch" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        </>
      )}

      <h3>How the words look</h3>
      <div className="look-row" role="group" aria-label="Text size">
        {TEXT_SIZES.map((size) => (
          <button
            key={size.id}
            type="button"
            className={`look-button size-${size.id}`}
            aria-pressed={textSize === size.id}
            aria-label={size.name}
            onClick={() => onTextSize(size.id)}
          >
            {size.label}
          </button>
        ))}
      </div>
      <div className="look-row" role="group" aria-label="Font">
        <button
          type="button"
          className="look-button font-sample-lexend"
          aria-pressed={font === "lexend"}
          onClick={() => onFont("lexend")}
        >
          Abc
        </button>
        <button
          type="button"
          className="look-button font-sample-opendyslexic"
          aria-pressed={font === "opendyslexic"}
          onClick={() => onFont("opendyslexic")}
        >
          Abc
        </button>
      </div>

      <button className="quiz-submit drawer-done" type="button" onClick={onClose}>
        Done
      </button>
    </dialog>
  );
}
