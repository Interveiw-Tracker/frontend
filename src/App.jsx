import { useCallback, useEffect, useState } from "react";
import { createCompany, fetchCompanies } from "./api.js";
import CompaniesView from "./CompaniesView.jsx";
import CompanyPage from "./CompanyPage.jsx";
import { useCompanyEditor } from "./useCompanyEditor.js";
import { confetti } from "./confetti.js";
import Header from "./Header.jsx";
import LogContactPanel from "./LogContactPanel.jsx";
import { PAGES } from "./pages.js";
import { useRoute, useSidebar, useTheme, useToast } from "./hooks.js";
import Sidebar from "./Sidebar.jsx";
import Toast from "./Toast.jsx";

export default function App() {
  const { page, companyId } = useRoute();
  const [light, toggleTheme] = useTheme();
  const sidebar = useSidebar();
  const [state, setState] = useState({ status: "loading", companies: [] });
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("");
  const [logging, setLogging] = useState(false);
  const [toast, showToast] = useToast();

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

  const setCompanies = useCallback(
    (change) => setState((current) => ({ ...current, companies: change(current.companies) })),
    [],
  );
  const editor = useCompanyEditor({ setCompanies, showToast });
  // An unknown id falls back to the list, as in the design.
  const company = state.companies.find((candidate) => candidate.id === companyId);

  const saveContact = async (company) => {
    let saved;
    try {
      saved = await createCompany(company);
    } catch {
      showToast("Could not save");
      return;
    }
    // Newest first, as the API lists them.
    setState((current) => ({ ...current, companies: [saved, ...current.companies] }));
    setLogging(false);
    showToast(`${saved.name} saved`);
    if (saved.status === "Offer") confetti();
  };

  return (
    <>
      {/* Stays mounted so that it can slide in as the panel closes. */}
      <Toast message={toast.message} visible={toast.visible && !logging} />
      {logging && <LogContactPanel onSave={saveContact} onClose={() => setLogging(false)} toast={toast} />}
      <div className={sidebar.className}>
        <Sidebar page={page} onNavigate={sidebar.close} />
        <div id="scrim" onClick={sidebar.close} />
        <main>
          <Header
            title={company ? company.name : PAGES[page]}
            showActions={!company}
            light={light}
            onToggleTheme={toggleTheme}
            menuExpanded={sidebar.expanded}
            onToggleMenu={sidebar.toggle}
            canLog={state.status === "ready"}
            onLog={() => setLogging(true)}
          />
          <div key={company ? company.id : page} id="view" className="pop">
            {state.status === "loading" && <p className="card mute padded" role="status">Loading…</p>}
            {state.status === "error" && (
              <div className="card padded" role="alert">
                <p>Could not load your companies.</p>
                <button className="btn" type="button" onClick={load}>Retry</button>
              </div>
            )}
            {company && <CompanyPage company={company} editor={editor} />}
            {state.status === "ready" && page === "companies" && !company && (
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
