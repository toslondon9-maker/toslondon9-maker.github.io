import assert from "node:assert/strict";
import test from "node:test";
import { resourcesPage } from "../src/pages/resources.mjs";
import { siteData } from "../content/site-data.mjs";

test("resources are grouped by study purpose and remain scannable in both languages", () => {
  const english = resourcesPage(siteData, "en").body;
  const spanish = resourcesPage(siteData, "es").body;
  for (const title of ["Study the method", "Put it into practice", "Listen and reflect", "Review your progress", "Explore further"]) {
    assert.ok(english.includes(title), title);
  }
  assert.match(english, /data-i18n="resources\.group\.study\.title"/);
  assert.match(spanish, /Estudia el método/);
  assert.match(spanish, /Llévalo a la práctica/);
  assert.match(english, /href="\/start-free\/"[^>]*data-i18n="resources\.link\.startFree"/);
});

test("Haanel quote wall remains available but is collapsed below practical resources", () => {
  const html = resourcesPage(siteData, "en").body;
  const disclosure = html.indexOf('class="resourcesPage__quotesDisclosure"');
  const grid = html.indexOf('class="resourcesPage__grid"');
  assert.ok(disclosure > grid);
  assert.match(html, /<details class="resourcesPage__quotesDisclosure"><summary/);
  assert.doesNotMatch(html, /<details class="resourcesPage__quotesDisclosure" open/);
  assert.match(html, /QUOTE WALL/);
  assert.match(html, /data-i18n="resources\.quotes\.disclosure"/);
});
