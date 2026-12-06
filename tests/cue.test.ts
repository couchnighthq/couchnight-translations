// Cue is the helper that answers questions in CouchNight web's chat panel. These tests check
// its strings under web.cue.* in the real catalog, and that no language translates or drops
// the name "Cue". make check only warns about a glossary breach, and its matcher ignores case
// and matches inside words (Spanish "encuentra" contains "cue"), so this file is the check
// that fails make ci.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { loadGlossary } from "../tools/lib/glossary.ts";
import { loadLocales } from "../tools/lib/locales.ts";
import { REPO } from "./helpers.ts";

type Arb = Record<string, unknown>;

/** Error codes the Cue plugin returns to the web; each has a web.cue.error.<code> message. */
const ERROR_CODES = ["no_profile", "provider_unavailable", "ask_expired", "wrong_round"];
/** Request outcomes the Cue plugin returns; each has a web.cue.outcome.<outcome> message. */
const OUTCOMES = ["requested", "waiting_for_approval", "not_allowed"];
/**
 * Refusal reasons that carry their own text (couchnight-cue#5 option b). The reason
 * requests_off shows web.cue.outcome.not_allowed, and failed shows the web's existing
 * requests.error.create, so neither needs a key here.
 */
const REFUSALS = ["already_requested", "quota_exceeded"];
/** Cue's chattiness values (couchnight-cue#14); each has an option key and a hint key. */
const CHATTINESS = ["brief", "normal", "chatty"];

/** Every Cue key, with the placeholders its message must name. */
const CUE_KEYS: Record<string, string[]> = {
  "web.cue.bubble.label": [],
  "web.cue.panel.title": [],
  "web.cue.panel.subtitle": [],
  "web.cue.panel.close": [],
  "web.cue.input.label": [],
  "web.cue.input.placeholder": [],
  "web.cue.input.send": [],
  "web.cue.thinking": [],
  "web.cue.card.play": [],
  "web.cue.card.playTitle": ["title"],
  "web.cue.card.request": [],
  "web.cue.card.requestTitle": ["title"],
  ...Object.fromEntries(OUTCOMES.map((o) => [`web.cue.outcome.${o}`, []])),
  ...Object.fromEntries(REFUSALS.map((r) => [`web.cue.refusal.${r}`, []])),
  ...Object.fromEntries(ERROR_CODES.map((c) => [`web.cue.error.${c}`, []])),
  "web.cue.errorFallback": [],
  "web.cue.retry": [],
  // The Cue settings view, opened from the gear button in the chat panel header.
  "web.cue.settings.entry.ariaLabel": [],
  "web.cue.settings.title": [],
  "web.cue.settings.subtitle": [],
  "web.cue.settings.back": [],
  "web.cue.settings.chattiness.label": [],
  ...Object.fromEntries(CHATTINESS.map((c) => [`web.cue.settings.chattiness.option.${c}`, []])),
  ...Object.fromEntries(CHATTINESS.map((c) => [`web.cue.settings.chattiness.hint.${c}`, []])),
  "web.cue.settings.saved": [],
  "web.cue.settings.loadFailed": [],
  "web.cue.settings.saveFailed": [],
  "web.cue.settings.retry": [],
};

/**
 * Languages whose translations of "CouchNight" already take endings (CHANGES-FROM-UPSTREAM.md,
 * rename passes 1 and 2). ENDINGS may add any letters after "Cue" (Finnish "Cueltä");
 * GENITIVE_S may add one "s" (German "Cues Antwort").
 */
const ENDINGS = ["fi", "et", "hu", "tr", "hr"];
const GENITIVE_S = ["da", "nb", "sv", "de"];

/**
 * Whether a translation keeps the name "Cue". The match is case-sensitive. No Latin letter
 * may come just before "Cue", so "Encuentra" does not count. After it, no Latin letter may
 * follow, except the endings above, so "Cuenta" does not count. Non-Latin text may touch the
 * name, because Japanese, Chinese and Thai write words with no space between them ("Cueに質問").
 */
