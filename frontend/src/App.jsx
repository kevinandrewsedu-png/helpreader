import { HashRouter, Link, Route, Routes } from "react-router-dom";
import HomePage from "./HomePage.jsx";
import WorldClock from "./WorldClock.jsx";
import { ModeQuestionnaire } from "./ReadingOnboarding.jsx";

function LandingPage() {
  return (
    <main className="welcome-card landing-card">
      <span className="landing-book" aria-hidden="true">📚</span>
      <p className="eyebrow">READING PRACTICE FOR EVERY BRAIN</p>
      <h1>Read faster — and still understand.</h1>
      <p className="landing-intro">
        Every reader learns differently. Try helpers like read-aloud, phrase
        chunks, and a pacing guide, and find out which ones help you read
        faster while still understanding.
      </p>
      <div className="landing-highlights" aria-label="What you can do">
        <span><span aria-hidden="true">🔗</span> Phrase chunks & pacing guide</span>
        <span><span aria-hidden="true">🎧</span> Read-aloud & focus check-ins</span>
        <span><span aria-hidden="true">🧪</span> Your own Reading Lab</span>
      </div>
      <div className="landing-actions">
        <Link className="button landing-button" to="/setup">
          Start reading <span aria-hidden="true">→</span>
        </Link>
        <Link className="world-clock-link" to="/clock">🕒 Open world clock</Link>
      </div>
    </main>
  );
}

export default function App() {
  return (
    <HashRouter
      future={{
        v7_startTransition: true,
        v7_relativeSplatPath: true,
      }}
    >
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/setup" element={<ModeQuestionnaire />} />
        <Route path="/home" element={<HomePage />} />
        <Route path="/clock" element={<WorldClock />} />
      </Routes>
    </HashRouter>
  );
}
