import { useState } from "react";
import { CitationLinks } from "./EvidenceNote.jsx";
import DeviceCheck from "./DeviceCheck.jsx";
import { PRESETS } from "./evidence.js";
import { assignStories, libraryFor, matchedPool, poolSummary } from "./lib/library.js";
import {
  GRADES,
  ORF_SPRING_50TH,
  makeConditionSchedule,
  median,
  summarizeByCondition,
} from "./lib/reading.js";

const MIN_SESSIONS_PER_CONDITION = 2;

function TrendChart({ sessions, series, title, id }) {
  const recent = sessions.slice(-15);
  const values = recent.flatMap((session) =>
    series.map((line) => session[line.key]).filter(Number.isFinite)
  );
  if (!values.length) {
    return (
      <section className="accuracy-chart-card" aria-labelledby={`${id}-h`}>
        <h2 id={`${id}-h`}>{title}</h2>
        <p className="chart-empty-state">
          Read a story on your own (not only with read-aloud) to see your speed here.
        </p>
      </section>
    );
  }
  const max = Math.max(20, Math.ceil((Math.max(...values) * 1.15) / 10) * 10);
  const xFor = (index) =>
    recent.length === 1 ? 376 : 54 + (index / (recent.length - 1)) * 644;
  const yFor = (value) => 18 + ((max - value) / max) * 184;
  return (
    <section className="accuracy-chart-card" aria-labelledby={`${id}-h`}>
      <div className="accuracy-chart-heading">
        <h2 id={`${id}-h`}>{title}</h2>
        <span className="chart-legends">
          {series.map((line) => (
            <span className={`chart-legend legend-${line.key}`} key={line.key}>
              <span aria-hidden="true" />
              {line.label}
            </span>
          ))}
        </span>
      </div>
      <svg className="accuracy-chart" viewBox="0 0 720 250" role="img" aria-labelledby={`${id}-t`}>
        <title id={`${id}-t`}>
          {title}:{" "}
          {recent
            .map(
              (session, index) =>
                `session ${index + 1} ${series
                  .map((line) => `${line.label} ${session[line.key] ?? "none"}`)
                  .join(", ")}`
            )
            .join("; ")}
        </title>
        {[0, max / 2, max].map((tick) => (
          <g key={tick}>
            <line x1="54" x2="698" y1={yFor(tick)} y2={yFor(tick)} className="chart-grid-line" />
            <text x="42" y={yFor(tick) + 4} className="chart-axis-label" textAnchor="end">
              {Math.round(tick)}
            </text>
          </g>
        ))}
        {series.map((line) => {
          const points = recent
            .map((session, index) => ({ x: xFor(index), y: session[line.key] }))
            .filter((point) => Number.isFinite(point.y));
          return (
            <g key={line.key} className={`series-${line.key}`}>
              {points.length > 1 && (
                <polyline
                  className="chart-line"
                  points={points.map((point) => `${point.x},${yFor(point.y)}`).join(" ")}
                />
              )}
              {points.map((point, index) => (
                <circle key={index} cx={point.x} cy={yFor(point.y)} r="6" className="chart-point">
                  <title>
                    {line.label}: {point.y}
                  </title>
                </circle>
              ))}
            </g>
          );
        })}
        <text x="376" y="245" className="chart-axis-label" textAnchor="middle">
          Sessions (oldest → newest)
        </text>
      </svg>
    </section>
  );
}

function csvEscape(value) {
  const text = value === null || value === undefined ? "" : String(value);
  return `"${text.replace(/"/g, '""')}"`;
}

function toCsv(sessions) {
  const headers = [
    "participant", "session_number", "date", "condition", "supports", "story", "story_id",
    "story_words", "story_readability_fk", "source", "grade",
    "correct", "total", "comprehension_pct", "wpm", "effective_rate", "words_timed",
    "reading_seconds", "listened_parts", "rushed_parts", "parts", "pacer_wpm", "focus_yes", "focus_partly",
    "focus_no", "breaks", "points", "minutes", "level_decision",
  ];
  const rows = sessions.map((session, index) => [
    session.participant || "", index + 1, session.completedAt, session.presetLabel,
    (session.supports || []).join(" "), session.story, session.storyId, session.storyWords,
    session.storyReadability, session.source, session.grade,
    session.correct, session.total, session.accuracy, session.wpm, session.effectiveRate,
    session.wordsRead, session.readingSeconds, session.listenedParts, session.rushedParts, session.parts,
    session.pacerWpm, session.focus?.yes, session.focus?.partly, session.focus?.no,
    session.breaks, session.points, session.durationMinutes, session.decision,
  ]);
  return [headers, ...rows].map((row) => row.map(csvEscape).join(",")).join("\r\n");
}

