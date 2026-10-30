import test from "node:test";
import assert from "node:assert/strict";
import { legacyDestination } from "../lib/redirects.ts";
test("legacy entry points preserve program intent", () => {
  assert.equal(legacyDestination("/Coach"), "/coaches");
  assert.equal(
    legacyDestination("/Program/Spring/Spring-Rascals-Learn-To-Play"),
    "/programs/little-rascals",
  );
  assert.equal(legacyDestination("/programs/little-rascals"), null);
  assert.equal(legacyDestination("/About"), "/about");
  assert.equal(
    legacyDestination("/Coach/Bio/Mike-Di%20Stefano"),
    "/coaches/mike-di-stefano",
  );
  assert.equal(
    legacyDestination("/Program/Summer/Summer-Girls-Prospects-Hockey"),
    "/programs/girls-prospects",
  );
  assert.equal(
    legacyDestination("/Program/Winter/Xmas-3-on-3"),
    "/programs/christmas-3-on-3",
  );
});
