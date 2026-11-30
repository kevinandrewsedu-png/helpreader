import { CitationLinks } from "./EvidenceNote.jsx";
import {
  CITATIONS,
  COMFORT_SETTINGS,
  MEASURES,
  NOT_INCLUDED,
  SUPPORTS,
  doiUrl,
} from "./evidence.js";

function EvidenceList({ items, className }) {
  return (
    <ul className={`evidence-list ${className || ""}`}>
      {items.map((item) => (
        <li key={item.label}>
          <strong>
            {item.icon && <span aria-hidden="true">{item.icon} </span>}
            {item.label}
          </strong>
          <p>
            {item.finding} <CitationLinks ids={item.citations} />
          </p>
        </li>
      ))}
    </ul>
  );
}

export default function EvidencePage() {
  const supported = SUPPORTS.filter((item) => item.strength === "supported");
  const comfort = [
    ...SUPPORTS.filter((item) => item.strength === "comfort"),
    ...COMFORT_SETTINGS,
  ];
  return (
    <section className="evidence-page" aria-labelledby="evidence-heading">
      <h1 id="evidence-heading">Why HelpReader works this way</h1>
      <p className="progress-intro">
        Each feature is linked to published research. HelpReader is a practice tool, not a
        diagnosis or treatment.
      </p>

      <h2>How we measure progress</h2>
      <EvidenceList items={MEASURES} />

      <h2>Supports backed by research</h2>
      <EvidenceList items={supported} className="supported" />

      <h2>Comfort choices (no proven speed benefit)</h2>
      <EvidenceList items={comfort} className="comfort" />

      <h2>What we left out on purpose</h2>
      <EvidenceList items={NOT_INCLUDED} className="excluded" />

      <h2>Who is it for?</h2>
      <p>
        HelpReader was designed with readers who have ADHD, dyslexia, or other reading
        difficulties in mind, but it does not ask for, record, or need a diagnosis, and the
        child-facing screens never use these labels. Any reader can use the same supports.
        Reading difficulties and ADHD — especially inattention — often occur together, which
        is why the app combines reading supports with attention supports.{" "}
        <CitationLinks ids={["willcutt2000"]} />
      </p>

      <h2>References</h2>
      <ol className="reference-list">
        {Object.entries(CITATIONS)
          .sort(([, left], [, right]) => left.full.localeCompare(right.full))
          .map(([id, citation]) => (
            <li key={id}>
              {citation.full}{" "}
              <a href={doiUrl(citation.doi)} target="_blank" rel="noreferrer">
                doi:{citation.doi}
              </a>
            </li>
          ))}
      </ol>
    </section>
  );
}
