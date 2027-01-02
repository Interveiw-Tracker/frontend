import { useRef, useState } from "react";
import { RESULTS, ROUND_TYPES } from "./choices.js";
import { blanksToNull, newRound } from "./drafts.js";
import EditableField from "./EditableField.jsx";
import Panel from "./Panel.jsx";
import RemoveButton from "./RemoveButton.jsx";

const FIELDS = [
  ["round_type", "Round", { options: ROUND_TYPES }],
  ["result", "Feedback", { options: RESULTS }],
  ["round_date", "Date", { type: "date" }],
  ["round_time", "Time", { type: "time" }],
  ["interviewer", "Interviewer"],
  ["venue", "Meeting link or venue"],
  ["questions_asked", "Questions asked", { type: "area" }],
  ["feedback", "Notes", { type: "area" }],
  ["topics_to_revise", "Topics to revise", { type: "area" }],
];

// A new round is saved by its Save button.
export function AddRoundModal({ onSave, onClose, toast }) {
  const saving = useRef(false);
  const [round, setRound] = useState(newRound);

  const submit = async (event) => {
    event.preventDefault();
    if (saving.current) return;
    saving.current = true;
    const saved = await onSave(blanksToNull(round));
    saving.current = false;
    if (saved) onClose();
  };

  return (
    <Panel title="Add interview round" className="modal" onClose={onClose} toast={toast} busy={saving}>
      {(close) => (
        <form onSubmit={submit}>
          <div className="fields">
            {FIELDS.map(([key, label, extra]) => (
              <EditableField
                key={key}
                id={`n-${key}`}
                label={label}
                value={round[key]}
                onChange={(value) => setRound((current) => ({ ...current, [key]: value }))}
                onFinish={() => {}}
                required={key === "round_date"}
                {...extra}
              />
            ))}
          </div>
          <div className="actions">
            <button className="btn primary">Save round</button>
            <button type="button" className="btn" onClick={close}>Cancel</button>
          </div>
        </form>
      )}
    </Panel>
  );
}

// A saved round saves as it is typed, like the rest of the company page, so closing loses nothing.
export function EditRoundModal({ companyId, round, editor, onClose, toast }) {
  const busy = useRef(false);
  return (
    <Panel title="Interview round" className="modal" onClose={onClose} toast={toast} busy={busy} savesAsTyped>
      {(close) => (
        <form onSubmit={(event) => event.preventDefault()}>
          <div className="fields">
            {FIELDS.map(([key, label, extra]) => (
              <EditableField
                key={key}
                id={`d-${round.id}-${key}`}
                label={label}
                value={round[key]}
                onChange={(value) => editor.setRoundField(companyId, round.id, key, value)}
                onFinish={() => editor.finishRoundField(round.id, key)}
                {...extra}
              />
            ))}
          </div>
          <div className="actions">
            <button type="button" className="btn primary" onClick={close}>Done</button>
            <RemoveButton
              label="Remove round"
              confirmLabel="Press again to remove"
              onRemove={() => editor.removeRound(companyId, round.id)}
            />
          </div>
        </form>
      )}
    </Panel>
  );
}
