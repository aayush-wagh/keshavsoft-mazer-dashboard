// Pure helpers shared by the dashboard and orders pages. No DOM access,
// so they run under `node --test` as well as in the browser.

const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 })
const inrCompact = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  notation: "compact",
  maximumFractionDigits: 1,
})
const num = new Intl.NumberFormat("en-IN")
const day = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" })

export const formatINR = (value, { compact = false } = {}) => (compact ? inrCompact : inr).format(value)
export const formatNumber = (value) => num.format(value)

// API dates are plain "YYYY-MM-DD"; reading them as UTC keeps the day from shifting.
export const formatDate = (iso) => day.format(new Date(`${iso}T00:00:00Z`))

export function formatValue(value, format) {
  return format === "currency" ? formatINR(value) : formatNumber(value)
}

/** Change from previous to current in %, one decimal. null when there is no baseline. */
export function percentChange(current, previous) {
  if (!previous) return null
  return Math.round(((current - previous) / previous) * 1000) / 10
}

// API strings end up in innerHTML, so escape them at that boundary.
const htmlChars = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }
export const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (c) => htmlChars[c])

export function filterOrders(orders, { query = "", status = "all" } = {}) {
  const q = query.trim().toLowerCase()
  return orders.filter(
    (o) =>
      (status === "all" || o.status === status) &&
      (!q || o.id.toLowerCase().includes(q) || o.customer.toLowerCase().includes(q))
  )
}

export function sortOrders(orders, key, dir = "asc") {
  const sign = dir === "asc" ? 1 : -1
  return [...orders].sort((a, b) => {
    const x = a[key]
    const y = b[key]
    return sign * (typeof x === "number" ? x - y : String(x).localeCompare(String(y)))
  })
}

// Mazer's bg-light-* badges; the label is always shown, so status never relies on colour alone.
const statusClass = { Paid: "success", Pending: "warning", Overdue: "danger", Refunded: "secondary" }
export const statusBadge = (status) =>
  `<span class="badge bg-light-${statusClass[status] || "secondary"}">${escapeHtml(status)}</span>`
