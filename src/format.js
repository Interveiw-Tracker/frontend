export const formatDate = (value) =>
  value
    ? new Date(`${value}T00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short" })
    : "–";

export const formatSalary = (value) =>
  value ? (isNaN(value) ? value : `${value} LPA`) : "–";

export const formatTentativeDate = (company) =>
  company.tentative_date
    ? formatDate(company.tentative_date)
    : company.will_get_back
      ? "Will get back"
      : "–";
