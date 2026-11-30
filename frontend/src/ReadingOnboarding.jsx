import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { PRESETS } from "./evidence.js";

const QUESTIONS = [
  {
    id: "listen",
    text: "Does hearing a story help you understand it?",
    preset: "listen",
  },
  {
    id: "lose",
    text: "Do you lose your place or skip lines when you read?",
    preset: "pace",
  },
  {
    id: "wander",
    text: "Does your mind wander or do you get fidgety while reading?",
    preset: "focus",
  },
];

const TUTORIAL_STEPS = [
  {
    icon: "▶️",
    title: "Tap Start reading",
    description: "Your story is right here. Read one part, then tap “I read it ✓”.",
  },
  {
    icon: "⭐",
    title: "Answer the question",
    description: "Pick the answer you think is right. Every story fills up your stars!",
  },
  {
    icon: "🧰",
    title: "Use your helpers",
    description:
      "Tap “My helpers” to hear the story, make words bigger, or try a different style.",
  },
  {
    icon: "🔒",
    title: "Grown-ups",
    description:
      "Parents and teachers can tap “Grown-ups” to see progress and the research behind each helper.",
  },
];

export function ModeQuestionnaire() {
  const [answers, setAnswers] = useState({});
  const navigate = useNavigate();
  const answered = QUESTIONS.every((question) => answers[question.id] !== undefined);
  const yesPresets = QUESTIONS.filter((question) => answers[question.id]).map(
    (question) => question.preset
  );
  const suggested = yesPresets.includes("focus")
    ? "focus"
    : yesPresets.includes("pace")
      ? "pace"
      : yesPresets.includes("listen")
        ? "listen"
        : "pace";
  const suggestedPreset = PRESETS.find((preset) => preset.id === suggested);

  return (
    <main className="welcome-card questionnaire-card">
      <Link className="questionnaire-back" to="/">
        <span aria-hidden="true">←</span> Back
      </Link>
      <p className="eyebrow">LET’S FIND A GOOD START</p>
      <h1>Three quick questions</h1>
      <p className="questionnaire-intro">
        There are no wrong answers. You can change your supports anytime.
      </p>
      {QUESTIONS.map((question) => (
        <fieldset className="yes-no-question" key={question.id}>
          <legend>{question.text}</legend>
          {[
            { value: true, label: "Yes" },
            { value: false, label: "Not really" },
          ].map((option) => (
            <label
              key={option.label}
              className={`mode-choice${answers[question.id] === option.value ? " selected" : ""}`}
            >
              <input
                type="radio"
                name={question.id}
                checked={answers[question.id] === option.value}
                onChange={() =>
                  setAnswers((current) => ({ ...current, [question.id]: option.value }))
                }
              />
              <span className="mode-choice-copy">
                <strong>{option.label}</strong>
              </span>
            </label>
          ))}
        </fieldset>
      ))}
      {answered && (
        <p className="suggestion" role="status">
          Let’s start with <strong>{suggestedPreset.label}</strong>: {suggestedPreset.description}
        </p>
      )}
      <button
        className="quiz-submit questionnaire-continue"
        type="button"
        disabled={!answered}
        onClick={() => navigate(`/home?preset=${suggested}&tutorial=1`)}
      >
        Start reading <span aria-hidden="true">→</span>
      </button>
    </main>
  );
}

export function FeatureTutorial({ onClose }) {
  const [stepIndex, setStepIndex] = useState(0);
  const dialogRef = useRef(null);
  const step = TUTORIAL_STEPS[stepIndex];
  const isLast = stepIndex === TUTORIAL_STEPS.length - 1;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || dialog.open) return undefined;
    dialog.showModal();
    return () => {
      if (dialog.open) dialog.close();
    };
  }, []);

  return (
    <dialog
      className="tutorial-dialog"
      ref={dialogRef}
      aria-labelledby="tutorial-title"
      onCancel={onClose}
    >
      <div className="tutorial-header">
        <p className="tutorial-step-count">
          Step {stepIndex + 1} of {TUTORIAL_STEPS.length}
        </p>
        <button className="tutorial-skip" type="button" onClick={onClose} autoFocus>
          Skip tutorial
        </button>
      </div>
      <div className="tutorial-content" key={stepIndex} aria-live="polite">
        <span className="tutorial-illustration" aria-hidden="true">
          {step.icon}
        </span>
        <h2 id="tutorial-title">{step.title}</h2>
        <p>{step.description}</p>
      </div>
      <div className="tutorial-dots" aria-hidden="true">
        {TUTORIAL_STEPS.map((item, index) => (
          <span className={index === stepIndex ? "active" : ""} key={item.title} />
        ))}
      </div>
      <div className="tutorial-actions">
        <button
          className="quiz-reset"
          type="button"
          disabled={stepIndex === 0}
          onClick={() => setStepIndex((current) => current - 1)}
        >
          Back
        </button>
        <button
          className="quiz-submit"
          type="button"
          onClick={() => (isLast ? onClose() : setStepIndex((current) => current + 1))}
        >
          {isLast ? "Let's read!" : "Next →"}
        </button>
      </div>
    </dialog>
  );
}
