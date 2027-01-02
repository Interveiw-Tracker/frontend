import { useState } from "react";
import { CHANNELS, RESULTS, ROUND_TYPES, SOURCES, WORK_MODES } from "./choices.js";
import EditableField from "./EditableField.jsx";
import { JD_FILE_TYPES } from "./readJobDescription.js";
import { followChannel, STATUSES } from "./statuses.js";

// The name cannot be blank, so a blank is never saved and is undone on leaving the field.
function NameField({ company, editor }) {
  const [typed, setTyped] = useState(null);
  return (
    <EditableField
      id="d-name"
      label="Company name"
      value={typed ?? company.name}
      onChange={(value) => {
        setTyped(value);
        if (value.trim()) editor.setCompanyField(company.id, "name", value);
      }}
      onFinish={() => {
        setTyped(null);
        editor.finishCompanyField(company.id, "name");
      }}
    />
  );
}

function Box({ title, children }) {
  return (
    <div className="card">
      <h2>{title}</h2>
      {children}
    </div>
  );
}

// Removing needs a second press, as deleting the Company does.
function RemoveButton({ label, confirmLabel, onRemove }) {
  const [armed, setArmed] = useState(false);
  return (
    <button className="btn" type="button" onClick={() => (armed ? onRemove() : setArmed(true))}>
      {armed ? confirmLabel : label}
    </button>
  );
}

export default function CompanyPage({ company, editor, onSchedule }) {
  const field = (key, label, extra) => (
    <EditableField
      id={`d-${key}`}
      label={label}
      value={company[key]}
      onChange={(value) => editor.setCompanyField(company.id, key, value)}
      onFinish={() => editor.finishCompanyField(company.id, key)}
      {...extra}
    />
  );
  const roundField = (round, key, label, extra) => (
    <EditableField
      id={`d-${round.id}-${key}`}
      label={label}
      value={round[key]}
      onChange={(value) => editor.setRoundField(company.id, round.id, key, value)}
      onFinish={() => editor.finishRoundField(round.id, key)}
      {...extra}
    />
  );
  const ctc = (key, label) => field(key, label, { type: "number", step: "any", min: "0" });

  return (
    <>
      <div className="dhead">
        <a href="#companies">← All companies</a>
        <div className="actions">
          <span className="mute">Edit any field. Changes save as you type.</span>
          <button className="btn primary" type="button" onClick={onSchedule}>Schedule interview</button>
        </div>
      </div>
      <div className="card">
        <div className="fields">
          <NameField company={company} editor={editor} />
          {field("role", "Role")}
          {field("status", "Status", { options: STATUSES })}
          {field("location", "Company location")}
          {field("work_mode", "Work mode", { options: WORK_MODES })}
        </div>
      </div>
      <div className="two">
        <Box title="Recruiter">
          <div className="fields">
            {field("recruiter_name", "Name")}
            {field("contacted_via", "Contacted via", {
              options: CHANNELS,
              onChange: (channel) => {
                editor.setCompanyField(company.id, "contacted_via", channel);
                const status = followChannel(company.status, channel);
                if (status !== company.status) {
                  editor.setCompanyField(company.id, "status", status);
                  editor.finishCompanyField(company.id, "status");
                }
              },
            })}
            {field("phone", "Phone", { type: "tel" })}
            {field("email", "Email or profile")}
            {field("source", "Source", { options: SOURCES })}
            {field("contacted_on", "Contacted on", { type: "date" })}
          </div>
        </Box>
        <Box title="Salary">
          <div className="fields">
            {field("salary_discussed", "Discussed")}
            {ctc("current_ctc", "Current CTC (LPA)")}
            {ctc("expected_ctc", "Expected CTC (LPA)")}
            {ctc("offered_ctc", "Offered CTC (LPA)")}
          </div>
        </Box>
      </div>
      <Box title="Follow-up and notes">
        <div className="fields">
          {field("tentative_date", "Tentative date", { type: "date" })}
          {field("next_action", "Next action")}
          <label className="check wide">
            <input
              type="checkbox"
              checked={company.will_get_back}
              onChange={(event) => {
                editor.setCompanyField(company.id, "will_get_back", event.target.checked);
                editor.finishCompanyField(company.id, "will_get_back");
              }}
            />
            They will get back later
          </label>
          {field("discussion_notes", "Discussion notes", { type: "area" })}
        </div>
      </Box>
      <Box title="Job description">
        <div className="fields">
          {field("jd_text", "Paste or type", { type: "area", rows: 8 })}
          <div className="wide">
            <label htmlFor="jdfile2">Or upload a PDF, .docx or text file</label>
            <input
              id="jdfile2"
              type="file"
              accept={JD_FILE_TYPES}
              onChange={(event) => editor.addJobDescriptionFile(company.id, event.target.files[0])}
            />
          </div>
          {field("jd_link", "JD link", { type: "url" })}
        </div>
      </Box>
      <Box title={`Interview rounds (${company.rounds.length})`}>
        {company.rounds.map((round, index) => (
          <div className="round" key={round.id}>
            <b>Round {index + 1}</b>
            <div className="fields">
              {roundField(round, "round_type", "Round", { options: ROUND_TYPES })}
              {roundField(round, "result", "Result", { options: RESULTS })}
              {roundField(round, "round_date", "Date", { type: "date" })}
              {roundField(round, "round_time", "Time", { type: "time" })}
              {roundField(round, "interviewer", "Interviewer")}
              {roundField(round, "venue", "Meeting link or venue")}
              {roundField(round, "questions_asked", "Questions asked", { type: "area" })}
              {roundField(round, "feedback", "Feedback", { type: "area" })}
              {roundField(round, "topics_to_revise", "Topics to revise", { type: "area" })}
            </div>
            <p>
              <RemoveButton
                label={`Remove round ${index + 1}`}
                confirmLabel="Press again to remove"
                onRemove={() => editor.removeRound(company.id, round.id)}
              />
            </p>
          </div>
        ))}
        {company.rounds.length === 0 && <p className="mute">No interview scheduled yet.</p>}
      </Box>
      <p>
        <RemoveButton label="Delete company" confirmLabel="Press again to delete" onRemove={() => editor.remove(company)} />
      </p>
    </>
  );
}
