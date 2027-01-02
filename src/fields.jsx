import { RESULT_COLOURS } from "./choices.js";
import { STATUS_COLOURS } from "./statuses.js";

const COLOURS = { ...STATUS_COLOURS, ...RESULT_COLOURS };

// A status or result option is given its colour, for the dot beside it in the open list.
export const Options = ({ options }) =>
  options.map((option) => (
    <option key={option} style={COLOURS[option] && { "--c": COLOURS[option] }}>{option}</option>
  ));

// Labelled inputs in the reference design's form layout.
export function Field({ id, label, value, onChange, type = "text", full, rows, ...rest }) {
  const Control = type === "area" ? "textarea" : "input";
  return (
    <div className={full ? "full" : undefined}>
      <label htmlFor={id}>{label}</label>
      <Control
        id={id}
        type={type === "area" ? undefined : type}
        rows={type === "area" ? (rows ?? 3) : undefined}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        {...rest}
      />
    </div>
  );
}

export function Select({ id, label, value, onChange, options }) {
  return (
    <div>
      <label htmlFor={id}>{label}</label>
      <select id={id} value={value} onChange={(event) => onChange(event.target.value)}>
        <Options options={options} />
      </select>
    </div>
  );
}
