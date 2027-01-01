async function request(path, options) {
  const response = await fetch(path, options);
  if (!response.ok) throw new Error(`Request failed: ${response.status}`);
  return response;
}

export const fetchCompanies = async () => (await request("/api/companies")).json();

export const removeSamples = () => request("/api/samples", { method: "DELETE" });
