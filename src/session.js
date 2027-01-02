// The signed-in session: the two tokens, kept in localStorage (see ADR 0002).
const KEY = "interview-tracker-session";
// Set while there is no session because one was refused, so that the Log in screen can say so.
const ENDED = "interview-tracker-session-ended";
const LOCK = "interview-tracker-refresh";
const listeners = new Set();

// The stored text, which only changes when the session does.
export const storedSession = () => localStorage.getItem(KEY);

export const readSession = () => JSON.parse(storedSession());

const changed = () => listeners.forEach((listener) => listener());

export const sessionEnded = () => localStorage.getItem(ENDED) !== null;

export function storeSession(tokens) {
  localStorage.removeItem(ENDED);
  localStorage.setItem(KEY, JSON.stringify(tokens));
  changed();
}

export function clearSession() {
  localStorage.removeItem(ENDED);
  localStorage.removeItem(KEY);
  changed();
}

// For a session the server refused, rather than one the User left.
export function endSession() {
  localStorage.setItem(ENDED, "true");
  localStorage.removeItem(KEY);
  changed();
}

export function onSessionChange(listener) {
  listeners.add(listener);
  // Fired for changes made in other tabs.
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

// Which User a session belongs to, as named inside its access token.
export function userOf(session) {
  const claims = session.access_token.split(".")[1].replaceAll("-", "+").replaceAll("_", "/");
  return JSON.parse(atob(claims)).sub;
}

// Runs one change of session at a time across all tabs. Browsers offer locks only over HTTPS or on localhost.
let queue = Promise.resolve();
export function withSessionLock(work) {
  if (navigator.locks) return navigator.locks.request(LOCK, work);
  const run = queue.then(work);
  queue = run.catch(() => {});
  return run;
}
