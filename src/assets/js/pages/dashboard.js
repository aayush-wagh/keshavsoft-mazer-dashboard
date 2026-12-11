import { fetchDashboard } from "./api.js"
import {
  escapeHtml,
  formatDate,
  formatINR,
  formatNumber,
  formatValue,
  percentChange,
  sortOrders,
  statusBadge,
} from "./format.js"

const $ = (id) => document.getElementById(id)
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
const isDark = () => document.documentElement.getAttribute("data-bs-theme") === "dark"
const PERIOD_TEXT = { "7d": "last 7 days", "30d": "last 30 days", "12m": "last 12 months" }

let revenueChart = null

function renderKpis(kpis) {
  $("kpis").innerHTML = kpis
    .map((k) => {
      const change = percentChange(k.value, k.previous)
      const up = change >= 0
      return `
      <div class="col-12 col-sm-6 col-xxl-3">
        <div class="card kpi-card">
          <div class="card-body px-4 py-4">
            <div class="d-flex align-items-center gap-3">
              <div class="stats-icon ${escapeHtml(k.color)} flex-shrink-0"><i class="bi bi-${escapeHtml(k.icon)}" aria-hidden="true"></i></div>
              <div class="min-w-0">
                <h6 class="text-muted font-semibold mb-1">${escapeHtml(k.label)}</h6>
                <p class="kpi-value mb-0">${formatValue(k.value, k.format)}</p>
              </div>
            </div>
            ${
              change === null
                ? ""
                : `<p class="mb-0 mt-3 small">
                    <span class="badge bg-light-${up ? "success" : "danger"}">
                      <i class="bi bi-arrow-${up ? "up" : "down"}-short" aria-hidden="true"></i><span class="visually-hidden">${up ? "Up" : "Down"} </span>${Math.abs(change)}%
                    </span>
                    <span class="text-muted">vs last period</span>
                  </p>`
            }
          </div>
        </div>
      </div>`
    })
    .join("")
}

function chartTheme() {
  const dark = isDark()
  return {
    theme: { mode: dark ? "dark" : "light" },
    colors: [dark ? "#4f80ec" : "#2357d9"],
    grid: { borderColor: dark ? "#2c2c3d" : "#eef0f4" },
    chart: { background: "transparent" },
  }
}

function renderRevenue(revenue, period) {
  const { labels, values } = revenue[period]
  $("revenue-total").textContent =
    `${formatINR(values.reduce((a, b) => a + b, 0))} in the ${PERIOD_TEXT[period]}`

  const series = [{ name: "Revenue", data: values }]
  if (revenueChart) {
    revenueChart.updateOptions({ series, xaxis: { categories: labels } })
    return
  }

  const el = $("chart-revenue")
  el.innerHTML = ""
  el.classList.remove("placeholder-glow")
  revenueChart = new window.ApexCharts(el, {
    ...chartTheme(),
    chart: {
      ...chartTheme().chart,
      type: "area",
      height: 320,
      fontFamily: "inherit",
      toolbar: { show: false },
      zoom: { enabled: false },
      animations: { enabled: !reduceMotion, easing: "easeinout", speed: 400 },
    },
    series,
    dataLabels: { enabled: false },
    stroke: { curve: "smooth", width: 2 },
    fill: { type: "gradient", gradient: { shadeIntensity: 1, opacityFrom: 0.28, opacityTo: 0, stops: [0, 95] } },
    markers: { size: 0, hover: { size: 5 } },
    xaxis: {
      categories: labels,
      tickAmount: 8,
      axisBorder: { show: false },
      axisTicks: { show: false },
      labels: { rotate: 0, hideOverlappingLabels: true },
      tooltip: { enabled: false },
    },
    yaxis: { labels: { formatter: (v) => formatINR(v, { compact: true }) } },
    tooltip: { y: { formatter: (v) => formatINR(v) } },
    responsive: [{ breakpoint: 576, options: { xaxis: { tickAmount: 4 } } }],
  })
  revenueChart.render()
}

