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
        {options.map((option) => <option key={option}>{option}</option>)}
      </select>
    </div>
  );
}
