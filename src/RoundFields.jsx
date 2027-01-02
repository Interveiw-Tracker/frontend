import { RESULTS, ROUND_TYPES } from "./choices.js";
import { Field, Select } from "./fields.jsx";

export default function RoundFields({ number, round, onChange, onRemove }) {
  const bind = (key) => ({ id: `r${number}-${key}`, value: round[key], onChange: (value) => onChange(key, value) });
  return (
    <fieldset>
      <legend>Round {number}</legend>
      <div className="grid">
        <Select label="Round" options={ROUND_TYPES} {...bind("round_type")} />
        <Select label="Result" options={RESULTS} {...bind("result")} />
        <Field label="Date" type="date" {...bind("round_date")} />
        <Field label="Time" type="time" {...bind("round_time")} />
        <Field label="Interviewer" {...bind("interviewer")} />
        <Field label="Meeting link or venue" {...bind("venue")} />
        <Field label="Questions asked" type="area" rows={2} full {...bind("questions_asked")} />
        <Field label="Feedback" type="area" rows={2} full {...bind("feedback")} />
        <Field label="Topics to revise" type="area" rows={2} full {...bind("topics_to_revise")} />
      </div>
      <p>
        <button type="button" className="btn" onClick={onRemove}>Remove round {number}</button>
      </p>
    </fieldset>
  );
}
