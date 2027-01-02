import { clearSession, endSession, readSession, storeSession, userOf, withSessionLock } from "./session.js";

const json = (method, body) => ({ method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });

const send = (path, options, session) =>
  fetch(path, {
    ...options,
    headers: { ...options?.headers, ...(session && { Authorization: `Bearer ${session.access_token}` }) },
  });

const failure = (response) =>
  Object.assign(new Error(`Request failed: ${response.status}`), { status: response.status });

// The session to repeat a refused request with, or null if there is none for the same User.
// Requests and tabs that expire together share one refresh, as each refresh retires the token before it.
const renew = (refused) =>
  withSessionLock(async () => {
    const current = readSession();
    if (!current || userOf(current) !== userOf(refused)) return null;
    if (current.refresh_token !== refused.refresh_token) return current;
    // An unreachable server throws here, or answers with an error below. Either way the session is kept.
    const response = await send("/api/auth/refresh", json("POST", { refresh_token: current.refresh_token }));
    // Without locks, another tab may have sent this token first and not yet stored the answer.
    if (response.status === 401 && !navigator.locks) await new Promise((resolve) => setTimeout(resolve, 1000));
    const latest = readSession();
    // Changed while waiting: by a new sign-in, or by another tab where there are no locks.
    if (latest?.refresh_token !== current.refresh_token) {
      return latest && userOf(latest) === userOf(refused) ? latest : null;
    }
    if (response.status === 401) {
      endSession();
      return null;
    }
    if (!response.ok) throw failure(response);
    const tokens = await response.json();
    storeSession(tokens);
    return tokens;
  });

async function request(path, options) {
  const session = readSession();
  let response = await send(path, options, session);
  if (response.status === 401 && session) {
    const renewed = await renew(session);
    if (renewed) response = await send(path, options, renewed);
  }
  if (!response.ok) throw failure(response);
  return response;
}

export const register = async (details) => (await request("/api/auth/register", json("POST", details))).json();

export const logIn = async (details) => (await request("/api/auth/login", json("POST", details))).json();

export const fetchMe = async () => (await request("/api/auth/me")).json();

// Takes no lock, so that a stalled refresh cannot delay it. That refresh finds the session gone and stores nothing.
export const logOut = async () => {
  const session = readSession();
  if (!session) return;
  // The next person to sign in starts on the Overview.
  window.location.hash = "";
  clearSession();
  try {
    await send("/api/auth/logout", json("POST", { refresh_token: session.refresh_token }));
  } catch {
    // This browser has forgotten the tokens either way.
  }
};

export const fetchCompanies = async () => (await request("/api/companies")).json();

export const createCompany = async (company) =>
  (
    await request("/api/companies", json("POST", company))
  ).json();

export const updateCompany = (id, changes) => request(`/api/companies/${id}`, json("PATCH", changes));

export const fetchCompany = async (id) => (await request(`/api/companies/${id}`)).json();

export const scheduleInterview = async (companyId, round) =>
  (await request(`/api/companies/${companyId}/rounds`, json("POST", round))).json();

export const updateRound = (id, changes) => request(`/api/rounds/${id}`, json("PATCH", changes));

export const deleteRound = (id) => request(`/api/rounds/${id}`, { method: "DELETE" });

export const deleteCompany = (id) => request(`/api/companies/${id}`, { method: "DELETE" });
