import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { historicalTeamCodes } from "../src/lib/historical-team-codes.ts";

const root = new URL("../src/data/statistics/", import.meta.url);

test("every season affiliation resolves to a team code shown in that season's standings", () => {
  const extrasBySeason = new Map();
  for (const season of readdirSync(root)) {
    const url = new URL(`${season}/extras.json`, root);
    if (!existsSync(url)) continue;
    const latest = JSON.parse(readFileSync(url, "utf8")).sort((a, b) => b.revision - a.revision)[0];
    extrasBySeason.set(season, latest.data.standings);
  }

  const hidden = [];
  for (const season of readdirSync(root)) {
    const url = new URL(`${season}/teamHistory.json`, root);
    if (!existsSync(url)) continue;
    const standings = extrasBySeason.get(season);
    const codes = standings && [...standings.west, ...standings.east].map((row) => row.team);
    for (const { playerId, teamId } of JSON.parse(readFileSync(url, "utf8"))) {
      const code = historicalTeamCodes[teamId];
      if (!code || (codes && !codes.includes(code)))
        hidden.push(`${season}: ${playerId}@${teamId}`);
    }
  }
  assert.deepEqual(hidden, []);
});
