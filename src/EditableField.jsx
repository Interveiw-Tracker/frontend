import { useState } from "react";
import { Options } from "./fields.jsx";

// A field of the company page. Typed fields finish when left; choices and dates finish at once.
export default function EditableField({ id, label, value, onChange, onFinish, type = "text", options, rows, ...rest }) {
  const finishesAtOnce = Boolean(options) || type === "date" || type === "time";
  // Half-typed numbers and dates read as empty, which must not be saved over the stored value.
  const [incomplete, setIncomplete] = useState(false);
  const props = {
    id,
    value: incomplete ? "" : (value ?? ""),
    onChange: (event) => {
      setIncomplete(event.target.validity.badInput);
      if (event.target.validity.badInput) return;
      onChange(event.target.value);
      if (finishesAtOnce) onFinish();
    },
    onBlur: () => {
      setIncomplete(false);
      onFinish();
    },
    ...rest,
  };
  return (
    <div className={type === "area" ? "wide" : undefined}>
      <label htmlFor={id}>{label}</label>
      {options ? (
        <select {...props}>
          <Options options={options} />
        </select>
      ) : type === "area" ? (
        <textarea rows={rows ?? 3} {...props} />
      ) : (
        <input type={type} {...props} />
      )}
    </div>
  );
}
