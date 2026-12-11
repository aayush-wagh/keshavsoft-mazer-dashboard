import { fetchDashboard } from "./api.js"
import { escapeHtml, filterOrders, formatDate, formatINR, sortOrders, statusBadge } from "./format.js"

const $ = (id) => document.getElementById(id)
const search = $("search")
const statusSelect = $("status")
const headers = document.querySelectorAll("th[data-key]")

// Newest first by default; ?q= comes from the dashboard's "Recent invoices" links.
const state = { orders: [], key: "date", dir: "desc" }
search.value = new URLSearchParams(location.search).get("q") ?? ""

function render() {
  const rows = sortOrders(
    filterOrders(state.orders, { query: search.value, status: statusSelect.value }),
    state.key,
    state.dir
  )
  const total = rows.reduce((sum, o) => sum + o.amount, 0)
  $("result-count").textContent = `${rows.length} of ${state.orders.length} · ${formatINR(total)}`

  headers.forEach((th) => {
    const active = th.dataset.key === state.key
    th.setAttribute("aria-sort", active ? (state.dir === "asc" ? "ascending" : "descending") : "none")
    th.querySelector(".sort-btn").toggleAttribute("data-active", active)
    th.querySelector(".bi").className = `bi bi-${active ? (state.dir === "asc" ? "sort-up" : "sort-down") : "arrow-down-up"}`
  })

  $("rows").innerHTML = rows.length
    ? rows
        .map(
          (o) => `
      <tr>
        <td><span class="fw-bold text-nowrap">${escapeHtml(o.id)}</span>
            <small class="d-block d-sm-none text-muted">${escapeHtml(o.customer)}</small></td>
        <td class="d-none d-sm-table-cell">${escapeHtml(o.customer)}</td>
        <td class="d-none d-md-table-cell text-nowrap">${formatDate(o.date)}</td>
        <td class="d-none d-lg-table-cell">${escapeHtml(o.paymentMode)}</td>
        <td class="text-end tabular text-nowrap">${formatINR(o.amount)}
            <span class="d-block d-sm-none mt-1">${statusBadge(o.status)}</span></td>
        <td class="d-none d-sm-table-cell">${statusBadge(o.status)}</td>
      </tr>`
        )
        .join("")
    : `<tr><td colspan="6" class="text-center text-muted py-5">
         No invoices match these filters.
         <button type="button" class="btn btn-link p-0 align-baseline" id="clear">Clear filters</button>
       </td></tr>`
}

async function load() {
  $("load-error").classList.add("d-none")
  try {
    const { orders } = await fetchDashboard()
    state.orders = orders
    const statuses = [...new Set(orders.map((o) => o.status))].sort()
    statusSelect.innerHTML =
      `<option value="all">All statuses</option>` +
      statuses.map((s) => `<option value="${escapeHtml(s)}">${escapeHtml(s)}</option>`).join("")
    $("rows").classList.remove("placeholder-glow")
    render()
  } catch (err) {
    console.error(err)
    $("load-error").classList.remove("d-none")
  }
}

search.addEventListener("input", render)
statusSelect.addEventListener("change", render)
headers.forEach((th) =>
  th.querySelector(".sort-btn").addEventListener("click", () => {
    const key = th.dataset.key
    state.dir = state.key === key && state.dir === "asc" ? "desc" : "asc"
    state.key = key
    render()
  })
)
$("rows").addEventListener("click", (e) => {
  if (e.target.id !== "clear") return
  search.value = ""
  statusSelect.value = "all"
  render()
  search.focus()
})
$("retry").addEventListener("click", load)
load()
