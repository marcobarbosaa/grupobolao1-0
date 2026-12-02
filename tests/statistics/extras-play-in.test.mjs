import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { seasonExtrasSchema } from "../../src/lib/statistics/extras.ts";

const readSeason = (id) =>
  JSON.parse(
    readFileSync(new URL(`../../src/data/statistics/${id}/extras.json`, import.meta.url), "utf8"),
  )[0];

test("Play-in era preserves original regular-season ranks and playoff seeds", () => {
  for (const id of ["season-016", "season-017", "season-018", "season-019"]) {
    const extra = readSeason(id);
    assert.equal(seasonExtrasSchema.safeParse(extra).success, true);
    assert.equal(seasonExtrasSchema.safeParse({ ...extra, seasonId: "season-015" }).success, false);
  }
});

test("Play-in does not permit qualification from eleventh place", () => {
  const extra = readSeason("season-017");
  const rows = extra.data.standings.east;
  const ninth = rows.find((row) => row.rank === 9);
  const eleventh = rows.find((row) => row.rank === 11);
  ninth.rank = 11;
  eleventh.rank = 9;
  assert.equal(seasonExtrasSchema.safeParse(extra).success, false);
});
