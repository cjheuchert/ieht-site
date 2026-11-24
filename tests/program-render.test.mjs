import assert from "node:assert/strict";
import test from "node:test";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { createRequire } from "node:module";
import ts from "typescript";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";

const require = createRequire(import.meta.url);
const root = path.resolve(import.meta.dirname, "..");
const cache = new Map();
function load(file) {
  file = path.resolve(root, file);
  if (cache.has(file)) return cache.get(file);
  const source = fs.readFileSync(file, "utf8");
  const code = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true } }).outputText;
  const module = { exports: {} };
  const localRequire = name => {
    if (name === "next/link") return ({ children, ...props }) => React.createElement("a", props, children);
    if (!name.startsWith(".")) return require(name);
    const resolved = path.resolve(path.dirname(file), name);
    return load([resolved, resolved + ".ts", resolved + ".tsx"].find(candidate => fs.existsSync(candidate)));
  };
  vm.runInNewContext(code, { module, exports: module.exports, require: localRequire, Date, Intl, Map, Number, String });
  cache.set(file, module.exports);
  return module.exports;
}
const { ProgramTemplate } = load("lib/puck/program-template.tsx");
const { ProgramCard } = load("lib/puck/program-card.tsx");
const program = { id: "catalog", slug: "summer-camp", name: "Summer Camp", category: "Camps", summary: "Training" };
const offering = { id: "u9", program_id: "catalog", program_type: "clinic", name: "Camp U9", season: "Summer", year: 2027, venue: "Rink", birth_year_min: 2018, birth_year_max: 2019, capacity: 20, enrolled_count: 5, price_cents: 12000, currency: "CAD", tax_note: "GST additional", status: "published", registration_url: "https://example.com/register" };
const sessions = [
  { id: "later", offering_id: "u9", starts_at: "2027-07-13T16:00:00Z", ends_at: "2027-07-13T17:00:00Z", venue: "Rink", status: "cancelled" },
  { id: "first", offering_id: "u9", starts_at: "2027-07-12T16:00:00Z", ends_at: "2027-07-12T17:30:00Z", venue: "Rink", status: "scheduled" },
  { id: "other", offering_id: "u11", starts_at: "2027-07-11T16:00:00Z", ends_at: "2027-07-11T17:30:00Z", venue: "Other Rink", status: "scheduled" },
];
const render = (component, props) => renderToStaticMarkup(React.createElement(component, props));

test("clinic details show ordered sessions, cancellations, fees and registration", () => {
  const html = render(ProgramTemplate, { program, offering, sessions });
  for (const expected of ["Camp U9", "Session schedule", "90 min", "Cancelled", "15 of 20 spaces available", "Register now", "1 scheduled"]) assert.ok(html.includes(expected), expected);
  const table = html.slice(html.indexOf("<tbody>"));
  assert.ok(table.indexOf("Jul 12") < table.indexOf("Jul 13"));
  assert.ok(!table.includes("Other Rink"));
  assert.match(table, /<th scope="row">Jul 13, 2027<span class="session-cancelled">Cancelled<\/span><\/th>/);
  assert.ok(html.includes("Scroll to view all session details."));
  assert.ok(html.indexOf("program-back-bar") < html.indexOf("program-detail-banner"));
});
test("team program never shows sessions or invented date placeholders", () => {
  const html = render(ProgramTemplate, { program, offering: { ...offering, program_type: "team" }, sessions });
  assert.ok(html.includes("Program registration"));
  assert.ok(html.includes("Register now"));
  for (const excluded of ["Session schedule", "program-session-table", "Dates &amp; registration", "To be announced", "90 min", "Upcoming availability"]) assert.ok(!html.includes(excluded), excluded);
});
test("age-group card is a single link to its own registration details", () => {
  const html = render(ProgramCard, { program, offering });
  assert.equal((html.match(/<a /g) || []).length, 1);
  assert.ok(html.includes('href="/programs/summer-camp/u9"'));
  assert.ok(html.includes("Camp U9"));
  assert.ok(html.includes("2018–2019"));
});
