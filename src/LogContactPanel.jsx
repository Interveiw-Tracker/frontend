import { useRef, useState } from "react";
import { CHANNELS, SOURCES, WORK_MODES } from "./choices.js";
import { newCompany, newRound, toPayload } from "./drafts.js";
import { Field, Select } from "./fields.jsx";
import { appendText, JD_FILE_TYPES, readJobDescription } from "./readJobDescription.js";
import RoundFields from "./RoundFields.jsx";
import { followChannel, STATUSES } from "./statuses.js";
import Panel from "./Panel.jsx";

export default function LogContactPanel({ onSave, onClose, toast }) {
  const nameInput = useRef();
  const saving = useRef(false);
  const [draft, setDraft] = useState(newCompany);
  const [nameMissing, setNameMissing] = useState(false);
  const [fileMessage, setFileMessage] = useState("The text from the file is added to the box above.");

  const set = (key, value) => setDraft((current) => ({ ...current, [key]: value }));
  const setRound = (index, key, value) =>
    setDraft((current) => ({
      ...current,
      rounds: current.rounds.map((round, i) => (i === index ? { ...round, [key]: value } : round)),
    }));
  const bind = (key) => ({ id: `f-${key}`, value: draft[key], onChange: (value) => set(key, value) });

  // If the panel closes while a file is being read, these updates are dropped with it.
  const addFile = async (file) => {
    if (!file) return;
    setFileMessage(`Reading ${file.name}…`);
    try {
      const text = await readJobDescription(file);
      if (!text) {
        setFileMessage("No text found in this file. It may be a scanned image, so paste the text instead.");
        return;
      }
      setDraft((current) => ({ ...current, jd_text: appendText(current.jd_text, text) }));
      setFileMessage(`Added the text from ${file.name}. Press Save to keep it.`);
    } catch {
      setFileMessage("Could not read this file. Use a PDF, .docx or text file, or paste the text.");
    }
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
    <Panel title="Log a recruiter contact" onClose={onClose} toast={toast} busy={saving}>
      {(close) => (
        <form onSubmit={submit}>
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
            <Select
              label="Contacted via"
              options={CHANNELS}
              {...bind("contacted_via")}
              onChange={(channel) =>
                setDraft((current) => ({ ...current, contacted_via: channel, status: followChannel(current.status, channel) }))
              }
            />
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
            <div className="full">
              <label htmlFor="jdfile">Or upload it (PDF, Word .docx or text file)</label>
              <input id="jdfile" type="file" accept={JD_FILE_TYPES} onChange={(event) => addFile(event.target.files[0])} />
              <div className="mute" role="status">{fileMessage}</div>
            </div>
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
              onRemove={() => set("rounds", draft.rounds.filter((_, i) => i !== index))}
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
      )}
    </Panel>
  );
}
