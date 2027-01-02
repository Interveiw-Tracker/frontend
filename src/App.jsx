import { useCallback, useEffect, useRef, useState } from "react";
import { createCompany, fetchCompanies, fetchCompany, fetchMe, logOut, scheduleInterview } from "./api.js";
import Calendar from "./Calendar.jsx";
import CompaniesView from "./CompaniesView.jsx";
import CompanyPage from "./CompanyPage.jsx";
import { useCompanyEditor } from "./useCompanyEditor.js";
import { confetti } from "./confetti.js";
import { today } from "./drafts.js";
import Header from "./Header.jsx";
import LogContactPanel from "./LogContactPanel.jsx";
import Overview from "./Overview.jsx";
import { PAGES } from "./pages.js";
import { useRoute, useSidebar, useTheme, useToast } from "./hooks.js";
import Sidebar from "./Sidebar.jsx";
import SchedulePanel from "./SchedulePanel.jsx";
import Toast from "./Toast.jsx";

export default function App() {
  const { page, companyId } = useRoute();
  const [light, toggleTheme] = useTheme();
  const sidebar = useSidebar();
  const [state, setState] = useState({ status: "loading", companies: [] });
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("");
  const [calendar, setCalendar] = useState(() => ({ view: "month", day: today() }));
  // The open panel, if any: { kind: "log" } or { kind: "schedule" }.
  const [panel, setPanel] = useState(null);
  const closePanel = () => setPanel(null);
  const [toast, showToast] = useToast();
  const [user, setUser] = useState(null);

  const load = useCallback(async () => {
    // The name in the corner. Without it the menu reads "Account", and Retry asks again.
    fetchMe().then(setUser, () => {});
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
  // For work that finishes later and needs the Companies as they are by then.
  const latestCompanies = useRef(state.companies);
  latestCompanies.current = state.companies;
  const findCompany = (id) => latestCompanies.current.find((candidate) => candidate.id === id);
  const editor = useCompanyEditor({ setCompanies, findCompany, showToast });
  // An unknown id falls back to the list, as in the design.
  const company = state.companies.find((candidate) => candidate.id === companyId);

  const openCountCard = (card) => {
    if (!card.page) {
      setFilter(card.filter);
      setSearch("");
    }
    window.location.hash = card.page ?? "companies";
  };

  const moveCompany = (id, status) => {
    const moved = findCompany(id);
    // Something other than a card may be dropped on a column.
    if (moved) editor.move(moved, status);
  };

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
    closePanel();
    showToast(`${saved.name} saved`);
    if (saved.status === "Offer") confetti();
  };

  // Says whether the round was saved.
  const saveInterview = async ({ id, name, ...before }, round, message = `Interview scheduled with ${name}`) => {
    // An edit still waiting would be sent later and undo the status change, so it must be saved first.
    if (!(await editor.settle(id))) {
      showToast("Could not save");
      return false;
    }
    let scheduled;
    try {
      scheduled = await scheduleInterview(id, round);
    } catch {
      showToast("Could not save");
      return false;
    }
    closePanel();
    showToast(message);
    try {
      // The server decides the new status, so ask for it. Typed fields are left as they are.
      const { status, will_get_back } = await fetchCompany(id);
      setCompanies((companies) =>
        companies.map((company) =>
          company.id === id
            ? {
                ...company,
                // Keep anything the user changed while waiting for this answer.
                status: company.status === before.status ? status : company.status,
                will_get_back: company.will_get_back === before.will_get_back ? will_get_back : company.will_get_back,
                rounds: [...company.rounds, scheduled],
              }
            : company,
        ),
      );
    } catch {
      load(); // The round is saved, so show the error and retry state rather than "Could not save".
    }
    return true;
  };

  return (
    <>
      {/* Stays mounted so that it can slide in as the panel closes. */}
      <Toast message={toast.message} visible={toast.visible && !panel} />
      {panel?.kind === "log" && <LogContactPanel onSave={saveContact} onClose={closePanel} toast={toast} />}
      {panel?.kind === "schedule" && (
        <SchedulePanel
          companies={state.companies}
          onSave={saveInterview}
          onClose={closePanel}
          toast={toast}
        />
      )}
      <div className={sidebar.className}>
        <Sidebar page={page} onNavigate={sidebar.close} />
        <div id="scrim" onClick={sidebar.close} />
        <main>
          <Header
            title={company ? company.name : PAGES[page]}
            user={user}
            onLogOut={logOut}
            showActions={!company}
            light={light}
            onToggleTheme={toggleTheme}
            menuExpanded={sidebar.expanded}
            onToggleMenu={sidebar.toggle}
            ready={state.status === "ready"}
            onLog={() => setPanel({ kind: "log" })}
            onSchedule={() => setPanel({ kind: "schedule" })}
          />
          <div key={company ? company.id : page} id="view" className="pop">
            {state.status === "loading" && <p className="card mute padded" role="status">Loading…</p>}
            {state.status === "error" && (
              <div className="card padded" role="alert">
                <p>Could not load your companies.</p>
                <button className="btn" type="button" onClick={load}>Retry</button>
              </div>
            )}
            {company && <CompanyPage
                company={company}
                editor={editor}
                onAddRound={(round) => saveInterview(company, round, "Round added")}
                toast={toast}
              />}
            {state.status === "ready" && page === "companies" && !company && (
              <CompaniesView
                companies={state.companies}
                search={search}
                onSearch={setSearch}
                filter={filter}
                onFilter={setFilter}
              />
            )}
            {state.status === "ready" && page === "overview" && !company && (
              <Overview companies={state.companies} onOpen={openCountCard} onMove={moveCompany} />
            )}
            {state.status === "ready" && page === "calendar" && !company && (
              <Calendar companies={state.companies} shown={calendar} onShow={setCalendar} />
            )}
          </div>
        </main>
      </div>
    </>
  );
}
