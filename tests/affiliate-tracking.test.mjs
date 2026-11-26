import assert from "node:assert/strict";
import test from "node:test";
import { captureAffiliateAttribution, getStoredAffiliateCode, sanitiseAffiliateCode } from "../assets/affiliate-tracking.mjs";

function storage(initial = {}) {
  const values = new Map(Object.entries(initial));
  return { getItem: (key) => values.get(key) ?? null, setItem: (key, value) => values.set(key, value), removeItem: (key) => values.delete(key), values };
}

test("affiliate codes are sanitised and limited to safe characters", () => {
  assert.equal(sanitiseAffiliateCode("  Maria<script>2026!! "), "Maria2026");
  assert.equal(sanitiseAffiliateCode("a_b-c"), "a_b-c");
  assert.equal(sanitiseAffiliateCode("!!!"), "");
});

test("first-touch attribution persists indefinitely and cannot be overwritten", () => {
  const store = storage();
  const first = captureAffiliateAttribution({ search: "?ref=tariq", pathname: "/start-free/" }, store, 1_000);
  assert.equal(first.affiliate_code, "tariq");

  const twoYearsLater = 1_000 + (2 * 365 * 24 * 60 * 60 * 1000);
  const later = captureAffiliateAttribution({ search: "?ref=second", pathname: "/coaching/" }, store, twoYearsLater);
  assert.equal(later.affiliate_code, "tariq");
  assert.equal(getStoredAffiliateCode(store), "tariq");
});

test("a later visit without a ref parameter does not erase stored attribution", () => {
  const store = storage();
  captureAffiliateAttribution({ search: "?ref=tariq", pathname: "/start-free/" }, store, 1_000);
  const later = captureAffiliateAttribution({ search: "", pathname: "/start-free/" }, store, 9_000_000_000);
  assert.equal(later.affiliate_code, "tariq");
  assert.equal(getStoredAffiliateCode(store), "tariq");
});

test("existing legacy 60-day records remain valid after the retention policy change", () => {
  const store = storage({
    "uyp-affiliate-attribution": JSON.stringify({
      affiliate_code: "tariq",
      affiliate_first_seen: 1_000,
      affiliate_last_seen: 1_000,
      landing_page: "/start-free/"
    })
  });
  assert.equal(getStoredAffiliateCode(store), "tariq");
});
