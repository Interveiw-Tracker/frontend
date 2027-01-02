const COLOURS = ["#ff6b57", "#ffc233", "#2fa8e8", "#00a390"];

export function confetti() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  for (let i = 0; i < 90; i++) {
    const bit = document.createElement("i");
    bit.className = "bit";
    bit.style.cssText = `left:${Math.random() * 100}vw;background:${COLOURS[i % 4]};animation-delay:${Math.random() * 0.5}s`;
    document.body.append(bit);
    setTimeout(() => bit.remove(), 2600);
  }
}
