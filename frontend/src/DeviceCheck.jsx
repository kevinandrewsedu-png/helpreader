import { useState } from "react";

const TEST_PHRASE = "Testing read aloud on this device.";

function browserName() {
  const agent = navigator.userAgent;
  if (/Edg\//.test(agent)) return "Microsoft Edge";
  if (/CrOS/.test(agent)) return "Chrome (Chromebook)";
  if (/Chrome\//.test(agent)) return "Chrome";
  if (/Firefox\//.test(agent)) return "Firefox";
  if (/Safari\//.test(agent)) return /iPad|iPhone|Macintosh/.test(agent) && "ontouchend" in document ? "Safari (iPad/iPhone)" : "Safari";
  return "Unknown browser";
}

function loadVoices() {
  return new Promise((resolve) => {
    const voices = window.speechSynthesis.getVoices();
    if (voices.length) {
      resolve(voices);
      return;
    }
    const done = () => resolve(window.speechSynthesis.getVoices());
    window.speechSynthesis.addEventListener("voiceschanged", done, { once: true });
    window.setTimeout(done, 1500);
  });
}

function testSpeech() {
  return new Promise((resolve) => {
    const utterance = new SpeechSynthesisUtterance(TEST_PHRASE);
    let boundaries = 0;
    let finished = false;
    const finish = (ok, error) => {
      if (finished) return;
      finished = true;
      resolve({ ok, boundaries, error });
    };
    utterance.onboundary = () => {
      boundaries += 1;
    };
    utterance.onend = () => finish(true);
    utterance.onerror = (event) => finish(false, event.error);
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
    window.setTimeout(() => finish(false, "timeout"), 8000);
  });
}

async function runChecks() {
  const results = [];
  const add = (label, status, detail) => results.push({ label, status, detail });

  add("Browser", "info", `${browserName()} · screen ${window.innerWidth}×${window.innerHeight}`);

  try {
    const key = "helpreader.deviceCheck";
    window.localStorage.setItem(key, "1");
    window.localStorage.removeItem(key);
    add("Saving sessions", "pass", "Local storage works, so sessions will be saved.");
  } catch {
    add("Saving sessions", "fail", "This browser blocks local storage (private mode?). Sessions will not be saved.");
  }

  add(
    "Screen size",
    window.innerWidth >= 360 ? "pass" : "warn",
    window.innerWidth >= 360
      ? "Large enough for reading."
      : "Very narrow screen; use landscape or a larger device."
  );

  let fontsOk = true;
  if (document.fonts?.load) {
    try {
      const [lexend, dyslexic] = await Promise.all([
        document.fonts.load('16px "Lexend"'),
        document.fonts.load('16px "OpenDyslexic"'),
      ]);
      fontsOk = lexend.length > 0 && dyslexic.length > 0;
    } catch {
      fontsOk = false;
    }
  }
  add("Reading fonts", fontsOk ? "pass" : "warn", fontsOk ? "Lexend and OpenDyslexic are loaded." : "Fonts not loaded yet; reload while online once.");

  if (!("speechSynthesis" in window) || typeof SpeechSynthesisUtterance === "undefined") {
    add("Read to me", "fail", "This browser has no read-aloud. Do not use the Listen & read condition on it.");
  } else {
    const voices = await loadVoices();
    const english = voices.filter((voice) => voice.lang?.toLowerCase().startsWith("en"));
    add(
      "Voices",
      english.length ? "pass" : "warn",
      english.length
        ? `${english.length} English voice(s) available.`
        : "No English voice found; install one in the device's speech settings."
    );
    const speech = await testSpeech();
    if (!speech.ok) {
      add("Read to me", "fail", `Speech did not play (${speech.error}). Check volume and tap the button again; iPads need a tap before audio.`);
    } else if (speech.boundaries > 0) {
      add("Word highlighting", "pass", "The browser reports each word, so highlighting follows the voice exactly.");
    } else {
      add("Word highlighting", "warn", "The browser does not report word positions. HelpReader will estimate highlighting by timing, which may drift slightly.");
    }
  }

  add(
    "Offline install",
    "serviceWorker" in navigator && window.isSecureContext ? "pass" : "warn",
    "serviceWorker" in navigator && window.isSecureContext
      ? "Can work offline after the first visit."
      : "Offline mode needs HTTPS or localhost; use dist/offline.html instead."
  );
  return results;
}

const ICONS = { pass: "✅", warn: "⚠️", fail: "❌", info: "ℹ️" };

export default function DeviceCheck() {
  const [results, setResults] = useState(null);
  const [running, setRunning] = useState(false);

  const start = async () => {
    setRunning(true);
    setResults(await runChecks());
    setRunning(false);
  };

  const failures = results?.filter((item) => item.status === "fail").length ?? 0;
  const warnings = results?.filter((item) => item.status === "warn").length ?? 0;

  return (
    <section className="device-check" aria-labelledby="device-check-heading">
      <h2 id="device-check-heading">Check this device</h2>
      <p>
        Run this on every device you will use for the study. You should hear a short test
        sentence.
      </p>
      <button className="quiz-reset" type="button" onClick={start} disabled={running}>
        {running ? "Checking…" : results ? "Run again" : "Run device check"}
      </button>
      {results && (
        <>
          <p className={`device-summary ${failures ? "fail" : warnings ? "warn" : "pass"}`} role="status">
            {failures
              ? `${failures} problem(s) found — fix these before testing.`
              : warnings
                ? `Ready, with ${warnings} warning(s).`
                : "This device is ready for the study."}
          </p>
          <ul className="device-results">
            {results.map((item) => (
              <li key={item.label} className={item.status}>
                <span aria-hidden="true">{ICONS[item.status]}</span>
                <strong>{item.label}:</strong> {item.detail}
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
