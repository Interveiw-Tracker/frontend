import { useEffect, useRef, useState } from "react";
import { deleteCompany, updateCompany, updateRound } from "./api.js";
import { confetti } from "./confetti.js";
import { blanksToNull } from "./drafts.js";
import { createSaver } from "./saver.js";

// Edits show on screen at once and are saved behind the scenes.
export function useCompanyEditor({ setCompanies, showToast }) {
  const [saver] = useState(() => createSaver({ onError: () => showToast("Could not save") }));
  const edited = useRef(new Set());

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

  return {
    setCompanyField(id, field, value) {
      patchCompany(id, (company) => ({ ...company, [field]: value }));
      change(`company-${id}`, send(updateCompany, id), field, value);
      if (field === "status" && value === "Offer") confetti();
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
