import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { homePage, renderHome } from "../src/pages/home.mjs";
import { siteData } from "../content/site-data.mjs";
import { t } from "../content/translations.mjs";

function section(html, id) {
  const marker = `data-home-section="${id}"`;
  const markerIndex = html.indexOf(marker);
  if (markerIndex < 0) return "";
  const start = html.lastIndexOf("<section", markerIndex);
  const end = html.indexOf("</section>", markerIndex);
  return start >= 0 && end >= 0 ? html.slice(start, end + "</section>".length) : "";
}

test("homepage renders the current coaching headline, hero artwork and primary free CTA", () => {
  const html = renderHome({ language: "en" });
  assert.match(html, /<h1[^>]*data-i18n="route\.home\.heading">Master Key System Coaching for Focus, Follow-Through and Achievement<\/h1>/);
  assert.match(html, /src="\/uyp-home-hero\.jpg"/);
  assert.match(html, /href="\/start-free\/"[^>]*data-i18n="route\.home\.action"/);
  assert.match(html, /<strong>7<\/strong>/);
  assert.match(html, /<strong>24<\/strong>/);
  assert.match(html, /<strong>3<\/strong>/);
  assert.equal((html.match(/<h1[ >]/g) ?? []).length, 1);
});

test("homepage gives the free seven-day experience one clear primary hero action", () => {
  const html = renderHome({ language: "en" });
  const hero = section(html, "hero");
  assert.match(hero, /data-i18n="route\.home\.action">START YOUR 7 DAYS/);
  assert.doesNotMatch(hero, /home\.cta\.exploreJourney|EXPLORE THE METHOD|Tony Robbins/);
  assert.match(hero, /A practical way to study your thinking/);
  assert.equal((hero.match(/data-i18n="route\.home\.action"/g) ?? []).length, 2, "desktop and mobile variants point to the same primary action");
});

test("homepage follows the current concise section sequence", () => {
  const html = renderHome({ language: "en" });
  const sections = [...html.matchAll(/<section[^>]+data-home-section="([^"]+)"/g)].map((match) => match[1]);
  assert.deepEqual(sections, ["hero", "pain-points", "free-experience", "journey", "transformation-reveal", "testimonials", "offers", "why-tariq", "insights", "final-cta"]);
  assert.ok(sections.indexOf("insights") < sections.indexOf("final-cta"));
});

test("homepage places five priority pain points between the hero and free experience", () => {
  const html = renderHome({ language: "en" });
  const pains = section(html, "pain-points");
  assert.ok(pains.length > 0);
  for (const phrase of ["Scattered focus", "Inconsistent discipline", "Difficulty following through", "Self-doubt", "Repeating old patterns"]) assert.ok(pains.includes(phrase), phrase);
  assert.equal((pains.match(/class="homePainPoints__card"/g) ?? []).length, 5);
  assert.ok(html.indexOf('data-home-section="pain-points"') < html.indexOf('data-home-section="free-experience"'));
  assert.match(pains, /TRY THE FREE 7-DAY EXPERIENCE/);
  const spanish = section(renderHome({ language: "es" }), "pain-points");
  assert.match(spanish, /Falta de concentración/);
  assert.match(spanish, /Falta de constancia/);
  assert.match(spanish, /Dificultad para mantener el compromiso/);
});

test("free experience presents seven lessons, a workbook and no-purchase reassurance", () => {
  const html = section(renderHome({ language: "en" }), "free-experience");
  assert.match(html, /YOUR FREE 7-DAY EXPERIENCE/);
  assert.match(html, /Seven online lessons/);
  assert.match(html, /Workbook included/);
  assert.match(html, /No purchase required/);
  const dayList = html.match(/<ol class="homeFreeExperience__days">([\s\S]*?)<\/ol>/)?.[1] ?? "";
  assert.equal((dayList.match(/<li>/g) ?? []).length, 7);
  assert.match(html, new RegExp(`href="${siteData.routes.startFree.replaceAll("/", "\\/")}"`));
});

test("the 24-week journey presents the four progressive study stages", () => {
  const html = section(renderHome({ language: "en" }), "journey");
  const journeyText = html.replace(/<[^>]+>/g, "");
  for (const value of ["Foundation", "Weeks 1–4", "Visualisation", "Weeks 5–11", "Concentration", "Weeks 12–18", "Integration &amp; Mastery", "Weeks 19–24", "Study → Practise → Apply"]) {
    assert.ok(journeyText.includes(value), value);
  }
  assert.match(html, new RegExp(`href="${siteData.routes.masterKeySystem.replaceAll("/", "\\/")}"`));
});

