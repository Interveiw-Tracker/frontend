// A dropdown's list always opens downwards (see styles.css). One opened near the bottom is scrolled up to make room.
const makeRoom = (event) => {
  const select = event.target.closest?.("select");
  if (!select || !CSS.supports("appearance", "base-select")) return;
  // The list opens after this event, so look once it has.
  requestAnimationFrame(() => {
    if (!select.matches(":open")) return;
    const { top, bottom } = select.getBoundingClientRect();
    // About the height of the list and its gap: up to 320px, as in the styles.
    const short = bottom + 12 + Math.min(320, select.options.length * 37 + 14) - window.innerHeight;
    // The dropdown itself must stay on screen.
    if (short > 0) (select.closest("dialog") ?? window).scrollBy({ top: Math.min(short, top - 8), behavior: "smooth" });
  });
};

// Released, not pressed: scrolling mid-press would put an option under the pointer and pick it.
document.addEventListener("pointerup", makeRoom);
document.addEventListener("keyup", makeRoom);
