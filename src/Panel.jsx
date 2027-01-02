import { useEffect, useRef } from "react";
import Toast from "./Toast.jsx";

// The slide-in panel. Mounted only while open, so closing it discards everything typed.
export default function Panel({ title, onClose, toast, busy, children }) {
  const dialog = useRef();

  useEffect(() => {
    dialog.current.showModal();
  }, []);

  // Closing waits for a save in progress, so a failure can never lose what was typed.
  const close = () => {
    if (!busy.current) onClose();
  };

  return (
    <dialog ref={dialog} onClose={onClose} onCancel={(event) => busy.current && event.preventDefault()}>
      {/* A modal dialog covers the page, so messages have to be shown inside it. */}
      <Toast {...toast} />
      <button type="button" className="x" aria-label="Close" onClick={close}>✕</button>
      <h2>{title}</h2>
      {children(close)}
    </dialog>
  );
}
