import { useEffect, useMemo, useRef, useState } from "react";

function makeQuestion() {
  const a = 6 + Math.floor(Math.random() * 4);
  const b = 6 + Math.floor(Math.random() * 4);
  return { a, b, answer: a * b };
}

export default function ParentGate({ onPass, onCancel }) {
  const dialogRef = useRef(null);
  const [question, setQuestion] = useState(makeQuestion);
  const [value, setValue] = useState("");
  const [error, setError] = useState("");
  const label = useMemo(() => `What is ${question.a} × ${question.b}?`, [question]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
    return () => dialog?.open && dialog.close();
  }, []);

  const submit = (event) => {
    event.preventDefault();
    if (Number(value) === question.answer) {
      onPass();
      return;
    }
    setError("Not quite. Here is a new question.");
    setQuestion(makeQuestion());
    setValue("");
  };

  return (
    <dialog
      className="parent-gate"
      ref={dialogRef}
      aria-labelledby="gate-title"
      onCancel={(event) => {
        event.preventDefault();
        onCancel();
      }}
    >
      <form onSubmit={submit}>
        <span className="gate-icon" aria-hidden="true">🔒</span>
        <h2 id="gate-title">Grown-ups only</h2>
        <p>Answer to open settings, the Reading Lab, and the study tools.</p>
        <label className="gate-field">
          <span>{label}</span>
          <input
            inputMode="numeric"
            autoComplete="off"
            autoFocus
            value={value}
            onChange={(event) => setValue(event.target.value.replace(/\D/g, ""))}
          />
        </label>
        {error && (
          <p className="gate-error" role="alert">
            {error}
          </p>
        )}
        <div className="gate-actions">
          <button className="quiz-reset" type="button" onClick={onCancel}>
            Back to reading
          </button>
          <button className="quiz-submit" type="submit" disabled={!value}>
            Open
          </button>
        </div>
      </form>
    </dialog>
  );
}
