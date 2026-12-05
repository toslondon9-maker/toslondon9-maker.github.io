import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { siteData } from "../content/site-data.mjs";
import { routeRenderers } from "../src/routes.mjs";

const curriculumScript = readFileSync(new URL("../assets/curriculum.mjs", import.meta.url), "utf8");

function curriculumPage(language = "en") {
  return routeRenderers[siteData.routes.masterKeySystem](siteData, language).body;
}

test("Master Key page provides the calm 24-chapter Study Room around the preserved curriculum", () => {
  const html = curriculumPage();
  assert.match(html, /<h1[^>]*>Master Key System: 24-Week Study Guide and Course<\/h1>/);
  assert.match(html, /<summary>[\s\S]*?<strong>One Consciousness – One Power<\/strong>/);
  assert.equal((html.match(/class="mksStudyRoom__chapter"/g) ?? []).length, 24);
  assert.equal((html.match(/data-week="\d+"/g) ?? []).length, 24);
  assert.equal((html.match(/class="mksStudyRoom__qa"/g) ?? []).length, 240);
  assert.equal((html.match(/class="mksStudyRoom__complete"/g) ?? []).length, 24);
  assert.match(html, /Study → Practise → Reflect → Apply/);
  assert.doesNotMatch(html, /READY TO GO DEEPER\?|EXPLORE THE 24-WEEK PROGRAMME|Full teaching is only available to enrolled members/);
  assert.doesNotMatch(html, /START YOUR 7 DAYS|EXPLORE THE METHOD|GET THE MKS BOOK/);
  for (const [stage, range] of [["Foundation", "Chapters 1–4"], ["Visualisation", "Chapters 5–11"], ["Concentration", "Chapters 12–18"], ["Integration & Mastery", "Chapters 19–24"]]) {
    assert.match(html, new RegExp(stage));
    assert.match(html, new RegExp(range));
  }
});

test("Visualisation weeks 5–11 include their matching Google Photos guided lesson videos", () => {
  const html = curriculumPage();
  const videoIds = [
    "AF1QipMtV7Ctl8KA6U_Y3SJ_wchEsw4PQfv20PksVXRe",
    "AF1QipP1KL7z6ekU0N79DY0NacD7g_E_2NH3aV38uHG_",
    "AF1QipNRbSfLNV91n1KOO5awnZVzo5HCYF4PW2iQBEZL",
    "AF1QipNYmPMF-GVD_tU5KMt_vk_LO4Us_pZ071_tlDMA",
    "AF1QipNo1_it53jQwwA5qWiF_FbrJx91jRtz_D_nlhEI",
    "AF1QipMDF2cAsWnGwCrv3M3q65sIjILEdLQlEcgrGMm6",
    "AF1QipM0_FOtc69j8ZW26v0sTqT_w0Tlhz6bWjOJfv7o",
  ];
  for (let week = 5; week <= 11; week += 1) {
    assert.match(html, new RegExp(String.raw`aria-label="Watch the Week ${week} Master Key lesson video`));
    assert.match(html, new RegExp(videoIds[week - 5]));
    assert.match(html, new RegExp(String.raw`<a class="weekVideo"[^>]*>.*?<\/a><h3>Introduction<\/h3>`, "s"));
  }
  const spanish = curriculumPage("es");
  assert.equal((spanish.match(/class="weekVideo"/g) ?? []).length, (html.match(/class="weekVideo"/g) ?? []).length);
});

test("each of the 24 weekly study chapters includes its matching local audio lesson", () => {
  const html = curriculumPage();
  assert.equal((html.match(/class="mksStudyRoom__audio"/g) ?? []).length, 24);
  for (let week = 1; week <= 24; week += 1) {
    assert.match(html, new RegExp(String.raw`data-audio-week="${week}"[\s\S]*?src="https://media\.unleashyourpowerwithtariq\.com/Lesson_${week}\.mp3"`));
  }
  const spanish = curriculumPage("es");
  assert.match(spanish, /AUDIO SEMANAL/);
  assert.match(spanish, /Escucha esta grabación complementaria/);
  assert.equal((spanish.match(/class="mksStudyRoom__audio"/g) ?? []).length, 24);
});

test("MKS lesson and answer material is collapsed with keyboard-accessible controls", () => {
  const html = curriculumPage();
  assert.doesNotMatch(html, /<details[^>]+open/);
  assert.equal((html.match(/<h3>About the exercise<\/h3>/g) ?? []).length, 28);
  assert.equal((html.match(/class="mksStudyRoom__qa"/g) ?? []).length, 240);
});

test("MKS source content and client controls remain available", () => {
  const source = readFileSync(new URL("../content/master-key-curriculum.html", import.meta.url), "utf8");
  const client = readFileSync(new URL("../assets/curriculum.mjs", import.meta.url), "utf8");
  assert.match(source, /One Consciousness - One Power/);
  assert.match(source, /The Truth shall set you free/);
  assert.match(client, /mksStudyRoom__select/);
  assert.match(client, /data-complete-week/);
  assert.match(client, /uyp-mks-study-progress/);
  assert.match(client, /scrollIntoView/);
});

test("MKS Study Room uses the four approved visual stage banners without promotional overlays", () => {
  const html = curriculumPage();
  for (const image of ["foundation-chapters-1-4.svg", "visualisation-chapters-5-11.svg", "concentration-chapters-12-18.svg", "integration-mastery-chapters-19-24-v2.svg"]) {
    assert.match(html, new RegExp(image));
  }
  assert.equal((html.match(/class="mksStudyRoom__visualNavLink"/g) ?? []).length, 4);
  assert.equal((html.match(/class="mksStudyRoom__stageBanner"/g) ?? []).length, 4);
  assert.doesNotMatch(html, /pricing|coaching CTA|start your free 7 days/i);
});

test("MKS Study Room synchronizes the active sidebar stage and chapter while scrolling", () => {
  assert.match(curriculumScript, /IntersectionObserver/);
  assert.match(curriculumScript, /aria-current/);
  assert.match(curriculumScript, /mksStudyRoom__currentTitle/);
});

test("MKS Study Room stays structurally aligned in English and Spanish", () => {
  const english = curriculumPage("en");
  const spanish = curriculumPage("es");
  for (const marker of ["mksStudyRoom", "mksStudyRoom__select", "mksStudyRoom__chapter", "mksStudyRoom__qa", "Foundation", "Visualisation", "Concentration", "Integration &amp; Mastery"]) {
    assert.equal((english.match(new RegExp(marker, "g")) ?? []).length, (spanish.match(new RegExp(marker, "g")) ?? []).length, marker);
  }
});

test("Study Room responsive styles keep the content bounded and keyboard focus visible", () => {
  const css = readFileSync(new URL("../assets/platform.css", import.meta.url), "utf8");
  const sidebarRule = css.match(/\.mksStudyRoom__sidebar\s*\{[^}]*\}/s)?.[0] ?? "";
  assert.doesNotMatch(sidebarRule, /position:\s*sticky/);
  assert.match(css, /\.mksStudyRoom\s*\{[^}]*overflow-x:\s*clip/s);
  assert.match(css, /\.mksStudyRoom__lesson\s*\{[^}]*max-width:\s*760px/s);
  assert.match(css, /\.mksStudyRoom__stageBanner img\s*\{[^}]*width:\s*100%[^}]*height:\s*auto/s);
  assert.match(css, /\.mksStudyRoom__stageBanner:focus-visible/);
  assert.match(css, /@media \(max-width:\s*768px\)[\s\S]*\.mksStudyRoom__layout[\s\S]*grid-template-columns:\s*minmax\(0, 1fr\)/s);
});
