import { useCallback, useEffect, useRef, useState } from "react";
import { PAGES } from "./pages.js";
import { storedLight, THEME_KEY } from "./theme.js";

// "#c-12" is the page of Company 12.
const routeFromHash = () => {
  const hash = window.location.hash.slice(1);
  const company = /^c-(\d+)$/.exec(hash);
  if (company) return { page: "companies", companyId: Number(company[1]) };
  return { page: Object.hasOwn(PAGES, hash) ? hash : "overview", companyId: null };
};

export function useRoute() {
  const [route, setRoute] = useState(routeFromHash);
  useEffect(() => {
    const onChange = () => {
      setRoute(routeFromHash());
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);
  return route;
}

export function useTheme() {
  const [light, setLight] = useState(storedLight);
  useEffect(() => {
    document.documentElement.classList.toggle("light", light);
    try {
      localStorage.setItem(THEME_KEY, light ? "light" : "dark");
    } catch {
      // The choice just isn't remembered if the browser blocks storage.
    }
  }, [light]);
  return [light, () => setLight((value) => !value)];
}

const NARROW = "(max-width:900px)";

// On wide screens the hamburger hides the sidebar; on narrow ones it slides it over the page.
export function useSidebar() {
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const [narrow, setNarrow] = useState(() => window.matchMedia(NARROW).matches);
  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    const media = window.matchMedia(NARROW);
    const onResize = () => {
      setNarrow(media.matches);
      close();
    };
    const onKey = (event) => {
      if (event.key === "Escape") close();
    };
    media.addEventListener("change", onResize);
    window.addEventListener("keydown", onKey);
    return () => {
      media.removeEventListener("change", onResize);
      window.removeEventListener("keydown", onKey);
    };
  }, [close]);

  const toggle = () => (narrow ? setOpen((value) => !value) : setHidden((value) => !value));
  const className = ["app", hidden && "nonav", open && "navopen"].filter(Boolean).join(" ");
  return { className, expanded: narrow ? open : !hidden, toggle, close };
}

// Runs from 0 to 1 once, so that numbers can count up. Stays at 1 when motion is reduced.
export function useCountUp(duration = 600) {
  const [progress, setProgress] = useState(() => (window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 1 : 0));
  useEffect(() => {
    if (progress === 1) return;
    let frame;
    let start;
    const step = (now) => {
      start ??= now;
      const next = Math.min(1, (now - start) / duration);
      setProgress(next);
      if (next < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
    // Runs once, on entry. Later changes to a count show at once.
  }, []);
  return progress;
}

export function useToast() {
  const [toast, setToast] = useState({ message: "", visible: false });
  const timer = useRef();
  const show = useCallback((message) => {
    setToast({ message, visible: true });
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast({ message, visible: false }), 2400);
  }, []);
  return [toast, show];
}
