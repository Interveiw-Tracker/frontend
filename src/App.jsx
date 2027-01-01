import { useCallback, useEffect, useState } from "react";
import { fetchCompanies, removeSamples } from "./api.js";
import CompaniesView from "./CompaniesView.jsx";
import Header from "./Header.jsx";
import { PAGES } from "./pages.js";
import { usePage, useSidebar, useTheme, useToast } from "./hooks.js";
import Sidebar from "./Sidebar.jsx";

export default function App() {
  const page = usePage();
  const [light, toggleTheme] = useTheme();
  const sidebar = useSidebar();
  const [toast, showToast] = useToast();
  const [state, setState] = useState({ status: "loading", companies: [] });
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("");

  const load = useCallback(async () => {
    setState({ status: "loading", companies: [] });
    try {
      setState({ status: "ready", companies: await fetchCompanies() });
    } catch {
      setState({ status: "error", companies: [] });
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleRemoveSamples = async () => {
    try {
      await removeSamples();
    } catch {
      showToast("Could not save");
      return;
    }
    setState((current) => ({ ...current, companies: current.companies.filter((company) => !company.is_sample) }));
  };

  return (
    <>
      <div id="toast" role="status" className={toast.visible ? "show" : ""}>{toast.message}</div>
      <div className={sidebar.className}>
        <Sidebar page={page} onNavigate={sidebar.close} />
        <div id="scrim" onClick={sidebar.close} />
        <main>
          <Header
            title={PAGES[page]}
            light={light}
            onToggleTheme={toggleTheme}
            menuExpanded={sidebar.expanded}
            onToggleMenu={sidebar.toggle}
          />
          <p className="note">
            Companies shown at first are made-up samples.{" "}
            <button
              className="link"
              type="button"
              disabled={state.status !== "ready"}
              onClick={handleRemoveSamples}
            >Remove samples</button>
          </p>
          <div key={page} id="view" className="pop">
            {state.status === "loading" && <p className="card mute padded" role="status">Loading…</p>}
            {state.status === "error" && (
              <div className="card padded" role="alert">
                <p>Could not load your companies.</p>
                <button className="btn" type="button" onClick={load}>Retry</button>
              </div>
            )}
            {state.status === "ready" && page === "companies" && (
              <CompaniesView
                companies={state.companies}
                search={search}
                onSearch={setSearch}
                filter={filter}
                onFilter={setFilter}
              />
            )}
            {state.status === "ready" && page !== "companies" && (
              <p className="mute">{PAGES[page]} is not built yet.</p>
            )}
          </div>
        </main>
      </div>
    </>
  );
}
