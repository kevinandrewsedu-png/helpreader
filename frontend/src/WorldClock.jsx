import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

const TIME_ZONES = [
  { id: "UTC", label: "UTC" },
  { id: "America/Los_Angeles", label: "Los Angeles" },
  { id: "America/Denver", label: "Denver" },
  { id: "America/Chicago", label: "Chicago" },
  { id: "America/New_York", label: "New York" },
  { id: "America/Sao_Paulo", label: "São Paulo" },
  { id: "Europe/London", label: "London" },
  { id: "Europe/Paris", label: "Paris" },
  { id: "Africa/Johannesburg", label: "Johannesburg" },
  { id: "Asia/Dubai", label: "Dubai" },
  { id: "Asia/Kolkata", label: "Mumbai · Kolkata" },
  { id: "Asia/Singapore", label: "Singapore" },
  { id: "Asia/Tokyo", label: "Tokyo" },
  { id: "Australia/Sydney", label: "Sydney" },
  { id: "Pacific/Auckland", label: "Auckland" },
];

const localTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
const initialZones = [
  { id: localTimeZone, label: localTimeZone === "UTC" ? "UTC · local" : "Local time" },
  { id: "America/New_York", label: "New York" },
  { id: "Europe/London", label: "London" },
  { id: "Asia/Tokyo", label: "Tokyo" },
];

function formatTime(date, timeZone) {
  return new Intl.DateTimeFormat(undefined, {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  }).format(date);
}

function formatDate(date, timeZone) {
  return new Intl.DateTimeFormat(undefined, {
    timeZone,
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(date);
}

function formatOffset(date, timeZone) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    timeZoneName: "shortOffset",
  }).formatToParts(date);
  return parts.find((part) => part.type === "timeZoneName")?.value || timeZone;
}

export default function WorldClock() {
  const [now, setNow] = useState(() => new Date());
  const [zones, setZones] = useState(initialZones);
  const [selectedZone, setSelectedZone] = useState("");

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const availableZones = useMemo(
    () => TIME_ZONES.filter((zone) => !zones.some((active) => active.id === zone.id)),
    [zones]
  );

  const addZone = () => {
    const zone = TIME_ZONES.find((item) => item.id === selectedZone);
    if (!zone || zones.some((item) => item.id === zone.id)) return;
    setZones((current) => [...current, zone]);
    setSelectedZone("");
  };

  return (
    <main className="world-clock">
      <style>{`
        .world-clock { min-height: 100vh; padding: clamp(20px, 5vw, 56px); color: #172033; background: #f5f7fb; font-family: "Lexend", ui-sans-serif, system-ui, sans-serif; }
        .world-clock-inner { width: min(100%, 1100px); margin: 0 auto; }
        .world-clock-header { display: flex; align-items: center; justify-content: space-between; gap: 20px; margin-bottom: 32px; }
        .world-clock-header a { color: #5269d8; font-weight: 700; text-decoration: none; }
        .world-clock h1 { margin: 0; font-size: clamp(2rem, 5vw, 3.5rem); letter-spacing: -0.04em; }
        .world-clock-intro { margin: 10px 0 0; color: #596579; line-height: 1.6; }
        .world-clock-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 245px), 1fr)); gap: 16px; }
        .world-clock-card { position: relative; min-width: 0; padding: 22px; border: 1px solid #e1e7f0; border-radius: 18px; background: white; box-shadow: 0 10px 28px rgb(23 32 51 / 6%); }
        .world-clock-card h2 { margin: 0; color: #596579; font-size: 1rem; font-weight: 600; }
        .world-clock-time { margin: 16px 0 8px; color: #172033; font-variant-numeric: tabular-nums; font-size: clamp(2rem, 6vw, 3.2rem); font-weight: 700; letter-spacing: -0.05em; white-space: nowrap; }
        .world-clock-date { min-height: 1.5em; margin: 0; color: #596579; }
        .world-clock-offset { margin: 12px 0 0; color: #5269d8; font-size: .9rem; font-weight: 600; }
        .world-clock-remove { position: absolute; top: 14px; right: 14px; width: 40px; height: 40px; border: 0; border-radius: 10px; color: #596579; background: #f5f7fb; font: inherit; font-size: 1.2rem; cursor: pointer; }
        .world-clock-remove:focus-visible, .world-clock-add button:focus-visible, .world-clock-add select:focus-visible, .world-clock-header a:focus-visible { outline: 3px solid #5269d8; outline-offset: 3px; }
        .world-clock-add { display: flex; flex-wrap: wrap; align-items: end; gap: 12px; margin-top: 24px; padding: 20px; border: 1px solid #e1e7f0; border-radius: 16px; background: white; }
        .world-clock-add label { display: grid; flex: 1 1 260px; gap: 8px; color: #596579; font-weight: 600; }
        .world-clock-add select { min-height: 48px; padding: 10px 12px; border: 1px solid #cbd3e1; border-radius: 9px; color: #172033; background: white; font: inherit; }
        .world-clock-add button { min-height: 48px; padding: 10px 18px; border: 0; border-radius: 9px; color: white; background: #5269d8; font: inherit; font-weight: 700; cursor: pointer; }
        .world-clock-add button:disabled { opacity: .5; cursor: not-allowed; }
        @media (max-width: 520px) { .world-clock-header { align-items: flex-start; flex-direction: column; } .world-clock-card { padding: 18px; } }
      `}</style>
      <div className="world-clock-inner">
        <header className="world-clock-header">
          <div>
            <h1>World clock</h1>
            <p className="world-clock-intro">See the current time around the world, all in one place.</p>
          </div>
          <Link to="/">← HelpReader home</Link>
        </header>

        <section className="world-clock-grid" aria-label="Current times by time zone">
          {zones.map((zone, index) => (
            <article className="world-clock-card" key={`${zone.id}-${index}`}>
              <h2>{zone.label}</h2>
              <time className="world-clock-time" dateTime={now.toISOString()}>
                {formatTime(now, zone.id)}
              </time>
              <p className="world-clock-date">{formatDate(now, zone.id)}</p>
              <p className="world-clock-offset">{formatOffset(now, zone.id)} · {zone.id}</p>
              {index !== 0 && (
                <button
                  className="world-clock-remove"
                  type="button"
                  aria-label={`Remove ${zone.label} clock`}
                  onClick={() => setZones((current) => current.filter((item) => item !== zone))}
                >
                  ×
                </button>
              )}
            </article>
          ))}
        </section>

        <form className="world-clock-add" onSubmit={(event) => { event.preventDefault(); addZone(); }}>
          <label>
            Add a time zone
            <select value={selectedZone} onChange={(event) => setSelectedZone(event.target.value)}>
              <option value="">Choose a city…</option>
              {availableZones.map((zone) => (
                <option key={zone.id} value={zone.id}>{zone.label} ({zone.id})</option>
              ))}
            </select>
          </label>
          <button type="submit" disabled={!selectedZone}>Add clock</button>
        </form>
      </div>
    </main>
  );
}
