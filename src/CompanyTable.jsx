import { formatDate, formatSalary, formatTentativeDate } from "./format.js";

const STATUS_COLOURS = {
  "Call received": "#1d8fd1",
  "In process": "#00a390",
  "Awaiting response": "#e09a00",
  Offer: "#16884a",
  Rejected: "#c8362f",
  Declined: "#c2610c",
  "No response": "#8453c4",
};

const HEADINGS = ["Company", "Status", "Recruiter", "Salary discussed", "Location", "Contacted on", "Tentative date"];

export default function CompanyTable({ companies }) {
  if (companies.length === 0) {
    return <p className="mute padded">No company matches. Clear the search or filter.</p>;
  }
  return (
    <table>
      <thead>
        <tr>{HEADINGS.map((heading) => <th key={heading}>{heading}</th>)}</tr>
      </thead>
      <tbody>
        {companies.map((company) => (
          <tr key={company.id}>
            <td>
              <strong>{company.name}</strong>
              <div className="mute">{company.role}</div>
            </td>
            <td>
              <span className="pill" style={{ "--c": STATUS_COLOURS[company.status] }}>{company.status}</span>
            </td>
            <td>
              {company.recruiter_name}
              <div className="mute">
                {[company.contacted_via, company.phone || company.email].filter(Boolean).join(" · ")}
              </div>
            </td>
            <td>{formatSalary(company.salary_discussed)}</td>
            <td>{company.location}</td>
            <td>{formatDate(company.contacted_on)}</td>
            <td>{formatTentativeDate(company)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
