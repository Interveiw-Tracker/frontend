import { RESULT_COLOURS } from "./choices.js";
import { formatDate } from "./format.js";

// By date and time; a round without a date goes last. Equal ones keep the order they were added in.
const when = (round) => `${round.round_date || "9999"} ${round.round_time || ""}`;

// The rounds from left to right. Pressing one opens it.
export default function RoundTimeline({ rounds, onOpen }) {
  const ordered = [...rounds].sort((a, b) => when(a).localeCompare(when(b)));
  return (
    <ol className="timeline">
      {ordered.map((round) => (
        <li key={round.id} style={{ "--c": RESULT_COLOURS[round.result] }}>
          <button type="button" onClick={() => onOpen(round.id)}>
            <b>{round.round_type}</b>
            <span className="pill">{round.result}</span>
            <span className="mute">
              {[round.round_date ? formatDate(round.round_date) : "No date", round.interviewer].filter(Boolean).join(" · ")}
            </span>
            {round.feedback && <span className="notes">{round.feedback}</span>}
          </button>
        </li>
      ))}
    </ol>
  );
}