function renderCategories(categories) {
  const total = categories.reduce((sum, c) => sum + c.value, 0)
  const list = $("categories")
  list.classList.remove("placeholder-glow")
  list.innerHTML = [...categories]
    .sort((a, b) => b.value - a.value)
    .map((c) => {
      const share = Math.round((c.value / total) * 100)
      return `
      <li>
        <div class="d-flex justify-content-between gap-2 mb-1">
          <span>${escapeHtml(c.name)}</span>
          <span class="tabular"><span class="fw-bold">${formatINR(c.value, { compact: true })}</span>
            <span class="text-muted">· ${share}%</span></span>
        </div>
        <div class="progress meter" role="progressbar" aria-label="${escapeHtml(c.name)} share"
             aria-valuenow="${share}" aria-valuemin="0" aria-valuemax="100">
          <div class="progress-bar" style="width:${share}%"></div>
        </div>
      </li>`
    })
    .join("")
}

function renderRecentOrders(orders) {
  const body = $("recent-orders")
  body.classList.remove("placeholder-glow")
  body.innerHTML = sortOrders(orders, "date", "desc")
    .slice(0, 6)
    .map(
      (o) => `
      <tr>
        <td><a href="invoices.html?q=${encodeURIComponent(o.id)}" class="fw-bold text-nowrap">${escapeHtml(o.id)}</a>
            <small class="d-block d-sm-none text-muted">${escapeHtml(o.customer)}</small></td>
        <td class="d-none d-sm-table-cell">${escapeHtml(o.customer)}</td>
        <td class="d-none d-md-table-cell text-nowrap">${formatDate(o.date)}</td>
        <td class="text-end tabular text-nowrap">${formatINR(o.amount)}
            <span class="d-block d-sm-none mt-1">${statusBadge(o.status)}</span></td>
        <td class="d-none d-sm-table-cell">${statusBadge(o.status)}</td>
      </tr>`
    )
    .join("")
}

function renderTopProducts(products) {
  const body = $("top-products")
  body.classList.remove("placeholder-glow")
  body.innerHTML = products
    .map(
      (p) => `
      <tr>
        <td><span class="d-block fw-semibold">${escapeHtml(p.name)}</span>
            <small class="text-muted">${escapeHtml(p.sku)}</small></td>
        <td class="text-end tabular">${formatNumber(p.units)}</td>
        <td class="text-end tabular text-nowrap">${formatINR(p.revenue, { compact: true })}</td>
      </tr>`
    )
    .join("")
}

function renderUpdatedAt(iso) {
  const when = new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Kolkata",
  }).format(new Date(iso))
  $("updated-at").textContent = `Updated ${when} IST`
}

async function load() {
  const retry = $("retry")
  retry.disabled = true
  $("load-error").classList.add("d-none")
  try {
    const data = await fetchDashboard()
    renderUpdatedAt(data.generatedAt)
    renderKpis(data.kpis)
    renderCategories(data.salesByCategory)
    renderRecentOrders(data.orders)
    renderTopProducts(data.topProducts)

    const selected = () => document.querySelector('input[name="period"]:checked').value
    renderRevenue(data.revenue, selected())
    document.querySelectorAll('input[name="period"]').forEach((input) =>
      input.addEventListener("change", () => renderRevenue(data.revenue, selected()))
    )
  } catch (err) {
    console.error(err)
    $("updated-at").textContent = "Figures unavailable"
    $("load-error-text").textContent = "Couldn’t load the latest figures. Check your connection and try again."
    $("load-error").classList.remove("d-none")
  } finally {
    retry.disabled = false
  }
}

// Mazer's dark toggle flips data-bs-theme on <html>; keep the chart in step with it.
new MutationObserver(() => revenueChart?.updateOptions(chartTheme())).observe(document.documentElement, {
  attributes: true,
  attributeFilter: ["data-bs-theme"],
})

$("retry").addEventListener("click", load)
load()
