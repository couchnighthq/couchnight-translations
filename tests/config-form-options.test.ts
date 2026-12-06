// The admin plugin settings form on CouchNight web can fill a dropdown with choices that a
// plugin serves live (couchnight-web#10). These tests check the two strings the form shows
// while it loads those choices and when it cannot load them.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { REPO } from "./helpers.ts";

/** The keys the plugin settings form needs for live choices. */
const OPTION_KEYS = [
  "web.admin.plugins.configForm.optionsLoading",
  "web.admin.plugins.configForm.optionsFailed",
];

const en = JSON.parse(readFileSync(join(REPO, "catalog", "en.arb"), "utf8")) as Record<string, unknown>;

test("config form: live-options keys are web-only with a description", () => {
  for (const key of OPTION_KEYS) {
    assert.equal(typeof en[key], "string", key);
    assert.notEqual(en[key], "", key);
    const meta = en[`@${key}`] as { description?: string; "x-platforms"?: string[]; placeholders?: object };
    assert.ok(meta?.description?.trim(), `${key} has a description`);
    assert.deepEqual(meta["x-platforms"], ["web"], `${key} is web-only`);
    assert.equal(meta.placeholders, undefined, `${key} has no placeholders`);
  }
});
