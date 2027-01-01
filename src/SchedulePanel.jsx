import { useRef, useState } from "react";
import { ROUND_TYPES } from "./choices.js";
import { blanksToNull } from "./drafts.js";
import { Field, Select } from "./fields.jsx";
import Panel from "./Panel.jsx";

export default function SchedulePanel({ companies, companyId, onSave, onClose, toast }) {
  const saving = useRef(false);
  const [chosen, setChosen] = useState(companyId ?? "");
  const [round, setRound] = useState({ round_type: ROUND_TYPES[0], round_date: "", round_time: "", interviewer: "", venue: "" });
  const bind = (key) => ({
    id: `p-${key}`,
    value: round[key],
    onChange: (value) => setRound((current) => ({ ...current, [key]: value })),
  });

  const submit = async (event) => {
    event.preventDefault();
    const company = companies.find((candidate) => candidate.id === Number(chosen));
    if (!company || !round.round_date || saving.current) return;
    saving.current = true;
    await onSave(company, blanksToNull(round));
    saving.current = false;
  };

  return (
    <Panel title="Schedule interview" onClose={onClose} toast={toast} busy={saving}>
      {(close) =>
        companies.length === 0 ? (
          <>
            <p>Log a recruiter contact first, then schedule its interview here.</p>
            <button type="button" className="btn" onClick={close}>Close</button>
          </>
        ) : (
          <form onSubmit={submit}>
            <div className="grid">
              <div className="full">
                <label htmlFor="p-company">Company</label>
                <select id="p-company" value={chosen} onChange={(event) => setChosen(event.target.value)} required>
                  <option value="">Choose a saved company</option>
                  {companies.map((company) => (
                    <option key={company.id} value={company.id}>
                      {company.name}
                      {company.recruiter_name ? ` (${company.recruiter_name})` : ""}
                    </option>
                  ))}
                </select>
              </div>
              <Select label="Round" options={ROUND_TYPES} {...bind("round_type")} />
              <Field label="Date" type="date" required {...bind("round_date")} />
              <Field label="Time" type="time" {...bind("round_time")} />
              <Field label="Interviewer" {...bind("interviewer")} />
              <Field label="Meeting link or venue" full {...bind("venue")} />
            </div>
            <div className="actions">
              <button className="btn primary">Save interview</button>
              <button type="button" className="btn" onClick={close}>Cancel</button>
            </div>
          </form>
        )
      }
    </Panel>
  );
}
