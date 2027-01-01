async function request(path, options) {
  const response = await fetch(path, options);
  if (!response.ok) throw new Error(`Request failed: ${response.status}`);
  return response;
}

export const fetchCompanies = async () => (await request("/api/companies")).json();

export const createCompany = async (company) =>
  (
    await request("/api/companies", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(company),
    })
  ).json();
