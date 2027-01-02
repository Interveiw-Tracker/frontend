const json = (method, body) => ({ method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });

async function request(path, options) {
  const response = await fetch(path, options);
  if (!response.ok) {
    throw Object.assign(new Error(`Request failed: ${response.status}`), { status: response.status });
  }
  return response;
}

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
