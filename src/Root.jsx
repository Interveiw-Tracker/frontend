import { useSyncExternalStore } from "react";
import App from "./App.jsx";
import AuthScreen from "./AuthScreen.jsx";
import { onSessionChange, storedSession, userOf } from "./session.js";

// Nothing of the tracker exists without a session, so ending one discards everything loaded.
export default function Root() {
  const stored = useSyncExternalStore(onSessionChange, storedSession);
  if (!stored) return <AuthScreen />;
  return <App key={userOf(JSON.parse(stored))} />;
}
