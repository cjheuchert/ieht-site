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
});
