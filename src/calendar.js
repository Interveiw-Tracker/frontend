// What the calendar works out from the Companies. Days are "YYYY-MM-DD" in local time.
const iso = (date) => date.toLocaleDateString("en-CA");
const toDate = (day) => new Date(`${day}T00:00`);
const addDays = (date, count) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + count);
// 0 for Monday.
const weekday = (date) => (date.getDay() + 6) % 7;
const format = (date, options) => date.toLocaleDateString("en-IN", options);

const NO_TENTATIVE = ["Rejected", "Declined"];

// Every entry of the calendar, ordered by time. `kind` is the entry's style.
export const calendarEntries = (companies) => {
  const rounds = companies.flatMap((company) =>
    company.rounds.map((round) => ({
      key: `round-${round.id}`,
      day: round.round_date,
      time: (round.round_time ?? "").slice(0, 5),
      company,
      label: round.round_type,
      kind: round.result === "Scheduled" ? "" : "done",
    })),
  );
  const tentative = companies
    .filter(
      (company) =>
        company.tentative_date &&
        !NO_TENTATIVE.includes(company.status) &&
        !company.rounds.some((round) => round.round_date === company.tentative_date),
    )
    .map((company) => ({
      key: `tentative-${company.id}`,
      day: company.tentative_date,
      time: "",
      company,
      label: "Tentative",
      kind: "maybe",
    }));
  return [...rounds, ...tentative].sort((a, b) => a.time.localeCompare(b.time));
};

// The day that Previous (-1) or Next (1) leads to.
export const step = (view, day, direction) => {
  const date = toDate(day);
  return iso(
    view === "week" ? addDays(date, 7 * direction) : new Date(date.getFullYear(), date.getMonth() + direction, 1),
  );
};

// The days on show around `day`, and the heading for them.
export const calendarDays = (view, day) => {
  const date = toDate(day);
  const week = view === "week";
  const start = week ? date : new Date(date.getFullYear(), date.getMonth(), 1);
  const first = addDays(start, -weekday(start));
  const monthLength = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  const count = week ? 7 : Math.ceil((weekday(start) + monthLength) / 7) * 7;
  const dates = Array.from({ length: count }, (_, index) => addDays(first, index));
  const title = week
    ? `${format(dates[0], { day: "numeric", month: "short" })} – ${format(dates[6], { day: "numeric", month: "short", year: "numeric" })}`
    : format(date, { month: "long", year: "numeric" });
  return {
    title,
    days: dates.map((each) => ({
      day: iso(each),
      number: each.getDate(),
      outside: !week && each.getMonth() !== date.getMonth(),
    })),
  };
};