test("the transformation reveal is accessible and avoids instant-result promises", () => {
  const english = section(renderHome({ language: "en" }), "transformation-reveal");
  const spanish = section(renderHome({ language: "es" }), "transformation-reveal");
  assert.match(english, /data-transformation-open/);
  assert.match(english, /<dialog[^>]+aria-labelledby="home-transformation-title"/);
  assert.match(english, /This is not a promise of instant results/);
  assert.match(english, /A 24-week journey/);
  assert.match(english, /My coaching approach is intentionally a little unorthodox/);
  assert.match(english, /Napoleon Hill/);
  assert.match(english, /Rhonda Byrne/);
  assert.match(english, /Terry Crews/);
  assert.match(english, /around 1912/);
  assert.match(english, /24 weeks\. 24 lessons\./);
  assert.match(spanish, /HAZ CLIC AQUÍ PARA DESCUBRIR TU PROCESO/);
  assert.match(spanish, /Mi enfoque de coaching es intencionadamente un poco poco convencional/);
  assert.match(spanish, /Napoleon Hill/);
  assert.match(spanish, /Rhonda Byrne/);
  assert.match(spanish, /Terry Crews/);
  assert.match(spanish, /alrededor de 1912/);
});

test("homepage testimonials retain the three supplied student experiences and disclosure", () => {
  const html = section(renderHome({ language: "en" }), "testimonials");
  for (const name of ["Paul Best", "Sandra Mildebrath", "Carmen Amaya"]) assert.ok(html.includes(name), name);
  assert.match(html, /Affiliate relationship disclosed/);
  assert.equal((html.match(/class="homeTestimonials__card"/g) ?? []).length, 3);
  assert.equal((html.match(/class="homeTestimonials__more"/g) ?? []).length, 3);
});

test("homepage offers use the canonical free, Foundation and Complete Journey routes", () => {
  const offers = section(renderHome({ language: "en" }), "offers");
  assert.match(offers, /Free 7-Day Experience/);
  assert.match(offers, /£97/);
  assert.match(offers, /£997/);
  assert.match(offers, new RegExp(`href="${siteData.routes.startFree.replaceAll("/", "\\/")}"`));
  assert.match(offers, new RegExp(`href="${siteData.routes.foundation.replaceAll("/", "\\/")}"`));
  assert.match(offers, new RegExp(`href="${siteData.routes.completeJourney.replaceAll("/", "\\/")}"`));
  assert.doesNotMatch(offers, /href="\/coaching\/"/);
});

test("Why Tariq section uses the current bilingual story and canonical profile link", () => {
  const english = section(renderHome({ language: "en" }), "why-tariq");
  const spanish = section(renderHome({ language: "es" }), "why-tariq");
  assert.match(english, /data-i18n="home\.whyTariq\.title"/);
  assert.match(english, /data-i18n="home\.whyTariq\.body\.intro"/);
  assert.match(english, /data-i18n="home\.whyTariq\.readMore">Read more/);
  assert.match(english, new RegExp(`href="${siteData.routes.aboutTariq.replaceAll("/", "\\/")}"`));
  assert.match(spanish, /data-i18n="home\.whyTariq\.title"/);
  assert.match(spanish, /data-i18n="home\.whyTariq\.body\.intro"/);
});

test("homepage insights preview and final call to action keep the free route prominent", () => {
  const html = renderHome({ language: "en" });
  const insights = section(html, "insights");
  const finalCta = section(html, "final-cta");
  assert.ok(insights.length > 0);
  assert.ok(finalCta.length > 0);
  assert.match(insights, /VIEW ALL INSIGHTS|VIEW ALL INSIGHTS &amp; GUIDES/);
  assert.match(finalCta, new RegExp(`href="${siteData.routes.startFree.replaceAll("/", "\\/")}"`));
  assert.match(finalCta, /data-i18n="home\.final\.start"/);
  assert.match(finalCta, /data-i18n="home\.cta\.whatsappQuestion"/);
  assert.match(finalCta, /data-i18n="home\.final\.method"/);
});

test("homepage content remains bilingual and route-safe", () => {
  const english = renderHome({ language: "en" });
  const spanish = renderHome({ language: "es" });
  assert.match(spanish, /EMPIEZA|EXPERIENCIA|Master Key System/);
  assert.doesNotMatch(spanish, /GET MY FREE 7-DAY INTRODUCTION|EXPLORE THE METHOD/);
  for (const html of [english, spanish]) {
    for (const href of [siteData.routes.startFree, siteData.routes.foundation, siteData.routes.completeJourney, siteData.routes.masterKeySystem, siteData.routes.aboutTariq, siteData.routes.insights]) {
      assert.match(html, new RegExp(`href="${href.replaceAll("/", "\\/")}"`));
    }
  }
});

test("homepage SEO title is sourced from the bilingual translation registry", () => {
  assert.equal(homePage(siteData, "en").title, t("route.home.metaTitle", "en"));
  assert.equal(homePage(siteData, "es").title, t("route.home.metaTitle", "es"));
  assert.equal(homePage(siteData, "en").titleKey, "route.home.metaTitle");
});

test("homepage layout styles retain responsive safeguards", async () => {
  const css = await readFile("assets/platform.css", "utf8");
  assert.match(css, /\.homeHero__proof/);
  assert.match(css, /@media \(max-width:/);
  assert.match(css, /min-width:\s*0/);
});

test("homepage final CTA keeps text links readable on its dark background", async () => {
  const css = await readFile("assets/platform.css", "utf8");
  assert.ok(css.includes(".section--night .button--text {"));
  assert.ok(css.includes("color: var(--cream);"));
});
