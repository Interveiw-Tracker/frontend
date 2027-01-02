import { useState } from "react";
import { Options } from "./fields.jsx";
import { formatDate, formatSalary } from "./format.js";
import { useCountUp } from "./hooks.js";
import { backlogOf, countCards, nextDate } from "./overview.js";
import Pill from "./Pill.jsx";
import { CONTACT_STATUSES, STATUS_COLOURS, statusForChannel, STATUSES } from "./statuses.js";

const COLUMNS = STATUSES.filter((status) => !CONTACT_STATUSES.includes(status));

// A draggable card or Backlog row. Clicking anywhere but the status menu opens the Company.
function Tile({ company, className, onMove, children }) {
  return (
    <div
      className={className}
      draggable
      onDragStart={(event) => event.dataTransfer.setData("text/plain", company.id)}
      onClick={(event) => {
        if (!event.target.closest("select")) window.location.hash = `c-${company.id}`;
      }}
    >
      {children}
      <select
        aria-label={`Status of ${company.name}`}
        value={company.status}
        onChange={(event) => onMove(company.id, event.target.value)}
      >
        <Options options={STATUSES} />
      </select>
    </div>
  );
}

// A pipeline column or the Backlog: dropping a card on it gives the Company that status.
function DropZone({ status, className, onMove, children }) {
  const [over, setOver] = useState(false);
  return (
    <section
      className={over ? `${className} over` : className}
      style={{ "--c": STATUS_COLOURS[status] }}
      onDragOver={(event) => {
        event.preventDefault();
        setOver(true);
      }}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOver(false);
      }}
      onDrop={(event) => {
        event.preventDefault();
        setOver(false);
        onMove(Number(event.dataTransfer.getData("text/plain")), status);
      }}
    >
      {children}
    </section>
  );
}

export default function Overview({ companies, onOpen, onMove }) {
  const progress = useCountUp();
  const backlog = backlogOf(companies);
  // Which status a card dropped here gets depends on its channel. One already in the Backlog keeps its own.
  const moveToBacklog = (id) => {
    const company = companies.find((candidate) => candidate.id === id);
    if (company && !CONTACT_STATUSES.includes(company.status)) onMove(id, statusForChannel(company.contacted_via));
  };
  return (
    <>
      <div className="stats">
        {countCards(companies).map((card) => (
          <button key={card.label} className="card stat" type="button" onClick={() => onOpen(card)}>
            <b>{Math.round(card.value * progress)}</b>
            <span>{card.label} →</span>
          </button>
        ))}
      </div>
      <p className="mute">Drag a card between columns and the backlog, or use its menu, to change the status.</p>
      <div className="board">
        {COLUMNS.map((status) => {
          const column = companies.filter((company) => company.status === status);
          return (
            <DropZone key={status} status={status} className="col" onMove={onMove}>
              <Pill status={status} /> <span className="mute">{column.length}</span>
              {column.map((company) => (
                <Tile key={company.id} company={company} className="card tile" onMove={onMove}>
                  <button className="link" type="button">{company.name}</button>
                  <div className="mute">{company.recruiter_name}</div>
                  <div>{formatSalary(company.salary_discussed)}</div>
                  <div className="mute">{nextDate(company)}</div>
                </Tile>
              ))}
            </DropZone>
          );
        })}
      </div>
      <DropZone status={CONTACT_STATUSES[0]} className="col backlog" onMove={moveToBacklog}>
        <h2>Backlog <span className="mute">{backlog.length}</span></h2>
        <p className="mute">Recruiter contacts with no next step yet. Drag one up into the pipeline, or change its status.</p>
        <div className="blist">
          {backlog.map((company) => (
            <Tile key={company.id} company={company} className="card tile brow" onMove={onMove}>
              <div>
                <button className="link" type="button">{company.name}</button>
                <div className="mute">{[company.recruiter_name, company.contacted_via].filter(Boolean).join(" · ")}</div>
              </div>
              <span>{formatSalary(company.salary_discussed)}</span>
              <span className="mute">Contacted {formatDate(company.contacted_on)}</span>
              <span className="mute">{nextDate(company)}</span>
            </Tile>
          ))}
          {backlog.length === 0 && <p className="mute">Backlog is empty. New recruiter contacts appear here.</p>}
        </div>
      </DropZone>
    </>
  );
}
