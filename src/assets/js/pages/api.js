// Single data source for every page. Point this at a real backend that
// returns the same JSON shape (see README, "Data contract") and nothing else changes.
export const API_URL = "assets/static/data/dashboard.json"

export async function fetchDashboard() {
  const res = await fetch(API_URL, { cache: "no-store" })
  if (!res.ok) throw new Error(`Request failed: ${res.status} ${res.statusText}`)
  return res.json()
}
