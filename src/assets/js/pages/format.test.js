import { test } from "node:test"
import assert from "node:assert/strict"
import {
  formatINR,
  formatDate,
  percentChange,
  escapeHtml,
  filterOrders,
  sortOrders,
} from "./format.js"

const orders = [
  { id: "INV-1", customer: "Sharma Traders", date: "2026-12-01", amount: 5000, status: "Paid" },
  { id: "INV-2", customer: "Mehta Pharma", date: "2026-12-03", amount: 12000, status: "Pending" },
  { id: "INV-3", customer: "Iyer & Sons", date: "2026-11-28", amount: 800, status: "Paid" },
]

test("formatINR uses Indian digit grouping", () => {
  assert.equal(formatINR(1921100), "₹19,21,100")
  assert.equal(formatINR(1921100, { compact: true }), "₹19.2L")
})

test("formatDate does not shift the day across time zones", () => {
  assert.equal(formatDate("2026-12-01"), "1 Dec 2026")
})

test("percentChange rounds to one decimal and handles a zero baseline", () => {
  assert.equal(percentChange(312, 287), 8.7)
  assert.equal(percentChange(128, 131), -2.3)
  assert.equal(percentChange(10, 0), null)
})

test("escapeHtml neutralises markup", () => {
  assert.equal(escapeHtml(`<img src=x onerror="alert(1)">`), "&lt;img src=x onerror=&quot;alert(1)&quot;&gt;")
  assert.equal(escapeHtml("Iyer & Sons"), "Iyer &amp; Sons")
})

test("filterOrders matches id or customer, case-insensitive, plus status", () => {
  assert.deepEqual(filterOrders(orders, { query: "mehta" }).map((o) => o.id), ["INV-2"])
  assert.deepEqual(filterOrders(orders, { query: "inv-3" }).map((o) => o.id), ["INV-3"])
  assert.deepEqual(filterOrders(orders, { status: "Paid" }).map((o) => o.id), ["INV-1", "INV-3"])
  assert.equal(filterOrders(orders, { query: "  ", status: "all" }).length, 3)
})

test("sortOrders sorts numbers and strings both ways without mutating input", () => {
  assert.deepEqual(sortOrders(orders, "amount").map((o) => o.amount), [800, 5000, 12000])
  assert.deepEqual(sortOrders(orders, "date", "desc").map((o) => o.id), ["INV-2", "INV-1", "INV-3"])
  assert.deepEqual(sortOrders(orders, "customer").map((o) => o.id), ["INV-3", "INV-2", "INV-1"])
  assert.equal(orders[0].id, "INV-1")
})
