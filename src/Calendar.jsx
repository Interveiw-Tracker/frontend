import { calendarDays, calendarEntries, step } from "./calendar.js";
import { today } from "./drafts.js";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function Chip({ pressed, onClick, children }) {
  return (
    <button className="chip" type="button" aria-pressed={pressed} onClick={onClick}>{children}</button>
  );
}

// `shown` is the view and the day it is centred on. It is kept by the caller, so that it outlives the page.
export default function Calendar({ companies, shown, onShow }) {
  const { view, day } = shown;
  const week = view === "week";
  const { title, days } = calendarDays(view, day);
  const entries = calendarEntries(companies);
  const move = (direction) => onShow({ view, day: step(view, day, direction) });
  return (
    <div className="card cal">
      <div className="dhead">
        <h2>Interview calendar</h2>
        <div className="chips">
          <Chip pressed={!week} onClick={() => onShow({ view: "month", day })}>Month</Chip>
          <Chip pressed={week} onClick={() => onShow({ view: "week", day })}>Week</Chip>
        </div>
      </div>
      <div className="dhead">
        <b>{title}</b>
        <div className="chips">
          <Chip onClick={() => move(-1)}>‹ Previous {view}</Chip>
          <Chip onClick={() => onShow({ view, day: today() })}>Today</Chip>
          <Chip onClick={() => move(1)}>Next {view} ›</Chip>
        </div>
      </div>
      <div className="calscroll">
        <div className={week ? "days week" : "days"}>
          {WEEKDAYS.map((name) => <div key={name} className="dow">{name}</div>)}
          {days.map((cell) => (
            <div
              key={cell.day}
              className={["cell", cell.day === today() && "today", cell.outside && "out"].filter(Boolean).join(" ")}
            >
              <span>{cell.number}</span>
              {entries
                .filter((entry) => entry.day === cell.day)
                .map(({ key, kind, company, time, label }) => (
                  <button
                    key={key}
                    type="button"
                    className={kind ? `ev ${kind}` : "ev"}
                    title={`${company.name} · ${label}${time ? ` at ${time}` : ""}`}
                    onClick={() => (window.location.hash = `c-${company.id}`)}
                  >
                    <b>{time} {company.name}</b>
                    <small>{label}</small>
                  </button>
                ))}
            </div>
          ))}
        </div>
      </div>
      <p className="mute">Green is a scheduled interview, dashed is a tentative date, grey is a finished round.</p>
    </div>
  );
}
