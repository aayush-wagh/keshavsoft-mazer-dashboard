# KeshavSoft Sales dashboard (built on Mazer)

This is my submission for KeshavSoft's Task 3 front-end assessment. It is a fork of [Mazer](https://github.com/zuramai/mazer), the MIT-licensed Bootstrap 5 admin template, turned into a sales and billing dashboard for an Indian software business. The template's hardcoded demo numbers are gone. Every figure, chart and table now loads from one mock API (`dashboard.json`), so a real backend that returns the same JSON can replace it by changing one constant.

Live demo: https://aayush-wagh.github.io/keshavsoft-mazer-dashboard/

The demo redeploys from `main` through GitHub Actions on every push.

![Dashboard in light mode](docs/screenshots/dashboard-light.png)

| Dark mode | Phone (390 px) | Invoices on a phone, dark |
|---|---|---|
| ![Dashboard in dark mode](docs/screenshots/dashboard-dark.png) | ![Dashboard on a phone](docs/screenshots/dashboard-mobile.png) | ![Invoices on a phone](docs/screenshots/invoices-mobile-dark.png) |

![Invoices page](docs/screenshots/invoices-light.png)

## Running it locally

You need Node 22 (the test script uses a glob that older Node versions don't expand). The repo pins its dependencies in `yarn.lock`, so use Yarn 1. `npx` fetches it if you don't have it installed.

```sh
git clone https://github.com/aayush-wagh/keshavsoft-mazer-dashboard.git
cd keshavsoft-mazer-dashboard
npx yarn@1 install
npx yarn@1 dev        # dev server with live reload, open the URL it prints
npx yarn@1 build      # production build into dist/
npx yarn@1 preview    # serve dist/ at http://localhost:4173
npm test              # unit tests for the data helpers
```

## What I changed

| Area | Files | Change |
|---|---|---|
| Brand and theme | `src/assets/scss/_variables.scss`, `app.scss`, `themes/dark/app-dark.scss`, `logo.svg`, `partials/footer.html`, `vite.config.js` | Brand blue `#2357d9` replaces Mazer's `#435ebe` (6.1:1 contrast with white text). The system font stack replaces Nunito. New wordmark, footer and page titles. |
| Mock API | `src/assets/static/data/dashboard.json` | One JSON document holding KPIs, revenue series, the category split, top products and 40 invoices, all in ₹. |
| Data access | `src/assets/js/pages/api.js` | `fetchDashboard()`, the only code that knows the URL. It throws on a non-2xx response. |
| Shared logic | `src/assets/js/pages/format.js` (+ `format.test.js`) | Pure functions: INR formatting with Indian digit grouping, % change, HTML escaping, invoice filter and sort, status badges. |
| Dashboard | `src/index.html`, `src/assets/js/pages/dashboard.js` | Rebuilt on Mazer's card and grid markup and bound to the API. Details below. |
| Invoices page | `src/invoices.html`, `src/assets/js/pages/invoices.js`, `src/sidebar-items.json` | New page with search, status filter and sortable columns, plus a sidebar link. |
| Page styles | `src/assets/scss/pages/dashboard.scss` | Tabular figures, KPI type, meter bars, sort buttons, press feedback, phone table layout, reduced-motion overrides. |
| Frosted header | `src/layouts/master.html`, `src/assets/scss/layouts/_header.scss`, `src/assets/static/js/components/header.js` | Sticky top bar for every page that uses the main layout. Details under design decisions. |
| Deploy | `.github/workflows/demo.yml` | Runs the tests, builds, and publishes `dist/` to the `gh-pages` branch. |

I left Mazer's component demo pages and the sidebar entries for them in place. The horizontal and RTL layout demos still load the original static `dashboard.js`, so that file stays too.

## Data contract

`API_URL` in `src/assets/js/pages/api.js` points at `assets/static/data/dashboard.json`. Vite copies `src/assets/static` into the build unchanged, so the same relative URL works in dev, in `dist/`, and on GitHub Pages. To use a real backend, set `API_URL` to an endpoint that returns this shape:

```jsonc
{
  "company": "KeshavSoft Sales",
  "currency": "INR",
  "generatedAt": "2026-12-10T18:30:00+05:30",   // shown as "Updated …" in IST
  "kpis": [
    // format: "currency" | "number"; icon: a Bootstrap Icons name; color: a Mazer stats-icon colour
    { "key": "revenue", "label": "Revenue (30 days)", "value": 1921100, "previous": 1709200,
      "format": "currency", "icon": "currency-rupee", "color": "blue" }
  ],
  "revenue": {                                     // one series per period button
    "7d":  { "labels": ["4 Dec", "…"], "values": [82800, "…"] },
    "30d": { "labels": ["…"], "values": ["…"] },
    "12m": { "labels": ["Jan", "…"], "values": ["…"] }
  },
  "salesByCategory": [ { "name": "Software licences", "value": 742000 } ],
  "topProducts": [ { "name": "Billing Pro (annual)", "sku": "KS-BP-12", "units": 86, "revenue": 412800 } ],
  "orders": [
    // status: Paid | Pending | Overdue | Refunded; date is a plain YYYY-MM-DD
    { "id": "INV-2026-1480", "customer": "Sharma Traders", "date": "2026-12-10",
      "amount": 10000, "status": "Paid", "paymentMode": "NEFT" }
  ]
}
```

The figures are made up but consistent with each other. The category split adds up to the 30-day revenue, and the average invoice value is revenue divided by invoices.

## How the binding works

Both pages are ES modules. Vite bundles them for production and transpiles them to the template's existing `chrome58` target. Each page follows the same steps:

1. The HTML renders Bootstrap `placeholder-glow` skeletons where the data will go, so the layout doesn't jump when the data arrives.
2. The page calls `fetchDashboard()`. If the request fails, it shows an alert with a "Try again" button that repeats the request.
3. Render functions turn each part of the response into markup with template literals. Every string from the API goes through `escapeHtml()` before it reaches `innerHTML`, since that's where outside data enters the page.

On the dashboard:

- The KPI cards show each value and its change against the previous period. The arrow direction is also written out as visually hidden text, so screen readers get it too.
- The revenue chart is an ApexCharts area chart. The 7D/30D/12M radio group swaps its series with `updateOptions` instead of rebuilding it.
- Mazer's dark-mode switch sets `data-bs-theme` on `<html>`. A `MutationObserver` watches that attribute and recolours the chart live. The dark-mode line colour (`#4f80ec`) is a separate, lighter step because the brand blue drops below 3:1 contrast on the dark card background.
- Sales by category is a list of meter bars with the amount and share on each row. Five close-sized parts are easier to compare that way than as donut slices.
- Each invoice number links to `invoices.html?q=<id>`, which opens the invoices page already filtered to that invoice.

On the invoices page, search and the status filter re-render the table on every keystroke or change. With 40 rows that costs nothing, so there's no debounce. The status options come from the data instead of a hardcoded list. Column headers are real `<button>`s with `aria-sort` on the `<th>`. Default order is newest first. The count line shows the matching invoices and their total. When nothing matches, the table shows an empty state with a "Clear filters" button.

## Design decisions

At phone widths, both invoice tables put the customer under the invoice number and the status badge under the amount, so no column needs sideways scrolling. The KPI cards go from one per row to two, then to four across on wide screens.

Figures use tabular numerals so columns of amounts line up, and the large KPI numbers get slightly tighter letter-spacing. The system font replaces Nunito, which also removes a font download.

The top bar works like an iOS navigation bar. It's clear while the page heading is in view. Once content scrolls under it, it turns into a translucent blurred surface (`backdrop-filter`) with a hairline shadow instead of a fixed border. After the large heading scrolls away, a compact page title fades into the bar. A scroll listener and an `IntersectionObserver` drive this. With `prefers-reduced-transparency` or `prefers-contrast: more`, the bar becomes solid.

Buttons and sort headers scale down slightly while pressed. With `prefers-reduced-motion`, chart animation, press feedback, the skeleton shimmer and the header's fade all turn off.

I didn't add any dependencies. ApexCharts, Bootstrap and Bootstrap Icons already ship with Mazer, and the tests use Node's built-in `node:test`.

## Testing

`npm test` runs `src/assets/js/pages/format.test.js`: INR grouping (`₹19,21,100`, `₹19.2L`), dates that don't shift across time zones, percentage rounding and a zero baseline, HTML escaping, and filter and sort behaviour, including that sorting doesn't mutate its input.

I checked the UI in headless Chrome at 1440 px and 390 px, in light and dark mode, against the production build. The checks covered the period switch (30, 7 and 12 points), live theme switching of the chart, search, the status filter, sorting in both directions, the `?q=` deep link, the empty state, and the error alert when the JSON is missing.

## Not included

- A real backend or authentication
- Pagination on the invoices page (40 rows don't need it)
- Mazer's RTL build of these pages

## Credits

Built on [Mazer](https://github.com/zuramai/mazer) by Saugi (zuramai), MIT licence, see [LICENSE](LICENSE). Charts by [ApexCharts](https://apexcharts.com/), icons by [Bootstrap Icons](https://icons.getbootstrap.com/). Mazer's original README (Indonesian) is still in [README_INDONESIAN.md](README_INDONESIAN.md).
