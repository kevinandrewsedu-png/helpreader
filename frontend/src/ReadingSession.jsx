import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import PassageIllustration from "./PassageIllustration.jsx";
import StorySceneIllustration from "./StorySceneIllustration.jsx";
import {
  calculateWpm,
  chunkDurationMs,
  chunkPhrases,
  effectiveRate,
  shuffleOptions,
  tokenize,
} from "./lib/reading.js";

const MOVEMENT_PROMPTS = [
  "Stand up, do 10 jumping jacks, and take 3 big breaths.",
  "Reach up high, touch your toes 5 times, then shake out your hands.",
  "March in place for 20 steps and roll your shoulders back.",
  "Do 5 slow arm circles each way, then 3 deep breaths.",
];
const BREAK_SECONDS = 30;
// Faster than this is skimming or skipping, so it is not counted as reading speed.
const MAX_PLAUSIBLE_WPM = 600;
const FOCUS_OPTIONS = [
  { id: "yes", icon: "😀", label: "Yes" },
  { id: "partly", icon: "😐", label: "Partly" },
  { id: "no", icon: "😕", label: "Not really" },
];

function buildLayout(texts) {
  let charOffset = 0;
  let wordOffset = 0;
  const chunks = [];
  const wordChunk = [];
  const chunkEnds = new Set();
  const paragraphs = texts.map((text) => {
    const localWords = tokenize(text);
    const words = localWords.map((word) => ({
      ...word,
      global: wordOffset + word.index,
      globalStart: charOffset + word.start,
      globalEnd: charOffset + word.end,
    }));
    chunkPhrases(localWords).forEach((chunk) => {
      const globalChunk = chunk.map((index) => index + wordOffset);
      globalChunk.forEach((index) => {
        wordChunk[index] = chunks.length;
      });
      chunkEnds.add(globalChunk.at(-1));
      chunks.push(globalChunk);
    });
    charOffset += text.length + 1;
    wordOffset += words.length;
    return { text, words };
  });
  return {
    paragraphs,
    chunks,
    wordChunk,
    chunkEnds,
    combined: texts.join(" "),
    wordCount: wordOffset,
  };
}

function PassageWords({ words, layout, supports, activeWord, pacerChunk }) {
  return words.map((word, wordIndex) => {
    const chunk = layout.wordChunk[word.global];
    const classes = [];
    if (activeWord === word.global) classes.push("active-word");
    if (pacerChunk === chunk) classes.push("pacer-chunk");
    const isLast = wordIndex === words.length - 1;
    const showBreak =
      supports.phraseChunks && !isLast && layout.chunkEnds.has(word.global);
    return (
      <Fragment key={word.global}>
        <span className={classes.join(" ") || undefined}>{word.text}</span>
        {showBreak ? (
          <span className="phrase-break" aria-hidden="true">
            {" / "}
          </span>
        ) : (
          !isLast && " "
        )}
      </Fragment>
    );
  });
}

function Passage({
  layout,
  passageIndexes,
  supports,
  illustrations,
  grade,
  showPictures,
  activeWord,
  pacerChunk,
}) {
  const textClass = `story-text${supports.letterSpacing ? " spaced-text" : ""}${
    supports.shortParts ? " short-lines" : ""
  }`;
  const wordProps = { layout, supports, activeWord, pacerChunk };
  if (!supports.shortParts) {
    return (
      <div className="passage-block">
        <p className={textClass}>
          <PassageWords
            words={layout.paragraphs.flatMap((paragraph) => paragraph.words)}
            {...wordProps}
          />
        </p>
      </div>
    );
  }
  return layout.paragraphs.map((paragraph, paragraphIndex) => {
    const passageIndex = passageIndexes[paragraphIndex];
    return (
      <div className="passage-block" key={passageIndex}>
        {showPictures &&
          (illustrations ? (
            <StorySceneIllustration
              description={illustrations[passageIndex]}
              grade={grade}
              passageIndex={passageIndex}
            />
          ) : (
            <PassageIllustration grade={grade} passageIndex={passageIndex} />
          ))}
        <p className={textClass}>
          <PassageWords words={paragraph.words} {...wordProps} />
        </p>
      </div>
    );
  });
}

