import { CITATIONS, doiUrl } from "./evidence.js";

export function CitationLinks({ ids }) {
  if (!ids.length) return null;
  return (
    <span className="citation-links">
      {ids.map((id, index) => (
        <span key={id}>
          {index > 0 && "; "}
          <a href={doiUrl(CITATIONS[id].doi)} target="_blank" rel="noreferrer">
            {CITATIONS[id].short}
          </a>
        </span>
      ))}
    </span>
  );
}

export default function EvidenceNote({ finding, citations }) {
  return (
    <details className="evidence-note">
      <summary>Why?</summary>
      <p>
        {finding} <CitationLinks ids={citations} />
      </p>
    </details>
  );
}
