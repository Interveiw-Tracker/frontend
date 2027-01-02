export const today = () => new Date().toLocaleDateString("en-CA");

export const newCompany = () => ({
  name: "", recruiter_name: "", contacted_via: "Phone call", phone: "", email: "", salary_discussed: "",
  location: "", contacted_on: today(), tentative_date: "", will_get_back: false, discussion_notes: "",
  jd_text: "", role: "", status: "Received Phone call", work_mode: "Not discussed", source: "Naukri", current_ctc: "",
  expected_ctc: "", offered_ctc: "", next_action: "", jd_link: "", rounds: [],
});

export const newRound = () => ({
  round_type: "Technical", result: "Scheduled", round_date: today(), round_time: "", interviewer: "",
  venue: "", questions_asked: "", feedback: "", topics_to_revise: "",
});

const NULLABLE = ["contacted_on", "tentative_date", "current_ctc", "expected_ctc", "offered_ctc", "round_date", "round_time", "experience_years"];

// Empty date and number inputs are "no value" to the API.
export const blanksToNull = (record) =>
  Object.fromEntries(Object.entries(record).map(([key, value]) => [key, NULLABLE.includes(key) && value === "" ? null : value]));

export const toPayload = (draft) => ({ ...blanksToNull(draft), rounds: draft.rounds.map(blanksToNull) });
