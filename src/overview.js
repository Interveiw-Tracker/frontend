// What the Overview works out from the Companies.
import { today } from "./drafts.js";
import { formatDate } from "./format.js";
import { ACTIVE_STATUSES, CONTACT_STATUSES } from "./statuses.js";

// `filter` is the Companies filter a card opens; the rounds card opens the calendar instead.
export const countCards = (companies) => {
  const count = (matches) => companies.filter(matches).length;
  return [
    {
      label: "Companies that contacted you",
      value: new Set(companies.map((company) => company.name.trim().toLowerCase())).size,
      filter: "",
    },
    { label: "Active", value: count((company) => ACTIVE_STATUSES.includes(company.status)), filter: "active" },
    { label: "Interview rounds", value: companies.flatMap((company) => company.rounds).length, page: "calendar" },
    { label: "Offers", value: count((company) => company.status === "Offer"), filter: "Offer" },
  ];
};

export const nextDate = (company) => {
  const from = today();
  const round = company.rounds
    .filter((candidate) => candidate.result === "Scheduled" && candidate.round_date >= from)
    .sort((a, b) => a.round_date.localeCompare(b.round_date))[0];
  if (round) return `${round.round_type} · ${formatDate(round.round_date)}`;
  if (company.tentative_date >= from) return `Tentative · ${formatDate(company.tentative_date)}`;
  return company.will_get_back ? "Will get back" : "";
};

export const backlogOf = (companies) =>
  companies
    .filter((company) => CONTACT_STATUSES.includes(company.status))
    .sort((a, b) => (b.contacted_on ?? "").localeCompare(a.contacted_on ?? ""));