function StudySetup({ study, defaultGrade, onStartStudy, onEndStudy }) {
  const [participant, setParticipant] = useState("");
  const [conditions, setConditions] = useState(PRESETS.map((preset) => preset.id));
  const [blocks, setBlocks] = useState(3);
  const [grade, setGrade] = useState(defaultGrade);
  const available = libraryFor(grade).length;
  const maxBlocks = Math.max(1, Math.floor(available / Math.max(1, conditions.length)));
  const sessionsNeeded = conditions.length * blocks;
  const tooMany = sessionsNeeded > available;
  const pool = conditions.length ? poolSummary(matchedPool(grade, Math.min(sessionsNeeded, available))) : null;

  if (study) {
    const done = Math.min(study.position, study.schedule.length);
    return (
      <section className="study-setup" aria-labelledby="study-heading">
        <h2 id="study-heading">Study in progress</h2>
        <p>
          Participant <strong>{study.participant}</strong> · Grade {study.grade ?? "?"} ·{" "}
          {done} of {study.schedule.length} sessions done.
          Supports are assigned automatically in a random, balanced order, and results are hidden from the reader.
        </p>
        <button className="quiz-reset danger-button" type="button" onClick={onEndStudy}>
          End study mode
        </button>
      </section>
    );
  }

  const canStart = participant.trim() && conditions.length >= 2 && !tooMany;
  return (
    <section className="study-setup" aria-labelledby="study-heading">
      <h2 id="study-heading">Run a science-fair study</h2>
      <p>
        Compare supports fairly: each reader tries every condition in a random, balanced
        order (alternating-treatments design). <CitationLinks ids={["kratochwill2013"]} />
      </p>
      <p className="study-warning">
        Before testing anyone, get IRB approval, written parent permission, and the
        child’s agreement (ISEF human-participant rules). Use a code like “P01”, never a name.
      </p>
      <div className="study-form">
        <label>
          <span>Participant code</span>
          <input
            value={participant}
            maxLength={12}
            onChange={(event) => setParticipant(event.target.value.replace(/[^A-Za-z0-9-]/g, ""))}
            placeholder="P01"
          />
        </label>
        <label>
          <span>Reading level (held constant for the whole study)</span>
          <select value={grade} onChange={(event) => setGrade(event.target.value)}>
            {GRADES.map((item) => (
              <option key={item} value={item}>
                Grade {item}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span>Rounds (each condition once per round, max {maxBlocks})</span>
          <input
            type="number"
            min="1"
            max={maxBlocks}
            value={blocks}
            onChange={(event) =>
              setBlocks(Math.min(maxBlocks, Math.max(1, Number(event.target.value) || 1)))
            }
          />
        </label>
        <fieldset>
          <legend>Conditions to compare</legend>
          {PRESETS.map((preset) => (
            <label key={preset.id} className="study-condition">
              <input
                type="checkbox"
                checked={conditions.includes(preset.id)}
                onChange={(event) =>
                  setConditions((current) =>
                    event.target.checked
                      ? [...current, preset.id]
                      : current.filter((id) => id !== preset.id)
                  )
                }
              />
              <strong>{preset.label}</strong> — {preset.description}
            </label>
          ))}
        </fieldset>
      </div>
      {pool && !tooMany && (
        <p className="study-pool-note">
          Each session uses a different story. The {pool.count} grade-{grade} stories chosen are{" "}
          {pool.minWords}–{pool.maxWords} words long (readability grade {pool.minFk}–{pool.maxFk}),
          and each condition gets a balanced mix of easier and harder stories.
        </p>
      )}
      {tooMany && (
        <p className="study-warning" role="alert">
          Grade {grade} has {available} stories, but {sessionsNeeded} sessions need {sessionsNeeded}{" "}
          different stories. Use fewer rounds or conditions.
        </p>
      )}
      <button
        className="quiz-submit"
        type="button"
        disabled={!canStart}
        onClick={() => {
          const schedule = makeConditionSchedule(conditions, blocks);
          onStartStudy({
            participant: participant.trim(),
            grade,
            schedule,
            stories: assignStories(schedule, grade),
            position: 0,
            startedAt: new Date().toISOString(),
          });
        }}
      >
        Start study ({conditions.length * blocks} sessions)
      </button>
    </section>
  );
}

export default function ReadingLab({
  sessions,
  mastery,
  study,
  storageError,
  onClearData,
  onStartStudy,
  onEndStudy,
}) {
  const [copyStatus, setCopyStatus] = useState("");
  const [csvFallback, setCsvFallback] = useState("");

  const timed = sessions.filter((session) => Number.isFinite(session.wpm));
  const recentTimed = timed.slice(-5);
  const totalCorrect = sessions.reduce((sum, session) => sum + session.correct, 0);
  const totalQuestions = sessions.reduce((sum, session) => sum + session.total, 0);
  const comprehension = totalQuestions ? Math.round((totalCorrect / totalQuestions) * 100) : null;
  const recentWpm = median(recentTimed.map((session) => session.wpm));
  const recentEffective = median(recentTimed.map((session) => session.effectiveRate));
  const stars = sessions.reduce((sum, session) => sum + (session.points || 0), 0);
  const comparison = summarizeByCondition(timed);
  const ready = comparison.filter((row) => row.count >= MIN_SESSIONS_PER_CONDITION);
  const best = ready.length >= 2 ? ready[0] : null;
  const baseline = ready.find((row) => row.key === "plain");
  const norm = ORF_SPRING_50TH[mastery.level];

  const copyCsv = async () => {
    const csv = toCsv(sessions);
    try {
      await navigator.clipboard.writeText(csv);
      setCsvFallback("");
      setCopyStatus("CSV copied. Paste it into Google Sheets or Excel.");
    } catch {
      setCsvFallback(csv);
      setCopyStatus("Could not copy automatically. Select and copy the text below.");
    }
  };

  const downloadCsv = () => {
    const blob = new Blob([toCsv(sessions)], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `helpreader-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="progress-overview" aria-labelledby="lab-heading">
      <h1 id="lab-heading">Reading Lab</h1>
      <p className="progress-intro">
        Your personal experiment: which supports help <em>you</em> read faster while still
        understanding? Everything stays on this device.
      </p>
      {storageError && <p className="progress-storage-error" role="alert">{storageError}</p>}

      <div className="progress-metrics">
        <article className="progress-metric">
          <span>Effective rate (recent)</span>
          <strong>{recentEffective ?? "—"}</strong>
          <small>words/min × understanding</small>
        </article>
        <article className="progress-metric">
          <span>Reading speed (recent)</span>
          <strong>{recentWpm ?? "—"}</strong>
          <small>words per minute</small>
        </article>
        <article className="progress-metric">
          <span>Understanding</span>
          <strong>{comprehension === null ? "—" : `${comprehension}%`}</strong>
          <small>all questions</small>
        </article>
        <article className="progress-metric">
          <span>Reading level</span>
          <strong>Grade {mastery.level}</strong>
          <small>changes with accuracy</small>
        </article>
        <article className="progress-metric">
          <span>Stars</span>
          <strong>{stars}</strong>
          <small>{sessions.length} sessions</small>
        </article>
      </div>

      <section className="lab-insight" aria-live="polite">
        <h2>What helps me most?</h2>
        {best ? (
          <p>
            So far, <strong>{best.label}</strong> gives your best effective rate ({best.effectiveRate}).
            {baseline && best.key !== "plain" && baseline.effectiveRate
              ? ` That is ${Math.round(((best.effectiveRate - baseline.effectiveRate) / baseline.effectiveRate) * 100)}% higher than plain text.`
              : ""}{" "}
            Keep testing — results get more trustworthy with more sessions.
          </p>
        ) : (
          <p>
            Try at least two setups, {MIN_SESSIONS_PER_CONDITION} times each, and HelpReader
            will show which one works best for you.
          </p>
        )}
        {comparison.length > 0 && (
          <div className="table-scroll">
            <table className="session-history-table comparison-table">
              <thead>
                <tr>
                  <th scope="col">Setup</th>
                  <th scope="col">Sessions</th>
                  <th scope="col">Speed (wpm)</th>
                  <th scope="col">Understanding</th>
                  <th scope="col">Effective rate</th>
                </tr>
              </thead>
              <tbody>
                {comparison.map((row) => (
                  <tr key={row.key} className={best?.key === row.key ? "best-row" : undefined}>
                    <td>{row.label}</td>
                    <td>{row.count}</td>
                    <td>{row.wpm ?? "—"}</td>
                    <td>{row.comprehension}%</td>
                    <td>
                      <strong>{row.effectiveRate ?? "—"}</strong>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {norm && (
          <p className="norm-note">
            For reference, a typical spring grade-{mastery.level} reader reads aloud about{" "}
            {norm} words correct per minute (<CitationLinks ids={["hasbrouck2006"]} />). HelpReader
            times silent, self-paced reading, so compare with your own past scores first.
          </p>
        )}
      </section>

      <div className="progress-charts">
        <TrendChart
          sessions={timed}
          id="speed-chart"
          title="Speed and effective rate"
          series={[
            { key: "wpm", label: "Words per minute" },
            { key: "effectiveRate", label: "Effective rate" },
          ]}
        />
        <TrendChart
          sessions={sessions}
          id="accuracy-chart"
          title="Understanding (%)"
          series={[{ key: "accuracy", label: "Understanding %" }]}
        />
      </div>

      <section className="session-history" aria-labelledby="history-heading">
        <div className="session-history-heading">
          <h2 id="history-heading">Session history</h2>
          <div className="progress-actions">
            <button className="quiz-reset" type="button" onClick={downloadCsv} disabled={!sessions.length}>
              Download CSV
            </button>
            <button className="quiz-reset" type="button" onClick={copyCsv} disabled={!sessions.length}>
              Copy CSV
            </button>
            <button className="quiz-reset danger-button" type="button" onClick={onClearData}>
              Clear my data
            </button>
          </div>
        </div>
        {copyStatus && <p className="progress-storage-error" role="status">{copyStatus}</p>}
        {csvFallback && (
          <label className="csv-fallback">
            <span>CSV data</span>
            <textarea readOnly value={csvFallback} rows={6} />
          </label>
        )}
        {sessions.length === 0 ? (
          <p className="chart-empty-state">No sessions yet. Read a story to start your lab!</p>
        ) : (
          <div className="table-scroll">
            <table className="session-history-table">
              <thead>
                <tr>
                  <th scope="col">Date</th>
                  <th scope="col">Setup</th>
                  <th scope="col">Story</th>
                  <th scope="col">Grade</th>
                  <th scope="col">Correct</th>
                  <th scope="col">WPM</th>
                  <th scope="col">Effective</th>
                  <th scope="col">Focus (yes/partly/no)</th>
                  <th scope="col">Level decision</th>
                </tr>
              </thead>
              <tbody>
                {[...sessions].reverse().map((session, index) => (
                  <tr key={`${session.completedAt}-${index}`}>
                    <td>{new Date(session.completedAt).toLocaleDateString()}</td>
                    <td>
                      {session.participant && <small>{session.participant} · </small>}
                      {session.presetLabel}
                    </td>
                    <td>{session.story}</td>
                    <td>{session.grade}</td>
                    <td>{session.correct}/{session.total}</td>
                    <td>{session.wpm ?? "—"}</td>
                    <td>{session.effectiveRate ?? "—"}</td>
                    <td>
                      {session.focus
                        ? `${session.focus.yes}/${session.focus.partly}/${session.focus.no}`
                        : "—"}
                    </td>
                    <td>{session.decision}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <DeviceCheck />

      <StudySetup
        study={study}
        defaultGrade={mastery.level}
        onStartStudy={onStartStudy}
        onEndStudy={onEndStudy}
      />
    </section>
  );
}
