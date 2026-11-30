import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import ReadingSession from "./ReadingSession.jsx";
import SupportsPanel from "./SupportsPanel.jsx";
import ReadingLab from "./ReadingLab.jsx";
import EvidencePage from "./EvidencePage.jsx";
import EvidenceNote from "./EvidenceNote.jsx";
import { FeatureTutorial } from "./ReadingOnboarding.jsx";
import ParentGate from "./ParentGate.jsx";
import { FEEDBACK_URL } from "./config.js";
import HelpersDrawer from "./HelpersDrawer.jsx";
import { findStory, libraryFor, pickNextStory } from "./lib/library.js";
import {
  COMFORT_SETTINGS,
  PRESETS,
  SUPPORTS,
  matchPreset,
  presetSupports,
} from "./evidence.js";
import {
  GRADES,
  calculateMastery,
  countWords,
  createOwnStory,
  getPacerTarget,
} from "./lib/reading.js";
import {
  DEFAULT_MASTERY,
  KEYS,
  clearAll,
  loadMastery,
  loadSessions,
  loadString,
  loadStudy,
  loadSupports,
  save,
} from "./lib/storage.js";

const TEXT_SIZES = ["standard", "large", "extra-large"];
const FONTS = ["lexend", "opendyslexic"];
const KID_TABS = [
  { id: "read", icon: "📖", label: "Read" },
  { id: "own", icon: "✏️", label: "My text" },
];
const GROWNUP_TABS = [
  { id: "settings", label: "Supports & level" },
  { id: "lab", label: "Reading Lab & study" },
  { id: "why", label: "Why it works" },
];

function OwnTextForm({ onStart }) {
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const words = countWords(text);
  const tooShort = words < 30;
  return (
    <section className="own-text" aria-labelledby="own-heading">
      <h1 id="own-heading">Read your own text</h1>
      <p className="progress-intro">
        Paste homework, a book page, or an article. HelpReader splits it into short parts,
        adds your supports, and checks understanding with fill-in-the-blank (maze) questions.
      </p>
      <EvidenceNote
        finding="Maze (fill-in-the-blank) tasks are a reliable, valid way to measure reading growth."
        citations={["shin2000"]}
      />
      <label className="own-field">
        <span>Title (optional)</span>
        <input value={title} maxLength={80} onChange={(event) => setTitle(event.target.value)} />
      </label>
      <label className="own-field">
        <span>Text</span>
        <textarea
          rows={10}
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="Paste at least a few sentences here…"
        />
      </label>
      <p className="own-count">
        {words} words {tooShort && "· add at least 30 words"}
      </p>
      <button
        className="quiz-submit"
        type="button"
        disabled={tooShort}
        onClick={() => onStart(createOwnStory(title, text))}
      >
        Start reading
      </button>
      <p className="privacy-note">Your text never leaves this device.</p>
    </section>
  );
}

