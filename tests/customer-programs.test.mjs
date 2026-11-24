import assert from "node:assert/strict";
import test from "node:test";
import { customerPrograms, matchesProgram, birthYearLabel, featuredPrograms, programPath } from "../lib/puck/customer-programs.ts";

const catalog = { id: "catalog", slug: "summer-camp", name: "Summer Camp", category: "Camps", summary: "Learn on the ice" };
const base = { id: "u9", program_id: "catalog", program_type: "clinic", name: "Summer Camp U9", status: "published", season: "Summer", year: 2027, venue: "Burnaby", birth_year_min: 2018, birth_year_max: 2019 };
const u11 = { ...base, id: "u11", name: "Summer Camp U11", birth_year_min: 2016, birth_year_max: 2017, venue: "Vancouver" };
const team = { ...base, id: "team", name: "Steelers U9", program_type: "team", season: "Spring" };

test("one customer program per age group; draft/orphan offerings never become cards", () => {
  const result = customerPrograms([catalog], [base, u11, { ...base, id: "draft", status: "draft" }, { ...base, id: "orphan", program_id: "missing" }]);
  assert.deepEqual(result.map(entry => entry.offering.id), ["u9", "u11"]);
  assert.equal(programPath(catalog, base), "/programs/summer-camp/u9");
});
test("filters apply to the same age-group registration, without sibling leakage", () => {
  const choices = customerPrograms([catalog], [base, u11, team]);
  assert.deepEqual(choices.filter(entry => matchesProgram(entry, { birth: "2018", venue: "Vancouver" })), []);
  assert.deepEqual(choices.filter(entry => matchesProgram(entry, { type: "team", season: "Spring", birth: "2019" })).map(entry => entry.offering.id), ["team"]);
  assert.deepEqual(choices.filter(entry => matchesProgram(entry, { search: " U11 " })).map(entry => entry.offering.id), ["u11"]);
});
test("birth ranges handle exact and open ended eligibility", () => {
  assert.equal(birthYearLabel({ ...base, birth_year_min: 2018, birth_year_max: 2018 }), "2018");
  assert.equal(birthYearLabel({ ...base, birth_year_min: null }), "2019 or earlier");
  assert.equal(birthYearLabel({ ...base, birth_year_max: null }), "2018 or later");
  assert.equal(birthYearLabel({ ...base, birth_year_min: null, birth_year_max: null }), "All birth years");
  assert.equal(matchesProgram({ catalog, offering: { ...base, birth_year_min: null } }, { birth: "2010" }), true);
});
test("featured selection stays bounded and prefers published over closed siblings", () => {
  const choices = featuredPrograms([catalog], [{ ...base, status: "closed" }, u11], ["summer-camp", "missing"]);
  assert.deepEqual(choices.map(entry => entry.offering.id), ["u11"]);
  assert.deepEqual(featuredPrograms([catalog], [base], ["summer-camp"], 0), []);
});
