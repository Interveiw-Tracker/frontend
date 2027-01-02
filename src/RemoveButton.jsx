import { useState } from "react";

// Removing needs a second press.
export default function RemoveButton({ label, confirmLabel, onRemove }) {
  const [armed, setArmed] = useState(false);
  return (
    <button className="btn" type="button" onClick={() => (armed ? onRemove() : setArmed(true))}>
      {armed ? confirmLabel : label}
    </button>
  );
}
