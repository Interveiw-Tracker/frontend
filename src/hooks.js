import { useCallback, useEffect, useRef, useState } from "react";

const PAGES = ["overview", "calendar", "companies"];

const pageFromHash = () => {
  const page = window.location.hash.slice(1);
  return PAGES.includes(page) ? page : "overview";
};

export function usePage() {
  const [page, setPage] = useState(pageFromHash);
  useEffect(() => {
    const onChange = () => {
      setPage(pageFromHash());
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);
  return page;
}

const THEME_KEY = "interview-tracker-theme";

const storedLight = () => {
  try {
    return localStorage.getItem(THEME_KEY) === "light";
  } catch {
    return false;
  }
};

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
