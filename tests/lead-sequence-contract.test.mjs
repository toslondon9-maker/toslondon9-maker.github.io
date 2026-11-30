import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const script = readFileSync(new URL("../integrations/google-apps-script/lead-capture.gs", import.meta.url), "utf8");

test("seven-day sequence contains one bilingual follow-up for each day 2 through 7", () => {
  for (let day = 2; day <= 7; day += 1) {
    assert.match(script, new RegExp("day: " + day + ","));
  }
  assert.match(script, /if \(row\[LEAD_COLUMN_INDEX\.emailMarketing\] !== true && row\[LEAD_COLUMN_INDEX\.emailMarketing\] !== "true"\) return;/);
  assert.match(script, /if \(!next \|\| dayNumber\(current\) - dayNumber\(row\[0\]\) < next\.day - 1\) return;/);
});

test("Day 7 email directs readers to the UYP offer pages rather than bypassing offer information", () => {
  assert.match(script, /const foundationUrl = "https:\/\/unleashyourpowerwithtariq\.com\/foundation\/";/);
  assert.match(script, /const journeyUrl = "https:\/\/unleashyourpowerwithtariq\.com\/complete-journey\/";/);
  assert.doesNotMatch(script, /const foundationUrl = "https:\/\/www\.paypal\.com\/ncp\/payment\//);
  assert.doesNotMatch(script, /const journeyUrl = "https:\/\/unleashyourpowerwithtariq\.com\/master-key-system\//);
  assert.match(script, /const foundationLabel = spanish \? "Continuar con Foundation \(£97\)" : "Continue with Foundation \(£97\)";/);
});

test("follow-up trigger installer is idempotent and uses the sequence handler", () => {
  assert.match(script, /function installLeadSequenceTrigger\(\)/);
  assert.match(script, /trigger\.getHandlerFunction\(\) === handler/);
  assert.match(script, /ScriptApp\.newTrigger\(handler\)\.timeBased\(\)\.everyHours\(1\)\.create\(\)/);
});
