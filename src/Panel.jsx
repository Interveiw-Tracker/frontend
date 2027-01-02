import { useEffect, useRef } from "react";
import Toast from "./Toast.jsx";

// The slide-in panel, or a centred popup with className "modal". Mounted only while open, so closing it discards everything typed.
export default function Panel({ title, onClose, toast, busy, className, savesAsTyped, children }) {
  const dialog = useRef();
  const typed = useRef(false);
  const pressedOutside = useRef(false);

  useEffect(() => {
    dialog.current.showModal();
  }, []);

  // Closing waits for a save in progress, so a failure can never lose what was typed.
  const close = () => {
    if (!busy.current) onClose();
  };

  // The backdrop belongs to the dialog, so only the position tells a click on it from one inside.
  const isOutside = ({ target, clientX, clientY }) => {
    const box = dialog.current.getBoundingClientRect();
    return (
      target === dialog.current &&
      (clientX < box.left || clientX > box.right || clientY < box.top || clientY > box.bottom)
    );
  };

  return (
    <dialog
      ref={dialog}
      className={className}
      onClose={onClose}
      onCancel={(event) => busy.current && event.preventDefault()}
      onChange={() => {
        typed.current = true;
      }}
      // A text selection dragged out of the panel must not close it, so the press has to start outside too.
      onPointerDown={(event) => {
        pressedOutside.current = isOutside(event);
      }}
      // A stray click never discards what was typed; Close, Cancel and Esc still do.
      onClick={(event) => {
        if (pressedOutside.current && isOutside(event) && (savesAsTyped || !typed.current)) close();
      }}
    >
      {/* A modal dialog covers the page, so messages have to be shown inside it. */}
      <Toast {...toast} />
      <button type="button" className="x" aria-label="Close" onClick={close}>✕</button>
      <h2>{title}</h2>
      {children(close)}
    </dialog>
  );
}
