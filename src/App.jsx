import { useCallback, useEffect, useState } from "react";
import { fetchCompanies } from "./api.js";
import CompanyTable from "./CompanyTable.jsx";

export default function App() {
  const [state, setState] = useState({ status: "loading", companies: [] });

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

  return (
    <main>
      <h1>Companies</h1>
      <div className="card scroll">
        {state.status === "loading" && <p className="mute padded" role="status">Loading…</p>}
        {state.status === "error" && (
          <div className="padded" role="alert">
            <p>Could not load your companies.</p>
            <button className="btn" type="button" onClick={load}>Retry</button>
          </div>
        )}
        {state.status === "ready" && <CompanyTable companies={state.companies} />}
      </div>
    </main>
  );
}
