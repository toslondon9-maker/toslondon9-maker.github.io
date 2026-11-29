import assert from "node:assert/strict";
import test from "node:test";
import { homePage } from "../src/pages/home.mjs";
import { coachingPage } from "../src/pages/coaching.mjs";
import { startFreePage } from "../src/pages/start-free.mjs";
import { siteData } from "../content/site-data.mjs";
import { seoGuideDefinitions, seoGuidePage } from "../src/pages/insights-seo-articles.mjs";

test("SEO metadata connects problem-aware searches to the free lead magnet and coaching offer", () => {
  const home = homePage();
  const coaching = coachingPage();
  const free = startFreePage();

  assert.match(home.title, /Unleash Your Power \| Master Key System Coaching with Tariq/);
  assert.match(home.description, /focus, concentration and mental discipline/i);
  assert.match(coaching.title, /Master Key System Coaching/);
  assert.match(coaching.description, /24-week Master Key System coaching course/i);
  assert.match(free.title, /7 Days to Change the Way You Use Your Mind/);
  assert.match(free.description, /seven guided lessons/i);

  for (const page of [home, coaching, free]) {
    assert.ok(page.description.length >= 80 && page.description.length <= 180);
    assert.ok(page.title.length <= 70);
  }
});

test("the lead-generation SEO plan documents the keyword-to-page map and all funnel stages", async () => {
  const { readFile } = await import("node:fs/promises");
  const plan = await readFile("docs/seo/organic-search-and-lead-conversion-plan.md", "utf8");

  for (const section of [
    "## Keyword-to-page map",
    "### Stage 1 — Search foundations",
    "### Stage 2 — Landing-page relevance and internal links",
    "### Stage 3 — Lead-magnet conversion",
    "### Stage 4 — Nurture and qualification",
    "### Stage 5 — Paid conversion",
    "### Stage 6 — Acquisition and iteration",
    "## Measurement dashboard requirements",
    "## Acceptance gates",
  ]) assert.ok(plan.includes(section), `Missing plan section: ${section}`);
});


test("every SEO guide links readers to the free introduction, Foundation and Complete Journey", () => {
  for (const guide of seoGuideDefinitions) {
    const page = seoGuidePage(siteData, guide.id);
    assert.match(page.body, /href="\\/start-free\\/"/, guide.id + " free introduction link");
    assert.match(page.body, /href="\\/foundation\\/"/, guide.id + " Foundation link");
    assert.match(page.body, /href="\\/complete-journey\\/"/, guide.id + " Complete Journey link");
  }
});
