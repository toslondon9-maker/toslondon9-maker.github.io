import assert from "node:assert/strict";
import test from "node:test";
import { siteData } from "../content/site-data.mjs";
import { insightsIndexPage } from "../src/pages/insights-index.mjs";
import { seoGuideDefinitions, seoGuidePage } from "../src/pages/insights-seo-articles.mjs";

test("AI Master Key System Study Companion article is published in Insights with useful internal links and Article schema", () => {
  const guide = seoGuideDefinitions.find((item) => item.id === "aiStudyCompanion");
  assert.ok(guide);
  const page = seoGuidePage(siteData, guide.id);
  assert.equal(page.route, "/insights/ai-master-key-system-study-companion/");
  assert.equal(page.title, "AI Master Key System Study Companion: How It Works | UYP");
  assert.match(page.body, /three clearly labelled perspectives/);
  assert.match(page.body, /24 chapters/);
  assert.match(page.body, /Charles Haanel Study Mentor/);
  assert.match(page.body, /Helmar Rudolph Study Mentor/);
  assert.match(page.body, /Tariq Coaching Mentor/);
  assert.match(page.body, /href="\/ai-mentors\//);
  assert.match(page.body, /href="\/start-free\//);
  assert.match(page.body, /href="\/privacy\//);
  assert.equal(page.structuredData[0]["@type"], "Article");
  assert.equal(page.structuredData[0].datePublished, "2026-11-29");
  assert.equal(page.structuredData[0].mainEntityOfPage, "https://unleashyourpowerwithtariq.com/insights/ai-master-key-system-study-companion/");
  assert.match(insightsIndexPage().body, /AI Master Key System Study Companion/);
  assert.match(insightsIndexPage().body, /href="\/insights\/ai-master-key-system-study-companion\//);
});