export function keepsCue(message: string, tag: string): boolean {
  const after = ENDINGS.includes(tag) ? "\\p{Script=Latin}*" : GENITIVE_S.includes(tag) ? "s?" : "";
  const pattern = new RegExp(`(?<!\\p{Script=Latin})Cue${after}(?!\\p{Script=Latin})`, "u");
  return pattern.test(message);
}

function readArb(tag: string): Arb {
  return JSON.parse(readFileSync(join(REPO, "catalog", `${tag}.arb`), "utf8")) as Arb;
}

const en = readArb("en");
const cueKeys = Object.keys(en).filter((k) => k.startsWith("web.cue."));

test("cue: en.arb has every Cue key, web-only, with a description", () => {
  assert.deepEqual([...cueKeys].sort(), Object.keys(CUE_KEYS).sort());
  for (const [key, placeholders] of Object.entries(CUE_KEYS)) {
    assert.equal(typeof en[key], "string", key);
    assert.notEqual(en[key], "", key);
    const meta = en[`@${key}`] as { description?: string; "x-platforms"?: string[]; placeholders?: object };
    assert.ok(meta?.description?.trim(), `${key} has a description`);
    assert.deepEqual(meta["x-platforms"], ["web"], `${key} is web-only`);
    assert.deepEqual(Object.keys(meta.placeholders ?? {}), placeholders, `${key} placeholders`);
  }
});

test("cue: one key per plugin error code and outcome", () => {
  const under = (prefix: string) =>
    cueKeys
      .filter((k) => k.startsWith(prefix))
      .map((k) => k.slice(prefix.length))
      .sort();
  assert.deepEqual(under("web.cue.error."), [...ERROR_CODES].sort());
  assert.deepEqual(under("web.cue.outcome."), [...OUTCOMES].sort());
  assert.deepEqual(under("web.cue.refusal."), [...REFUSALS].sort());
});

test("cue: one option and hint key per chattiness value", () => {
  const under = (prefix: string) =>
    cueKeys
      .filter((k) => k.startsWith(prefix))
      .map((k) => k.slice(prefix.length))
      .sort();
  assert.deepEqual(under("web.cue.settings.chattiness.option."), [...CHATTINESS].sort());
  assert.deepEqual(under("web.cue.settings.chattiness.hint."), [...CHATTINESS].sort());
});

test("cue: glossary keeps Cue untranslated in every language", () => {
  const cue = loadGlossary(REPO).find((g) => g.term === "Cue");
  assert.ok(cue, "glossary.csv has a Cue row");
  const targets = loadLocales(REPO).targets.map((l) => l.tag);
  assert.equal(targets.length, 38);
  for (const tag of targets) assert.equal(cue.renderings.get(tag), "Cue", tag);
});

test("cue: keepsCue accepts the name with allowed endings", () => {
  assert.ok(keepsCue("Kysy Cueltä", "fi"));
  assert.ok(keepsCue("Cues Antwort", "de"));
  assert.ok(keepsCue("Cueに質問", "ja"));
  assert.ok(keepsCue("Pregunta a Cue", "es"));
});

test("cue: keepsCue rejects a translated, lower-case or extended name", () => {
  assert.ok(!keepsCue("Encuentra algo", "es"));
  assert.ok(!keepsCue("Cuenta", "es"));
  assert.ok(!keepsCue("Kysy vihjeeltä", "fi"));
  assert.ok(!keepsCue("Pregunta a cue", "es"));
  assert.ok(!keepsCue("Cues", "es"));
});

test("cue: no translation drops or translates Cue", () => {
  const withName = cueKeys.filter((k) => keepsCue(en[k] as string, "en"));
  assert.ok(withName.length > 0, "some English Cue messages name Cue");
  const failures: string[] = [];
  for (const { tag } of loadLocales(REPO).targets) {
    const arb = readArb(tag);
    for (const key of withName) {
      const message = arb[key];
      // A missing translation is make check-complete's job, not this test's.
      if (typeof message !== "string") continue;
      if (!keepsCue(message, tag)) failures.push(`${tag} ${key}: ${message}`);
    }
  }
  assert.deepEqual(failures, []);
});
