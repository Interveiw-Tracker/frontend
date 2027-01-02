import { useState } from "react";
import { CHANNELS, SOURCES, WORK_MODES } from "./choices.js";
import EditableField from "./EditableField.jsx";
import { JD_FILE_TYPES } from "./readJobDescription.js";
import RemoveButton from "./RemoveButton.jsx";
import { AddRoundModal, EditRoundModal } from "./RoundModal.jsx";
import RoundTimeline from "./RoundTimeline.jsx";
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

export default function CompanyPage({ company, editor, onAddRound, toast }) {
  // The popup that is open, if any: "new", or the id of a round.
  const [open, setOpen] = useState(null);
  const opened = company.rounds.find((round) => round.id === open);
  const close = () => setOpen(null);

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
  const ctc = (key, label) => field(key, label, { type: "number", step: "any", min: "0" });

  return (
    <>
      <div className="dhead">
        <a href="#companies">← All companies</a>
        <div className="actions">
          <span className="mute">Edit any field. Changes save as you type.</span>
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
      <div className="card">
        <div className="thead">
          <h2>Interview timeline</h2>
          <button className="add" type="button" aria-label="Add interview round" title="Add interview round" onClick={() => setOpen("new")}>
            +
          </button>
        </div>
        {company.rounds.length > 0 ? (
          <RoundTimeline rounds={company.rounds} onOpen={setOpen} />
        ) : (
          <p className="mute">No interview scheduled yet.</p>
        )}
      </div>
      {open === "new" && <AddRoundModal onSave={onAddRound} onClose={close} toast={toast} />}
      {opened && (
        <EditRoundModal companyId={company.id} round={opened} editor={editor} onClose={close} toast={toast} />
      )}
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
      <p>
        <RemoveButton label="Delete company" confirmLabel="Press again to delete" onRemove={() => editor.remove(company)} />
      </p>
    </>
  );
}
