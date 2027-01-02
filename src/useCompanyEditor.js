import { useEffect, useRef, useState } from "react";
import { deleteCompany, updateCompany, updateRound } from "./api.js";
import { confetti } from "./confetti.js";
import { blanksToNull } from "./drafts.js";
import { appendText, readJobDescription } from "./readJobDescription.js";
import { createSaver } from "./saver.js";

// Edits show on screen at once and are saved behind the scenes.
export function useCompanyEditor({ setCompanies, findCompany, showToast }) {
  const [saver] = useState(() => createSaver({ onError: () => showToast("Could not save") }));
  const edited = useRef(new Set());
  // The last status move of each Company that is still being saved.
  const moves = useRef(new Map());

  useEffect(() => {
    const warn = (event) => {
      if (saver.unsaved()) event.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [saver]);

  const send = (save, id) => (changes) => save(id, blanksToNull(changes));

  // "Saved" is announced once, when the user has finished with the field.
  const finish = async (key, field) => {
    // A field whose save failed is tried again when the user leaves it.
    if (!edited.current.delete(`${key}.${field}`) && !saver.isWaiting(key, field)) return;
    showToast((await saver.finish(key, field)) ? "Saved" : "Could not save");
  };

  const change = (key, save, field, value) => {
    edited.current.add(`${key}.${field}`);
    saver.change(key, save, field, value);
  };

  const patchCompany = (id, patch) =>
    setCompanies((companies) => companies.map((company) => (company.id === id ? patch(company) : company)));

  const setCompanyField = (id, field, value) => {
    patchCompany(id, (company) => ({ ...company, [field]: value }));
    change(`company-${id}`, send(updateCompany, id), field, value);
    if (field === "status" && value === "Offer") confetti();
  };

  // Unlike a typed edit, a move only shows once it is saved, so a failed one leaves the Company where it was.
  const move = (company, status) => {
    const { id, name } = company;
    if (company.status === status && !moves.current.has(id)) return;
    const save = async () => {
      try {
        // A waiting edit goes first, so that it cannot undo the move.
        if (!(await saver.flush(`company-${id}`))) throw new Error("An earlier edit is not saved");
        await updateCompany(id, { status });
      } catch {
        showToast("Could not save");
        return;
      }
      patchCompany(id, (current) => ({ ...current, status }));
      showToast(`${name} moved to ${status}`);
      if (status === "Offer") confetti();
    };
    // One move at a time per Company, in the order they were made.
    const next = (moves.current.get(id) ?? Promise.resolve()).then(save);
    moves.current.set(id, next);
    next.finally(() => moves.current.get(id) === next && moves.current.delete(id));
  };

  return {
    move,
    setCompanyField,
    // The text goes to the Company the file was picked for, even if the user has since left its page.
    async addJobDescriptionFile(id, file) {
      if (!file) return;
      showToast(`Reading ${file.name}…`);
      let text;
      try {
        text = await readJobDescription(file);
      } catch {
        showToast("Could not read this file. Paste the text instead.");
        return;
      }
      if (!text) {
        showToast("No text found. Paste the job description instead.");
        return;
      }
      // Looked up only now, so that anything typed while reading is kept.
      const company = findCompany(id);
      if (!company) return;
      setCompanyField(id, "jd_text", appendText(company.jd_text, text));
      edited.current.delete(`company-${id}.jd_text`);
      showToast((await saver.finish(`company-${id}`, "jd_text")) ? "Job description added" : "Could not save");
    },
    setRoundField(companyId, roundId, field, value) {
      patchCompany(companyId, (company) => ({
        ...company,
        rounds: company.rounds.map((round) => (round.id === roundId ? { ...round, [field]: value } : round)),
      }));
      change(`round-${roundId}`, send(updateRound, roundId), field, value);
    },
    finishCompanyField: (id, field) => finish(`company-${id}`, field),
    finishRoundField: (roundId, field) => finish(`round-${roundId}`, field),
    // Sends a waiting edit first, so it cannot overwrite what the server changes next.
    settle: (id) => saver.flush(`company-${id}`),
    async remove(company) {
      const keys = [`company-${company.id}`, ...company.rounds.map((round) => `round-${round.id}`)];
      await Promise.all(keys.map(saver.hold));
      try {
        await deleteCompany(company.id);
      } catch {
        showToast("Could not save");
        await Promise.all(keys.map(saver.release));
        return;
      }
      keys.forEach(saver.forget);
      setCompanies((companies) => companies.filter((other) => other.id !== company.id));
      window.location.hash = "companies";
    },
  };
}
