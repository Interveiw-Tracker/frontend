import { useEffect, useRef, useState } from "react";
import { CHANNELS, SOURCES, WORK_MODES } from "./choices.js";
import { newCompany, newRound, toPayload } from "./drafts.js";
import { Field, Select } from "./fields.jsx";
import RoundFields from "./RoundFields.jsx";
import { STATUS_COLOURS } from "./statuses.js";
import Toast from "./Toast.jsx";

const STATUSES = Object.keys(STATUS_COLOURS);

// Mounted only while open, so closing it discards everything typed.
export default function LogContactPanel({ onSave, onClose, toast }) {
  const dialog = useRef();
  const nameInput = useRef();
  const saving = useRef(false);
  const [draft, setDraft] = useState(newCompany);
  const [nameMissing, setNameMissing] = useState(false);

  useEffect(() => {
    dialog.current.showModal();
  }, []);

  const set = (key, value) => setDraft((current) => ({ ...current, [key]: value }));
  const setRound = (index, key, value) =>
    setDraft((current) => ({
      ...current,
      rounds: current.rounds.map((round, i) => (i === index ? { ...round, [key]: value } : round)),
    }));
  const bind = (key) => ({ id: `f-${key}`, value: draft[key], onChange: (value) => set(key, value) });

  // Closing waits for a save in progress, so a failure can never lose what was typed.
  const close = () => {
    if (!saving.current) onClose();
  };

  const submit = async (event) => {
    event.preventDefault();
    if (!draft.name.trim()) {
      set("name", ""); // Spaces would hide the prompt.
      setNameMissing(true);
      nameInput.current.focus();
      return;
    }
    if (saving.current) return;
    saving.current = true;
    await onSave(toPayload(draft));
    saving.current = false;
  };

  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      onCancel={(event) => saving.current && event.preventDefault()}
    >
      {/* A modal dialog covers the page, so messages have to be shown inside it. */}
      <Toast {...toast} />
      <form onSubmit={submit}>
        <button type="button" className="x" aria-label="Close" onClick={close}>✕</button>
        <h2>Log a recruiter contact</h2>
        <div className="grid">
          <div>
            <label htmlFor="f-name">Company name</label>
            <input
              id="f-name"
              ref={nameInput}
              value={draft.name}
              placeholder={nameMissing ? "Enter the company name to save" : undefined}
              onChange={(event) => set("name", event.target.value)}
            />
          </div>
          <Field label="Recruiter name" {...bind("recruiter_name")} />
          <Select label="Contacted via" options={CHANNELS} {...bind("contacted_via")} />
          <Field label="Phone number" type="tel" {...bind("phone")} />
          <Field label="Email or LinkedIn profile" full {...bind("email")} />
          <Field label="Salary discussed (e.g. 12-14 LPA)" {...bind("salary_discussed")} />
          <Field label="Company location" {...bind("location")} />
          <Field label="Contacted on" type="date" {...bind("contacted_on")} />
          <Field label="Tentative date" type="date" {...bind("tentative_date")} />
          <label className="check full">
            <input
              type="checkbox"
              checked={draft.will_get_back}
              onChange={(event) => set("will_get_back", event.target.checked)}
            />
            They will get back later
          </label>
          <Field label="What we discussed" type="area" full {...bind("discussion_notes")} />
          <Field label="Job description (paste or type)" type="area" rows={8} full {...bind("jd_text")} />
        </div>
        <details>
          <summary>More details (role, status, CTC)</summary>
          <div className="grid">
            <Field label="Role" {...bind("role")} />
            <Select label="Status" options={STATUSES} {...bind("status")} />
            <Select label="Work mode" options={WORK_MODES} {...bind("work_mode")} />
            <Select label="Source" options={SOURCES} {...bind("source")} />
            <Field label="Current CTC (LPA)" type="number" step="any" min="0" {...bind("current_ctc")} />
            <Field label="Expected CTC (LPA)" type="number" step="any" min="0" {...bind("expected_ctc")} />
            <Field label="Offered CTC (LPA)" type="number" step="any" min="0" {...bind("offered_ctc")} />
            <Field label="Next action" {...bind("next_action")} />
            <Field label="JD link" type="url" full {...bind("jd_link")} />
          </div>
        </details>
        <h3>Interview rounds</h3>
        {draft.rounds.map((round, index) => (
          <RoundFields
            key={index}
            number={index + 1}
            round={round}
            onChange={(key, value) => setRound(index, key, value)}
          />
        ))}
        <p>
          <button type="button" className="btn" onClick={() => set("rounds", [...draft.rounds, newRound()])}>
            Add round
          </button>
        </p>
        <div className="actions">
          <button className="btn primary">Save</button>
          <button type="button" className="btn" onClick={close}>Cancel</button>
        </div>
      </form>
    </dialog>
  );
}