export default function HomePage() {
  const location = useLocation();
  const navigate = useNavigate();
  const params = new URLSearchParams(location.search);
  const requestedPreset = PRESETS.find((preset) => preset.id === params.get("preset"));
  const initialSessions = useMemo(loadSessions, []);
  const initialMastery = useMemo(loadMastery, []);
  const [tab, setTab] = useState("read");
  const [sessions, setSessions] = useState(initialSessions.sessions);
  const [mastery, setMastery] = useState(initialMastery.mastery);
  const [grade, setGrade] = useState(initialMastery.mastery.level);
  const [storyId, setStoryId] = useState(
    () => pickNextStory(initialMastery.mastery.level, initialSessions.sessions).id
  );
  const [ownStory, setOwnStory] = useState(null);
  const [sessionKey, setSessionKey] = useState(0);
  const [lastResult, setLastResult] = useState(null);
  const [study, setStudy] = useState(loadStudy);
  const [storageError, setStorageError] = useState(
    initialSessions.error || initialMastery.error
  );
  const [userSupports, setUserSupports] = useState(() =>
    requestedPreset
      ? presetSupports(requestedPreset.id)
      : loadSupports(presetSupports("listen"))
  );
  const [font, setFont] = useState(() => loadString(KEYS.font, FONTS, "lexend"));
  const [textSize, setTextSize] = useState(() =>
    loadString(KEYS.textSize, TEXT_SIZES, "standard")
  );
  const [focusMode, setFocusMode] = useState(false);
  const [grownUp, setGrownUp] = useState(false);
  const [showGate, setShowGate] = useState(false);
  const [showHelpers, setShowHelpers] = useState(false);
  const [showTutorial, setShowTutorial] = useState(params.get("tutorial") === "1");

  useEffect(() => {
    if (requestedPreset) save(KEYS.supports, presetSupports(requestedPreset.id));
    if (location.search) navigate("/home", { replace: true });
    // Only consume the onboarding parameters once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const studyCondition =
    study && study.position < study.schedule.length
      ? study.schedule[study.position]
      : null;
  const supports = studyCondition ? presetSupports(studyCondition) : userSupports;
  const preset = matchPreset(supports);
  const studyStory = studyCondition ? findStory(study.stories?.[study.position]) : null;
  const libraryStory =
    studyStory || findStory(storyId) || pickNextStory(grade, sessions);
  const storyGrade = studyStory ? study.grade : grade;
  const levelStories = libraryFor(storyGrade);
  const readIds = new Set(sessions.map((session) => session.storyId));
  const readCount = levelStories.filter((item) => readIds.has(item.id)).length;
  const story = tab === "own" && ownStory ? ownStory : libraryStory;
  const pacerWpm = getPacerTarget(sessions, storyGrade);
  const totalPoints = sessions.reduce((sum, session) => sum + (session.points || 0), 0);
  const readingTab = !grownUp && (tab === "read" || (tab === "own" && ownStory));

  const changeSupports = (next) => {
    setUserSupports(next);
    if (!save(KEYS.supports, next)) setStorageError("Supports changed but could not be saved.");
    if (lastResult?.nextStoryId) setStoryId(lastResult.nextStoryId);
    setLastResult(null);
    setSessionKey((key) => key + 1);
  };

  const changeGrade = (nextGrade) => {
    setGrade(nextGrade);
    setStoryId(pickNextStory(nextGrade, sessions).id);
    const nextMastery = { level: nextGrade, highStreak: 0, lowStreak: 0 };
    setMastery(nextMastery);
    save(KEYS.mastery, nextMastery);
    setLastResult(null);
    setSessionKey((key) => key + 1);
  };

  const recordSession = (result) => {
    const accuracy = Math.round((result.correct / result.total) * 100);
    const isOwn = story.source === "own";
    // During a study the level is held constant so conditions stay comparable.
    const { mastery: nextMastery, decision } = isOwn
      ? { mastery, decision: "Own text (level unchanged)" }
      : studyCondition
        ? { mastery, decision: "Study session (level held constant)" }
        : calculateMastery(mastery, storyGrade, accuracy);
    const session = {
      ...result,
      grade: isOwn ? "own" : storyGrade,
      story: story.title,
      storyId: isOwn ? undefined : story.id,
      storyWords: isOwn ? undefined : story.words,
      storyReadability: isOwn ? undefined : story.fkGrade,
      source: story.source,
      preset: preset?.id || "custom",
      presetLabel: preset?.label || "Custom mix",
      supports: SUPPORTS.filter(({ id }) => supports[id]).map(({ id }) => id),
      accuracy,
      decision,
      participant: studyCondition ? study.participant : undefined,
    };
    const nextSessions = [...sessions, session];
    const nextStoryId =
      !isOwn && !studyCondition
        ? pickNextStory(nextMastery.level, nextSessions, story.id).id
        : null;
    setSessions(nextSessions);
    if (!save(KEYS.sessions, nextSessions)) {
      setStorageError("This session could not be saved on this device.");
    }
    setMastery(nextMastery);
    save(KEYS.mastery, nextMastery);
    if (studyCondition) {
      const nextStudy = { ...study, position: study.position + 1 };
      setStudy(nextStudy);
      save(KEYS.study, nextStudy);
    }
    setLastResult({ decision, nextLevel: nextMastery.level, nextStoryId });
  };

  const nextStory = () => {
    if (
      !study &&
      lastResult &&
      lastResult.nextLevel !== grade &&
      GRADES.includes(lastResult.nextLevel)
    ) {
      setGrade(lastResult.nextLevel);
    }
    if (lastResult?.nextStoryId) setStoryId(lastResult.nextStoryId);
    if (tab === "own") setOwnStory(null);
    setLastResult(null);
    setSessionKey((key) => key + 1);
  };

  const clearData = () => {
    if (!window.confirm("Delete all reading sessions, levels, and study settings on this device?")) {
      return;
    }
    try {
      clearAll();
      setSessions([]);
      setMastery(DEFAULT_MASTERY);
      setGrade(DEFAULT_MASTERY.level);
      setStoryId(pickNextStory(DEFAULT_MASTERY.level, []).id);
      setStudy(null);
      setStorageError("");
      setSessionKey((key) => key + 1);
    } catch {
      setStorageError("Saved data could not be cleared.");
    }
  };

  const startStudy = (nextStudy) => {
    setGrade(nextStudy.grade);
    setStudy(nextStudy);
    save(KEYS.study, nextStudy);
    setTab("read");
    setSessionKey((key) => key + 1);
  };

  const endStudy = () => {
    if (!window.confirm("End study mode? Collected sessions stay in the Reading Lab.")) return;
    setStudy(null);
    window.localStorage.removeItem(KEYS.study);
    setSessionKey((key) => key + 1);
  };

  const studyFinished = study && !studyCondition;

  const changeFont = (value) => {
    setFont(value);
    save(KEYS.font, value);
  };
  const changeTextSize = (value) => {
    setTextSize(value);
    save(KEYS.textSize, value);
  };
  const exitGrownUp = () => {
    setGrownUp(false);
    setTab("read");
  };

  return (
    <div
      className={`home-shell font-${font} text-size-${textSize}${focusMode ? " is-focused" : ""}${
        grownUp ? " is-grownup" : " is-kid"
      }`}
    >
      <header className="top-nav">
        <Link className="site-logo" to="/" aria-label="HelpReader home">
          <span className="logo-book" aria-hidden="true">📚</span>
          <span className="logo-text">HelpReader</span>
        </Link>
        {grownUp ? (
          <>
            <nav className="home-tabs" aria-label="Grown-up sections">
              {GROWNUP_TABS.map((item) => (
                <button
                  key={item.id}
                  className="home-tab"
                  type="button"
                  aria-current={tab === item.id ? "page" : undefined}
                  onClick={() => setTab(item.id)}
                >
                  {item.label}
                </button>
              ))}
            </nav>
            <button className="kid-nav-button exit-grownup" type="button" onClick={exitGrownUp}>
              <span aria-hidden="true">📖</span> Back to reading
            </button>
          </>
        ) : (
          <>
            <nav className="kid-tabs" aria-label="Sections">
              {KID_TABS.map((item) => (
                <button
                  key={item.id}
                  className="kid-nav-button"
                  type="button"
                  aria-current={tab === item.id ? "page" : undefined}
                  onClick={() => {
                    setTab(item.id);
                    setLastResult(null);
                  }}
                >
                  <span aria-hidden="true">{item.icon}</span> {item.label}
                </button>
              ))}
            </nav>
            <div className="kid-actions">
              <button className="kid-nav-button" type="button" onClick={() => setShowHelpers(true)}>
                <span aria-hidden="true">🧰</span> My helpers
              </button>
              <button
                className="kid-nav-button"
                type="button"
                aria-pressed={focusMode}
                onClick={() => setFocusMode((enabled) => !enabled)}
              >
                <span aria-hidden="true">🎯</span> {focusMode ? "Show all" : "Focus"}
              </button>
              <button
                className="kid-nav-button icon-only"
                type="button"
                aria-label="How to use"
                title="How to use"
                onClick={() => setShowTutorial(true)}
              >
                <span aria-hidden="true">❓</span>
              </button>
              <button
                className="grownup-link"
                type="button"
                onClick={() => setShowGate(true)}
              >
                <span aria-hidden="true">🔒</span> Grown-ups
              </button>
            </div>
          </>
        )}
      </header>

      <main className="welcome-card home-page-card">
        {storageError && tab !== "lab" && (
          <p className="progress-storage-error" role="alert">{storageError}</p>
        )}
        {study && (grownUp || tab === "read") && (
          <p className="study-banner" role="status">
            {studyFinished
              ? grownUp
                ? `Study complete for ${study.participant}. End study mode in Reading Lab & study.`
                : "All done! Thank you for reading."
              : `Reading ${study.position + 1} of ${study.schedule.length}`}
          </p>
        )}

        {grownUp && tab === "settings" && (
          <section className="grownup-settings" aria-labelledby="settings-heading">
            <h1 id="settings-heading">Supports & level</h1>
            <p className="progress-intro">
              Choose the supports for this reader. Tap “Why?” to see the research behind each one.
            </p>
            <div className="settings-grid">
              <SupportsPanel
                supports={supports}
                onChange={changeSupports}
                disabled={Boolean(studyCondition)}
              />
              <div>
                <section className="comfort-panel" aria-labelledby="level-heading">
                  <h2 id="level-heading">Reading level</h2>
                  <div className="level-row" role="group" aria-label="Reading level">
                    {GRADES.map((item) => (
                      <button
                        key={item}
                        className="grade-button"
                        type="button"
                        aria-pressed={storyGrade === item}
                        disabled={Boolean(studyCondition)}
                        onClick={() => changeGrade(item)}
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                  <EvidenceNote
                    finding="The level moves up after 3 stories with 80%+ correct and down after 2 below 60%. Matching text to accuracy works much better than matching to speed or grade (ES 1.03 vs 0.29)."
                    citations={["burns2024"]}
                  />
                </section>
                <section className="comfort-panel" aria-labelledby="comfort-heading">
                  <h2 id="comfort-heading">Comfort</h2>
                  <label className="mode-selector">
                    <span>Font</span>
                    <select value={font} onChange={(event) => changeFont(event.target.value)}>
                      <option value="lexend">Lexend</option>
                      <option value="opendyslexic">OpenDyslexic</option>
                    </select>
                  </label>
                  <EvidenceNote
                    finding={COMFORT_SETTINGS[0].finding}
                    citations={COMFORT_SETTINGS[0].citations}
                  />
                  <label className="mode-selector">
                    <span>Text size</span>
                    <select value={textSize} onChange={(event) => changeTextSize(event.target.value)}>
                      <option value="standard">Comfortable</option>
                      <option value="large">Bigger</option>
                      <option value="extra-large">Biggest</option>
                    </select>
                  </label>
                </section>
              </div>
            </div>
          </section>
        )}
        {grownUp && tab === "lab" && (
          <ReadingLab
            sessions={sessions}
            mastery={mastery}
            study={study}
            storageError={storageError}
            onClearData={clearData}
            onStartStudy={(nextStudy) => {
              startStudy(nextStudy);
              setGrownUp(false);
            }}
            onEndStudy={endStudy}
          />
        )}
        {grownUp && tab === "why" && <EvidencePage />}
        {grownUp && (
          <footer className="grownup-footer">
            {FEEDBACK_URL && (
              <a className="quiz-submit feedback-link" href={FEEDBACK_URL} target="_blank" rel="noreferrer">
                💬 Give feedback
              </a>
            )}
            <p>
              HelpReader is a student science project. It is not a diagnostic or medical tool.
              No account is needed and no reading data leaves this device.
            </p>
          </footer>
        )}
        {!grownUp && tab === "own" && !ownStory && (
          <OwnTextForm
            onStart={(created) => {
              setOwnStory(created);
              setLastResult(null);
              setSessionKey((key) => key + 1);
            }}
          />
        )}

        {readingTab && !studyFinished && (
          <div className="kid-reading">
            <div className="story-heading">
              <p className="story-counter">
                {story.source === "own"
                  ? "Your text"
                  : studyStory
                    ? "Today’s story"
                    : `Level ${storyGrade} · ${readCount} of ${levelStories.length} stories read`}
              </p>
              <h1 className="story-title">{story.title}</h1>
              <button className="helper-chip" type="button" onClick={() => setShowHelpers(true)}>
                <span aria-hidden="true">🧰</span> {preset ? preset.label : "My mix"}
              </button>
            </div>
            <ReadingSession
              key={`${sessionKey}-${story.id || story.title}`}
              story={story}
              grade={storyGrade}
              supports={supports}
              pacerWpm={pacerWpm}
              studyMode={Boolean(studyCondition)}
              totalPoints={totalPoints}
              onComplete={recordSession}
            />
            {lastResult && (
              <div className="after-session">
                <button className="quiz-submit big-next" type="button" onClick={nextStory}>
                  {tab === "own"
                    ? "Read another text"
                    : !study && lastResult.nextLevel !== grade
                      ? `Level up! Go to level ${lastResult.nextLevel} →`
                      : "Next story →"}
                </button>
              </div>
            )}
          </div>
        )}
      </main>
      {showTutorial && <FeatureTutorial onClose={() => setShowTutorial(false)} />}
      {showHelpers && (
        <HelpersDrawer
          supports={supports}
          onChange={changeSupports}
          locked={Boolean(studyCondition)}
          font={font}
          onFont={changeFont}
          textSize={textSize}
          onTextSize={changeTextSize}
          onClose={() => setShowHelpers(false)}
        />
      )}
      {showGate && (
        <ParentGate
          onPass={() => {
            setShowGate(false);
            setGrownUp(true);
            setTab("settings");
          }}
          onCancel={() => setShowGate(false)}
        />
      )}
    </div>
  );
}