export default function ReadingSession({
  story,
  grade,
  supports,
  pacerWpm: initialPacerWpm,
  studyMode,
  totalPoints,
  onComplete,
}) {
  const questions = useMemo(
    () => story.questions.map((question) => shuffleOptions(question)),
    [story]
  );
  const units = useMemo(
    () =>
      supports.shortParts
        ? questions.map((_, index) => [index])
        : [questions.map((_, index) => index)],
    [questions, supports.shortParts]
  );
  const [unitIndex, setUnitIndex] = useState(0);
  const [phase, setPhase] = useState("ready");
  const [answers, setAnswers] = useState({});
  const [focusAnswer, setFocusAnswer] = useState("");
  const [focusLog, setFocusLog] = useState({ yes: 0, partly: 0, no: 0 });
  const [points, setPoints] = useState(0);
  const [lastPoints, setLastPoints] = useState(0);
  const [breakCount, setBreakCount] = useState(0);
  const [breakSeconds, setBreakSeconds] = useState(0);
  const [breakPrompt, setBreakPrompt] = useState("");
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [activeWord, setActiveWord] = useState(-1);
  const [speechError, setSpeechError] = useState("");
  const [speechRate, setSpeechRate] = useState(0.85);
  const [pacerWpm, setPacerWpm] = useState(initialPacerWpm);
  const [pacerChunk, setPacerChunk] = useState(-1);
  const [pacerRunning, setPacerRunning] = useState(false);
  const [result, setResult] = useState(null);
  const timing = useRef({
    sessionStart: 0,
    unitStart: 0,
    listened: false,
    readingMs: 0,
    wordsTimed: 0,
    listenedUnits: 0,
    rushedUnits: 0,
  });
  const speechIdRef = useRef(0);
  const fallbackTimerRef = useRef(0);

  const unitQuestions = units[unitIndex] || [];
  const layout = useMemo(
    () => buildLayout(unitQuestions.map((index) => questions[index].passage)),
    [questions, unitQuestions]
  );
  const isLastUnit = unitIndex === units.length - 1;
  const usesFeedback = supports.points;

  const stopSpeech = () => {
    speechIdRef.current += 1;
    window.clearInterval(fallbackTimerRef.current);
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    setIsSpeaking(false);
    setActiveWord(-1);
  };

  useEffect(() => () => {
    window.clearInterval(fallbackTimerRef.current);
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  }, []);

  useEffect(() => {
    if (!pacerRunning) return undefined;
    if (pacerChunk >= layout.chunks.length - 1) {
      const doneId = window.setTimeout(() => {
        setPacerRunning(false);
        setPacerChunk(-1);
      }, chunkDurationMs(layout.chunks.at(-1)?.length || 1, pacerWpm));
      return () => window.clearTimeout(doneId);
    }
    const delay =
      pacerChunk < 0
        ? 600
        : chunkDurationMs(layout.chunks[pacerChunk].length, pacerWpm);
    const timerId = window.setTimeout(
      () => setPacerChunk((current) => current + 1),
      delay
    );
    return () => window.clearTimeout(timerId);
  }, [pacerRunning, pacerChunk, pacerWpm, layout]);

  useEffect(() => {
    if (breakSeconds <= 0) return undefined;
    const timerId = window.setTimeout(
      () => setBreakSeconds((seconds) => seconds - 1),
      1000
    );
    return () => window.clearTimeout(timerId);
  }, [breakSeconds]);

  const beginUnit = () => {
    timing.current.unitStart = Date.now();
    timing.current.listened = false;
    setPhase("reading");
    setPacerChunk(-1);
    setPacerRunning(Boolean(supports.pacer));
  };

  const startSession = () => {
    timing.current.sessionStart = Date.now();
    beginUnit();
  };

  const speak = () => {
    if (isSpeaking) {
      stopSpeech();
      return;
    }
    if (!("speechSynthesis" in window) || typeof SpeechSynthesisUtterance === "undefined") {
      setSpeechError("Read-aloud is not available in this browser.");
      return;
    }
    setPacerRunning(false);
    setPacerChunk(-1);
    timing.current.listened = true;
    const speechId = speechIdRef.current + 1;
    speechIdRef.current = speechId;
    const utterance = new SpeechSynthesisUtterance(layout.combined);
    utterance.rate = speechRate;
    const words = layout.paragraphs.flatMap((paragraph) => paragraph.words);
    let gotBoundary = false;
    // Some browsers (often Safari/iPad and Chromebook voices) never send word
    // boundaries; estimate the highlight from an average speaking rate instead.
    const startFallback = () => {
      if (gotBoundary || speechIdRef.current !== speechId) return;
      const msPerWord = 60000 / (150 * speechRate);
      let index = 0;
      setActiveWord(words[0]?.global ?? -1);
      fallbackTimerRef.current = window.setInterval(() => {
        if (gotBoundary || speechIdRef.current !== speechId) {
          window.clearInterval(fallbackTimerRef.current);
          return;
        }
        index += 1;
        if (index >= words.length) {
          window.clearInterval(fallbackTimerRef.current);
          return;
        }
        setActiveWord(words[index].global);
      }, msPerWord);
    };
    utterance.onstart = () => {
      window.setTimeout(startFallback, 700);
    };
    utterance.onboundary = (event) => {
      if (speechIdRef.current !== speechId) return;
      if (event.name && event.name !== "word") return;
      if (!gotBoundary) {
        gotBoundary = true;
        window.clearInterval(fallbackTimerRef.current);
      }
      const word = words.find(
        (item) => event.charIndex >= item.globalStart && event.charIndex < item.globalEnd
      );
      if (word) setActiveWord(word.global);
    };
    const finish = () => {
      window.clearInterval(fallbackTimerRef.current);
      if (speechIdRef.current !== speechId) return;
      setIsSpeaking(false);
      setActiveWord(-1);
    };
    utterance.onend = finish;
    utterance.onerror = (event) => {
      finish();
      if (event.error !== "canceled" && event.error !== "interrupted") {
        setSpeechError("Read-aloud stopped. You can keep reading on your own.");
      }
    };
    setSpeechError("");
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
    setIsSpeaking(true);
  };

  const finishReading = () => {
    stopSpeech();
    setPacerRunning(false);
    setPacerChunk(-1);
    const elapsed = Date.now() - timing.current.unitStart;
    const unitWpm = calculateWpm(layout.wordCount, elapsed / 1000);
    if (timing.current.listened) {
      timing.current.listenedUnits += 1;
    } else if (unitWpm === null || unitWpm > MAX_PLAUSIBLE_WPM) {
      timing.current.rushedUnits += 1;
    } else {
      timing.current.readingMs += elapsed;
      timing.current.wordsTimed += layout.wordCount;
    }
    setPhase("question");
  };

  const checkAnswers = () => {
    const earned = unitQuestions.reduce(
      (sum, index) => sum + (answers[index] === questions[index].answer ? 10 : 2),
      0
    );
    if (supports.points) {
      setPoints((current) => current + earned);
      setLastPoints(earned);
    }
    if (supports.focusCheck) {
      setFocusLog((log) => ({ ...log, [focusAnswer]: log[focusAnswer] + 1 }));
    }
    setPhase("feedback");
  };

  const completeSession = () => {
    const { readingMs, wordsTimed, listenedUnits, rushedUnits, sessionStart } =
      timing.current;
    const correct = questions.reduce(
      (sum, question, index) => sum + (answers[index] === question.answer ? 1 : 0),
      0
    );
    const wpm = calculateWpm(wordsTimed, readingMs / 1000);
    const summary = {
      correct,
      total: questions.length,
      wpm,
      effectiveRate: effectiveRate(wpm, correct, questions.length),
      wordsRead: wordsTimed,
      readingSeconds: Math.round(readingMs / 1000),
      listenedParts: listenedUnits,
      rushedParts: rushedUnits,
      parts: units.length,
      focus: supports.focusCheck ? focusLog : null,
      breaks: breakCount,
      points,
      pacerWpm: supports.pacer ? pacerWpm : null,
      durationMinutes: Math.max(1, Math.round((Date.now() - sessionStart) / 60000)),
      completedAt: new Date().toISOString(),
    };
    setResult(summary);
    setPhase("done");
    onComplete(summary);
  };

  const advance = () => {
    setBreakSeconds(0);
    setBreakPrompt("");
    setFocusAnswer("");
    setUnitIndex((current) => current + 1);
    beginUnit();
  };

  const goNext = () => {
    if (isLastUnit) {
      completeSession();
      return;
    }
    const partsDone = unitIndex + 1;
    const breakDue =
      supports.breaks && (partsDone % 2 === 0 || focusAnswer === "no");
    if (breakDue) {
      setBreakCount((count) => count + 1);
      setBreakPrompt(MOVEMENT_PROMPTS[breakCount % MOVEMENT_PROMPTS.length]);
      setBreakSeconds(BREAK_SECONDS);
      setPhase("break");
      return;
    }
    advance();
  };

  if (phase === "done" && result) {
    if (studyMode) {
      return (
        <section className="session-done" aria-live="polite">
          <span className="done-icon" aria-hidden="true">🎉</span>
          <h2>All done. Thank you!</h2>
          <p>Your session is saved. Please let the researcher know you finished.</p>
        </section>
      );
    }
    const ratio = result.correct / result.total;
    const cheer =
      ratio === 1 ? "Amazing! You got them all!" : ratio >= 0.6 ? "Great reading!" : "Nice effort — keep going!";
    return (
      <section className="session-done" aria-live="polite">
        <span className="done-icon" aria-hidden="true">{ratio >= 0.6 ? "🎉" : "🌱"}</span>
        <h2>{cheer}</h2>
        <div className="done-stars" aria-label={`${result.correct} of ${result.total} correct`}>
          {questions.map((question, index) => (
            <span
              key={index}
              className={answers[index] === question.answer ? "star-on" : "star-off"}
              aria-hidden="true"
            >
              ★
            </span>
          ))}
        </div>
        <p className="done-summary">
          You understood <strong>{result.correct}</strong> of {result.total}
          {result.wpm !== null && (
            <>
              {" "}and read <strong>{result.wpm}</strong> words a minute
            </>
          )}
          .{supports.points && result.points > 0 && <> You earned <strong>{result.points}</strong> ⭐</>}
        </p>
        <details className="done-details">
          <summary>See the answers</summary>
          <ul className="done-review">
            {questions.map((question, index) => (
              <li
                key={index}
                className={answers[index] === question.answer ? "correct" : "incorrect"}
              >
                <span aria-hidden="true">{answers[index] === question.answer ? "✓" : "•"}</span>
                {question.question} <strong>{question.options[question.answer]}</strong>
              </li>
            ))}
          </ul>
        </details>
      </section>
    );
  }

  const showQuestions = phase === "question" || phase === "feedback" || phase === "break";
  const needsFocus = supports.focusCheck && phase === "question";
  const canCheck =
    unitQuestions.every((index) => answers[index] !== undefined) &&
    (!needsFocus || focusAnswer);
  const unitCorrect = unitQuestions.every(
    (index) => answers[index] === questions[index].answer
  );

  return (
    <section className="reading-session">
      <div className="session-topbar">
        <p className="session-progress-label">
          {supports.shortParts ? `Part ${unitIndex + 1} of ${units.length}` : "Whole story"}
        </p>
        {supports.shortParts && (
          <div className="part-dots" aria-hidden="true">
            {units.map((_, index) => (
              <span
                key={index}
                className={
                  index < unitIndex || (index === unitIndex && phase !== "reading" && phase !== "question" && phase !== "ready")
                    ? "done"
                    : index === unitIndex
                      ? "current"
                      : ""
                }
              />
            ))}
          </div>
        )}
        {supports.points && (
          <p className="star-count" aria-label={`${totalPoints + points} stars`}>
            <span aria-hidden="true">⭐</span> {totalPoints + points}
          </p>
        )}
      </div>
      <div
        className="story-progress-track"
        role="progressbar"
        aria-label="Story progress"
        aria-valuemin={0}
        aria-valuemax={units.length}
        aria-valuenow={unitIndex + (phase === "feedback" ? 1 : 0)}
      >
        <span
          className="story-progress-fill"
          style={{
            width: `${((unitIndex + (phase === "feedback" || phase === "break" ? 1 : 0)) / units.length) * 100}%`,
          }}
        />
      </div>

      {phase === "ready" ? (
        <div className="session-ready">
          <p>
            {supports.shortParts
              ? "Read one short part, then answer a question."
              : "Read the whole story, then answer the questions."}{" "}
            {supports.pacer && "A green highlight will help you keep a steady pace."}
          </p>
          <button className="quiz-submit big-start" type="button" onClick={startSession}>
            <span aria-hidden="true">▶</span> Start reading
          </button>
        </div>
      ) : (
        <>
          <Passage
            layout={layout}
            passageIndexes={unitQuestions}
            supports={supports}
            illustrations={story.illustrations}
            grade={grade}
            showPictures={supports.pictures && story.source !== "own"}
            activeWord={activeWord}
            pacerChunk={pacerChunk}
          />

          {phase === "reading" && (
            <div className="reading-tools">
              {supports.readAloud && (
                <>
                  <button className="tool-button read-aloud-button" type="button" onClick={speak}>
                    {isSpeaking ? "⏹ Stop" : "🎧 Read to me"}
                  </button>
                  <label className="reading-speed-control">
                    <span>Voice speed {speechRate.toFixed(1)}×</span>
                    <input
                      type="range"
                      min="0.6"
                      max="1.2"
                      step="0.1"
                      value={speechRate}
                      onChange={(event) => setSpeechRate(Number(event.target.value))}
                    />
                  </label>
                </>
              )}
              {supports.pacer && (
                <div className="pacer-controls" role="group" aria-label="Pacing guide">
                  <button
                    className="tool-button"
                    type="button"
                    aria-label="Slower"
                    onClick={() => setPacerWpm((wpm) => Math.max(20, Math.round(wpm * 0.9)))}
                  >
                    <span aria-hidden="true">🐢</span>
                  </button>
                  <button
                    className="tool-button"
                    type="button"
                    onClick={() => {
                      stopSpeech();
                      setPacerRunning((running) => !running);
                    }}
                  >
                    {pacerRunning ? "⏸ Pause" : "▶ Guide"}
                  </button>
                  <button
                    className="tool-button"
                    type="button"
                    aria-label="Faster"
                    onClick={() => setPacerWpm((wpm) => Math.min(400, Math.round(wpm * 1.1)))}
                  >
                    <span aria-hidden="true">🐇</span>
                  </button>
                </div>
              )}
              <button className="quiz-submit done-reading" type="button" onClick={finishReading}>
                {supports.shortParts ? "I read it ✓" : "I finished ✓"}
              </button>
            </div>
          )}
          {speechError && (
            <p className="speech-error" role="status">
              {speechError}
            </p>
          )}

          {showQuestions && (
            <div className="session-questions">
              {unitQuestions.map((index) => {
                const question = questions[index];
                const reveal = phase !== "question" && usesFeedback;
                return (
                  <fieldset
                    className="quiz-question"
                    key={index}
                    disabled={phase !== "question"}
                  >
                    <legend>
                      {!supports.shortParts && `${index + 1}. `}
                      {question.question}
                    </legend>
                    {question.prompt && <p className="maze-prompt">{question.prompt}</p>}
                    <div className="quiz-options">
                      {question.options.map((option, optionIndex) => {
                        const selected = answers[index] === optionIndex;
                        const resultClass = reveal
                          ? optionIndex === question.answer
                            ? " correct"
                            : selected
                              ? " incorrect"
                              : ""
                          : "";
                        return (
                          <label className={`quiz-option${resultClass}`} key={option}>
                            <input
                              type="radio"
                              name={`q-${index}`}
                              checked={selected}
                              onChange={() =>
                                setAnswers((current) => ({ ...current, [index]: optionIndex }))
                              }
                            />
                            <span>{option}</span>
                          </label>
                        );
                      })}
                    </div>
                  </fieldset>
                );
              })}

              {supports.focusCheck && (
                <fieldset className="focus-check" disabled={phase !== "question"}>
                  <legend>Was your mind on the story while you read?</legend>
                  <div className="focus-options">
                    {FOCUS_OPTIONS.map((option) => (
                      <label
                        key={option.id}
                        className={`focus-option${focusAnswer === option.id ? " selected" : ""}`}
                      >
                        <input
                          type="radio"
                          name="focus-check"
                          checked={focusAnswer === option.id}
                          onChange={() => setFocusAnswer(option.id)}
                        />
                        <span aria-hidden="true">{option.icon}</span> {option.label}
                      </label>
                    ))}
                  </div>
                </fieldset>
              )}

              {phase === "question" ? (
                <button
                  className="quiz-submit"
                  type="button"
                  disabled={!canCheck}
                  onClick={checkAnswers}
                >
                  {supports.shortParts ? "Check answer" : "Check answers"}
                </button>
              ) : (
                <>
                  {usesFeedback ? (
                    <div
                      className={`score-feedback ${unitCorrect ? "points-correct" : "points-wrong"}`}
                      role="status"
                    >
                      <span className="score-gain">+{lastPoints} ⭐</span>
                      <span className="score-feedback-copy">
                        <strong>{unitCorrect ? "You got it!" : "Good try!"}</strong>
                        <span>
                          {unitCorrect
                            ? "Nice reading."
                            : "The right answer is highlighted in green."}
                        </span>
                      </span>
                    </div>
                  ) : (
                    <p className="answer-saved" role="status">Answer saved.</p>
                  )}
                  {supports.focusCheck && focusAnswer === "no" && (
                    <p className="focus-tip">
                      That’s okay — noticing is the first step. Try pointing at each phrase as you read the next part.
                    </p>
                  )}
                  <button
                    className="quiz-submit"
                    type="button"
                    disabled={phase === "break"}
                    onClick={goNext}
                  >
                    {isLastUnit ? "Finish" : "Next part"}
                  </button>
                </>
              )}
            </div>
          )}
        </>
      )}

      {phase === "break" && (
        <div className="movement-break-overlay">
          <section
            className="movement-break-card"
            role="dialog"
            aria-modal="true"
            aria-labelledby="movement-break-title"
          >
            <span className="movement-break-icon" aria-hidden="true">🤸</span>
            <h2 id="movement-break-title">Movement break</h2>
            <p>{breakPrompt}</p>
            <p className="break-countdown" aria-live="polite">
              {breakSeconds > 0 ? `${breakSeconds} seconds` : "Ready when you are!"}
            </p>
            <button className="quiz-submit" type="button" onClick={advance} autoFocus>
              I’m ready
            </button>
          </section>
        </div>
      )}
    </section>
  );
}
