export async function fetchCompanies() {
  const response = await fetch("/api/companies");
  if (!response.ok) throw new Error(`Request failed: ${response.status}`);
  return response.json();
}
