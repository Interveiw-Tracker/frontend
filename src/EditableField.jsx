// A field of the company page. Typed fields finish when left; choices and dates finish at once.
export default function EditableField({ id, label, value, onChange, onFinish, type = "text", options, rows, ...rest }) {
  const finishesAtOnce = Boolean(options) || type === "date" || type === "time";
  const props = {
    id,
    value: value ?? "",
    onChange: (event) => {
      onChange(event.target.value);
      if (finishesAtOnce) onFinish();
    },
    onBlur: onFinish,
    ...rest,
  };
  return (
    <div className={type === "area" ? "wide" : undefined}>
      <label htmlFor={id}>{label}</label>
      {options ? (
        <select {...props}>
          {options.map((option) => <option key={option}>{option}</option>)}
        </select>
      ) : type === "area" ? (
        <textarea rows={rows ?? 3} {...props} />
      ) : (
        <input type={type} {...props} />
      )}
    </div>
  );
}
