import CompanyTable from "./CompanyTable.jsx";
import { ACTIVE_STATUSES, STATUS_COLOURS } from "./statuses.js";

const FILTERS = [["", "All"], ["active", "Active"], ...Object.keys(STATUS_COLOURS).map((status) => [status, status])];

const matchesFilter = (company, filter) =>
  !filter || (filter === "active" ? ACTIVE_STATUSES.includes(company.status) : company.status === filter);

export default function CompaniesView({ companies, search, onSearch, filter, onFilter }) {
  const shown = companies.filter(
    (company) =>
      matchesFilter(company, filter) &&
      (company.name + company.role + company.recruiter_name).toLowerCase().includes(search.toLowerCase()),
  );
  return (
    <>
      <div className="tools">
        <input
          id="q"
          placeholder="Search company, role or HR"
          aria-label="Search"
          value={search}
          onChange={(event) => onSearch(event.target.value)}
        />
        <div className="chips">
          {FILTERS.map(([value, label]) => (
            <button
              key={label}
              className="chip"
              type="button"
              aria-pressed={filter === value}
              onClick={() => onFilter(value)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <div className="card scroll">
        {companies.length === 0 ? (
          <p className="mute padded">No companies yet. Log a recruiter contact to add one.</p>
        ) : (
          <CompanyTable companies={shown} />
        )}
      </div>
    </>
  );
}
