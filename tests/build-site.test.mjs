import assert from "node:assert/strict";
import { access, mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { renderPage } from "../src/page-shell.mjs";
import { routeRenderers } from "../src/routes.mjs";
import { siteData } from "../content/site-data.mjs";
import { buildSite } from "../tools/build-site.mjs";

test("renderPage emits semantic standalone HTML", () => {
  const html = renderPage({
    route: "/start-free/",
    language: "en",
    title: "Start Free",
    description: "Begin the free experience.",
    body: "<main><h1>Start Free</h1></main>",
    scripts: [],
  });

  assert.match(html, /^<!doctype html>/i);
  assert.match(html, /<html lang="en">/);
  assert.equal((html.match(/<h1/g) ?? []).length, 1);
  assert.doesNotMatch(html, /__VINEXT_RSC_CHUNKS__/);
});

test("renderPage escapes metadata, uses the shared shell, and defers module scripts", () => {
  const html = renderPage({
    route: "/",
    language: "en",
    title: 'A "title" & <tag>',
    description: 'A "description" & <tag>',
    body: "<main><h1>One heading</h1></main>",
    scripts: ["/assets/app.mjs"],
  });

  assert.match(html, /<title>A &quot;title&quot; &amp; &lt;tag&gt;<\/title>/);
  assert.match(html, /<meta name="description" content="A &quot;description&quot; &amp; &lt;tag&gt;">/);
  assert.match(html, /<link rel="stylesheet" href="\/assets\/platform\.css\?v=[^"]+">/);
  assert.equal((html.match(/rel="preload"/g) ?? []).length, 0);
  assert.match(html, /<header[\s>]/);
  assert.match(html, /<footer[\s>]/);
  assert.match(html, /<script type="module" src="\/assets\/app\.mjs" defer><\/script>/);
});

test("route renderers cover every canonical route with essential response copy", () => {
  const routes = [...Object.entries(siteData.routes).filter(([routeId]) => routeId !== "innerCircleEvent").map(([, route]) => route), ...siteData.experienceRoutes];
  assert.deepEqual(Object.keys(routeRenderers).sort(), [...routes].sort());

  for (const route of routes) {
    const page = routeRenderers[route](siteData);
    assert.equal(page.route, route);
    assert.match(page.body, /<main[\s>]/);
    assert.match(page.body, /<h1[\s>]/);
    assert.ok(page.title.length > 0);
    assert.ok(page.description.length > 0);
  }
});

test("buildSite writes the canonical route tree deterministically", async () => {
  const outputRoot = await mkdtemp(path.join(os.tmpdir(), "unleash-build-"));

  try {
    const first = await buildSite({ outputRoot, check: true });
    const expected = [
      "index.html",
      "master-key-system/index.html",
      "master-key-system-online-course/index.html",
      "mks-lineage/index.html",
      "helmar-rudolph/index.html",
      "helmar-rudolph/master-key-system/index.html",
      "helmar-rudolph/study-videos/index.html",
      "start-free/index.html",
      "foundation/index.html",
      "complete-journey/index.html",
      "coaching/index.html",
      "about-tariq/index.html",
      "podcasts/index.html",
      "inner-circle/index.html",
      "resources/index.html",
      "resources/study-questions/index.html",
      "resources/audio/index.html",
      "insights/how-the-24-week-master-key-system-course-works/index.html",
      "insights/master-key-system-24-week-journey/index.html",
      "insights/law-of-attraction-week-18/index.html",
      "insights/10-people-connected-to-the-master-key-system/index.html",
      "insights/what-students-develop-during-foundation-stage/index.html",
      "insights/take-your-first-step-master-key-system/index.html",
      "insights/foundation-stage-questions-and-answers/index.html",
      "insights/advantages-personal-master-key-system-coaching/index.html",
      "insights/imagine-combining-deep-meditation-personal-development/index.html",
      "insights/who-was-charles-f-haanel-life-and-legacy/index.html",
      "insights/the-power-within-charles-haanel-foreword/index.html",
      "insights/how-to-study-the-master-key-system/index.html",
      "insights/energy-goes-where-attention-flows/index.html",
      "insights/how-i-rebuilt-my-life-from-the-inside-out/index.html",
      "insights/when-life-feels-like-it-has-fallen-apart/index.html",
      "insights/does-any-of-this-feel-familiar/index.html",
      "insights/the-master-key-system-thought-concentration-law-of-attraction/index.html",
      "insights/your-next-level-starts-with-a-decision/index.html",
      "insights/index.html",
      "insights/eight-principles-master-key-system/index.html",
      "insights/introduction-charles-haanel-master-key-system/index.html",
      "insights/world-within-and-world-without/index.html",
      "insights/master-key-system-beginners-guide/index.html",
      "insights/concentration-exercises-for-beginners/index.html",
      "insights/develop-mental-discipline-daily/index.html",
      "insights/visualisation-exercises-for-goal-setting/index.html",
      "insights/set-clear-goals-and-take-action/index.html",
      "insights/master-key-system-study-journal/index.html",
      "insights/apply-master-key-system-everyday/index.html",
      "insights/improve-focus-at-work-and-home/index.html",
      "insights/choosing-a-personal-development-coach/index.html",
      "insights/after-free-master-key-system-course-foundation/index.html",
      "insights/ai-master-key-system-study-companion/index.html",
      "get-the-book/index.html",
      "ai-mentors/index.html",
      "contact/index.html",
      "faq/index.html",
      "referral/index.html",
      "privacy/index.html",
      "terms/index.html",
      "refund-policy/index.html",
      "live-coaching/index.html",
      "start-free/day-1-see-whats-running-your-life/index.html",
      "start-free/day-2-take-back-your-attention/index.html",
      "start-free/day-3-recognise-what-keeps-repeating/index.html",
      "start-free/day-4-give-your-mind-a-direction/index.html",
      "start-free/day-5-become-someone-you-can-rely-on/index.html",
      "start-free/day-6-change-from-the-inside-out/index.html",
      "start-free/day-7-make-it-part-of-how-you-live/index.html",
      "members-study-room-7f3k/index.html",
    ];

    assert.deepEqual(first.files.filter((file) => file.endsWith("index.html")), expected);
    const home = await readFile(path.join(outputRoot, "index.html"), "utf8");
    const coaching = await readFile(path.join(outputRoot, "coaching", "index.html"), "utf8");
    assert.match(home, /Charles F\. Haanel/);
    const innerCircle = await readFile(path.join(outputRoot, "inner-circle", "index.html"), "utf8");
    assert.match(innerCircle, /<h1[ >]/);
    assert.match(innerCircle, /rel="canonical" href="https:\/\/unleashyourpowerwithtariq\.com\/inner-circle\/"/);
    assert.match(coaching, /£997/);
    assert.doesNotMatch(home, /__VINEXT_RSC_CHUNKS__/);

    const masterKeyArticle = await readFile(path.join(outputRoot, "insights", "the-master-key-system-thought-concentration-law-of-attraction", "index.html"), "utf8");
    for (const diagram of ["mks-24-week-progression.svg", "mks-weeks-1-4-foundation.svg", "mks-weeks-5-10-visualisation.svg", "mks-weeks-11-24-contemplation.svg"]) {
      assert.ok(masterKeyArticle.includes(diagram), `Generated Master Key article must publish ${diagram}`);
    }
    assert.equal((masterKeyArticle.match(/class="insightArticle__diagram"/g) ?? []).length, 4);
  } finally {
    await rm(outputRoot, { recursive: true, force: true });
  }
});

test("every public route builds with unique metadata, bilingual copy hooks, and one canonical action", async () => {
  const outputRoot = await mkdtemp(path.join(os.tmpdir(), "unleash-route-shells-"));

  try {
    const result = await buildSite({ outputRoot });
    const pageFiles = result.files.filter((file) => file.endsWith("index.html"));
    assert.equal(pageFiles.length, 67);

    const globalPageFiles = pageFiles.filter((file) => [
      "index.html",
      ...Object.entries(siteData.routes)
        .filter(([routeId, route]) => routeId !== "liveCoaching" && routeId !== "innerCircleEvent" && routeId !== "masterKeySystemOnlineCourse" && route !== "/")
        .map(([, route]) => `${route.slice(1)}index.html`),
    ].includes(file));
    const pages = await Promise.all(globalPageFiles.map((file) => readFile(path.join(outputRoot, file), "utf8")));
    const titles = pages.map((page) => page.match(/<title[^>]*>(.*?)<\/title>/)?.[1]);
    const descriptions = pages.map((page) => page.match(/<meta name="description" content="([^"]+)"/)?.[1]);
    assert.equal(new Set(titles).size, pages.length);
    const descriptionOwners = new Map();
    descriptions.forEach((description, index) => {
      if (!descriptionOwners.has(description)) descriptionOwners.set(description, []);
      descriptionOwners.get(description).push(globalPageFiles[index]);
    });
    const duplicateDescriptions = [...descriptionOwners.entries()]
      .filter(([, files]) => files.length > 1)
      .map(([description, files]) => ({ description, files }));
    assert.deepEqual(duplicateDescriptions, [], "Every generated public route must have a unique meta description.");

    for (const [index, page] of pages.entries()) {
      assert.equal((page.match(/<h1[ >]/g) ?? []).length, 1, `${globalPageFiles[index]} must have exactly one page H1`);

      if (globalPageFiles[index] === "get-the-book/index.html") {
        assert.match(page, /<title>Get Your Master Key System Book \| Unleash Your Power<\/title>/);
        assert.match(page, /https:\/\/www\.amazon\.co\.uk\/Master-Key-System-Complete-Chemistry\/dp\/1250874483/);
        assert.match(page, /THE COMPLETE ORIGINAL EDITION/);
        continue;
      }

      if (globalPageFiles[index] === "ai-mentors/index.html") {
        assert.match(page, /data-ai-mentor-prompt/);
        assert.match(page, /src="\/assets\/ai-mentors\.mjs\?v=20261004-ai-study-companion-1"/);
        assert.match(page, /platform\.css\?v=20261004-ai-study-companion-1/);
        continue;
      }

      if (globalPageFiles[index] === "mks-lineage/index.html") {
        assert.match(page, /<main class="mksLineagePage"/);
        assert.match(page, /From Original Wisdom to Practical Application/);
        continue;
      }

      if (globalPageFiles[index] === "insights/how-the-24-week-master-key-system-course-works/index.html") {
      assert.match(page, /<title data-i18n="insights\.courseWorks\.metaTitle">/);
        assert.match(page, /data-i18n="insights\.courseWorks\.metaDescription"/);
        assert.match(page, /class="[^"]*insightArticle/);
        continue;
      }

      if (globalPageFiles[index] === "insights/imagine-combining-deep-meditation-personal-development/index.html") {
        assert.match(page, /data-i18n="insights\.imagineMeditation\.metaDescription"/);
        assert.match(page, /"datePublished":"2026-09-13"/);
        assert.match(page, /BOOK YOUR CALL/);
        continue;
      }

      if (globalPageFiles[index] === "insights/who-was-charles-f-haanel-life-and-legacy/index.html") {
        assert.match(page, /data-i18n="insights\.haanelBiography\.metaDescription"/);
        assert.match(page, /"datePublished":"2026-09-19"/);
        assert.match(page, /DOWNLOAD THIS ARTICLE AS A PDF|Download PDF/);
        continue;
      }

      if (globalPageFiles[index] === "insights/the-master-key-system-thought-concentration-law-of-attraction/index.html") {
        assert.match(page, /data-i18n="insights\.masterKeyDeepDive\.metaDescription"/);
        assert.match(page, /"datePublished":"2026-11-12"/);
        assert.match(page, /href="\/start-free\/"/);
        assert.match(page, /"@type":"Article"/);
        continue;
      }

      if (globalPageFiles[index] === "insights/index.html") {
        assert.match(page, /data-i18n="insights\.hub\.heading"/);
        assert.match(page, /href="\/insights\/eight-principles-master-key-system\/"/);
        continue;
      }

      if (globalPageFiles[index] === "insights/eight-principles-master-key-system/index.html") {
        assert.match(page, /data-i18n="insights\.principles\.heading"/);
        assert.match(page, /data-i18n="insights\.principles\.tactBody"/);
        assert.match(page, /href="\/downloads\/eight-principles-master-key-system\.pdf" download/);
        continue;
      }

      if (globalPageFiles[index] === "insights/introduction-charles-haanel-master-key-system/index.html" || globalPageFiles[index] === "insights/world-within-and-world-without/index.html") {
        assert.match(page, /data-i18n="insights\.(introduction|worldWithin)\.heading"/);
        assert.match(page, /DOWNLOAD THIS ARTICLE AS A PDF/);
        continue;
      }

      if (globalPageFiles[index] === "insights/master-key-system-24-week-journey/index.html" || globalPageFiles[index] === "insights/law-of-attraction-week-18/index.html") {
        assert.match(page, /data-i18n="insights\.(journey|lawAttraction)\.metaDescription"/);
        assert.match(page, /BOOK YOUR CALL/);
        continue;
      }

      if (globalPageFiles[index].startsWith("insights/energy-goes-where-attention-flows/") || globalPageFiles[index].startsWith("insights/10-people-connected-to-the-master-key-system/") || globalPageFiles[index].startsWith("insights/what-students-develop-") || globalPageFiles[index].startsWith("insights/take-your-first-step-") || globalPageFiles[index].startsWith("insights/foundation-stage-questions-") || globalPageFiles[index].startsWith("insights/advantages-personal-master-key-system-coaching/") || globalPageFiles[index].startsWith("insights/the-power-within-charles-haanel-foreword/") || globalPageFiles[index].startsWith("insights/how-to-study-the-master-key-system/")) {
        assert.match(page, /data-i18n="insights\.(energyAttention|people|foundationDevelopment|foundationFirstStep|foundationQA|personalCoaching|powerWithin|howToStudy)\.metaDescription"/);
        assert.match(page, /"datePublished":"2026-09-(11|13|19|25|26)"/);
        assert.match(page, /BOOK YOUR CALL/);
        continue;
      }

      if (globalPageFiles[index] === "insights/how-i-rebuilt-my-life-from-the-inside-out/index.html") {
        assert.match(page, /data-i18n="insights\.lifeRebuilt\.metaDescription"/);
        assert.match(page, /"datePublished":"2026-09-30"/);
        assert.match(page, /href="\/start-free\/"/);
        continue;
      }

      if (globalPageFiles[index] === "insights/when-life-feels-like-it-has-fallen-apart/index.html") {
        assert.match(page, /data-i18n="insights\.foundationRestart\.metaDescription"/);
        assert.match(page, /"datePublished":"2026-10-02"/);
        assert.match(page, /href="https:\/\/unleashyourpowerwithtariq\.com\/foundation\//);
        continue;
      }

      if (globalPageFiles[index].startsWith("insights/") && /<title>[^<]+<\/title>/.test(page)) {
        assert.match(page, /class="insightArticle/);
        assert.match(page, /href="\/complete-journey\/"/);
        continue;
      }

      assert.match(page, /<title data-i18n="(?:route|foundation|studyQuestions|insights|podcasts)\.[^"]+">/);
      assert.match(page, /<meta name="description"[^>]+data-i18n="(?:route|foundation|studyQuestions|insights|podcasts)\.[^"]+">/);

      if (globalPageFiles[index] === "start-free/index.html") {
        assert.match(page, /<main class="sevenDayDashboard"/);
        assert.match(page, /<h1 data-i18n="sevenDay\.dashboard\.title">/);
        assert.match(page, /class="routeShell__purpose" data-i18n="sevenDay\.dashboard\.intro">/);
        assert.match(page, /class="button--primary routeShell__action" href="\/start-free\/day-1-see-whats-running-your-life\/" data-i18n="sevenDay\.dashboard\.start">/);
        continue;
      }

      if (["index.html", "master-key-system/index.html", "coaching/index.html", "about-tariq/index.html", "resources/index.html", "contact/index.html"].includes(globalPageFiles[index])) {
        assert.match(page, /href="\/(?:start-free|master-key-system|coaching|contact|get-the-book)\//);
        continue;
      }

      if (globalPageFiles[index] === "master-key-system-online-course/index.html") {
        assert.match(page, /http-equiv="refresh" content="0; url=\/complete-journey\//);
        assert.match(page, /href="\/complete-journey\//);
        continue;
      }

      if (globalPageFiles[index] === "referral/index.html") {
        assert.match(page, /class="referralPage"/);
        assert.match(page, /href="#partner-link"/);
        assert.match(page, /id="personal-invite"/);
        continue;
      }

      if (globalPageFiles[index] === "resources/audio/index.html") {
        assert.match(page, /class="[^"]*resourcesAudioPage/);
        assert.match(page, /data-i18n="route\.resourcesAudio\.heading"/);
        continue;
      }

      if (globalPageFiles[index] === "foundation/index.html") {
        assert.match(page, /class="foundationPage"/);
        assert.match(page, /data-i18n="foundation\.heading"/);
        assert.match(page, /data-i18n="foundation\.cta"/);
        continue;
      }

      if (globalPageFiles[index].startsWith("helmar-rudolph/")) {
        assert.match(page, /class="mksLineagePage helmarRudolphPage"/);
        assert.match(page, /data-i18n="route\.helmarRudolph\./);
        assert.match(page, /href="\/master-key-system\/"/);
        continue;
      }

      if (globalPageFiles[index] === "complete-journey/index.html") {
        assert.match(page, /<main id="main-content" class="completeJourney">/);
        assert.match(page, /<h1 data-i18n="route\.completeJourney\.heading">/);
        assert.equal(page.split(`href="${siteData.offer.paymentUrl}"`).length - 1, 2);
        assert.ok(page.includes(`href="${siteData.routes.startFree}"`));
        continue;
      }

      if (globalPageFiles[index] === "resources/study-questions/index.html") {
        assert.match(page, /class="studyQuestionsPage"/);
        assert.match(page, /<h1 data-i18n="studyQuestions\.heading">/);
        assert.ok(page.includes('href="/downloads/master-key-study-questions.pdf"'));
        assert.ok(page.includes('href="/resources/"'));
        continue;
      }

      if (globalPageFiles[index] === "insights/does-any-of-this-feel-familiar/index.html") {
        assert.match(page, /class="insightArticle sourceInsightArticle"/);
        assert.match(page, /data-i18n="insights\.familiar\.metaDescription"/);
        assert.match(page, /data-i18n="insights\.familiar\.heading"/);
        assert.match(page, /class="insightArticle__contextualCta"[\s\S]*href="\/start-free\/"/);
        continue;
      }

      if (globalPageFiles[index] === "insights/your-next-level-starts-with-a-decision/index.html") {
        assert.match(page, /class="insightArticle sourceInsightArticle"/);
        assert.match(page, /data-i18n="insights\.nextLevel\.metaDescription"/);
        assert.match(page, /data-i18n="insights\.nextLevel\.heading"/);
        assert.match(page, /class="insightArticle__contextualCta"[\s\S]*href="\/start-free\/"/);
        continue;
      }

      if (globalPageFiles[index] === "podcasts/index.html") {
        assert.match(page, /class="podcastsPage"/);
        assert.match(page, /class="podcastsHero__lead"/);
        continue;
      }

      assert.equal((page.match(/class="routeShell__purpose"/g) ?? []).length, 1, `${globalPageFiles[index]} must have exactly one route-shell purpose`);
      assert.equal((page.match(/class="button--primary routeShell__action"/g) ?? []).length, 1, `${globalPageFiles[index]} must have exactly one primary route-shell action`);
      assert.match(page, /<h1 data-i18n="route\.[^"]+\.heading">/);
      assert.match(page, /class="routeShell__purpose" data-i18n="route\.[^"]+\.purpose">/);
      assert.match(page, /class="button--primary routeShell__action"[^>]+data-i18n="route\.[^"]+\.action">/);
    }
  } finally {
    await rm(outputRoot, { recursive: true, force: true });
  }
});

test("standalone previews include every local dependency referenced by route shells", async () => {
  const outputRoot = await mkdtemp(path.join(os.tmpdir(), "unleash-assets-"));

  try {
    const result = await buildSite({ outputRoot });
    const requiredFiles = [
      "assets/platform.css",
      "assets/ai-mentors.mjs",
      "assets/lead-capture-contract.mjs",
      "assets/seven-day-progress.mjs",
      "assets/site-language.mjs",
      "assets/site-analytics.mjs",
      "assets/site-navigation.mjs",
      "assets/site-theme.mjs",
      "content/translations.mjs",
      "images/power-key-mark.png",
      "content/seven-day-canonical.json",
      "images/haanel-tariq-portraits.jpeg",
    ];

    for (const file of requiredFiles) {
      assert.ok(result.files.includes(file), `${file} should be reported in the build manifest`);
      await access(path.join(outputRoot, file));
    }
  } finally {
    await rm(outputRoot, { recursive: true, force: true });
  }
});

test("seven-day routes load the progress module exactly once", async () => {
  const outputRoot = await mkdtemp(path.join(os.tmpdir(), "unleash-progress-assets-"));

  try {
    await buildSite({ outputRoot });
    const sevenDayFiles = [
      "start-free/index.html",
      ...siteData.experienceRoutes.map((route) => `${route.slice(1)}index.html`),
    ];

    for (const file of sevenDayFiles) {
      const html = await readFile(path.join(outputRoot, file), "utf8");
      assert.equal((html.match(/src="\/assets\/seven-day-progress\.mjs"/g) ?? []).length, 1, file);
    }
  } finally {
    await rm(outputRoot, { recursive: true, force: true });
  }
});

test("seven-day lesson pages ship the private workbook module exactly once", async () => {
  const outputRoot = await mkdtemp(path.join(os.tmpdir(), "unleash-workbook-assets-"));

  try {
    const result = await buildSite({ outputRoot });
    assert.ok(result.files.includes("assets/seven-day-workbook.mjs"));

    for (const route of siteData.experienceRoutes) {
      const html = await readFile(path.join(outputRoot, `${route.slice(1)}index.html`), "utf8");
      assert.equal((html.match(/src="\/assets\/seven-day-workbook\.mjs"/g) ?? []).length, 1, route);
      assert.match(html, /data-workbook-answer/);
    }
  } finally {
    await rm(outputRoot, { recursive: true, force: true });
  }
});

test("the AI mentor experience resolves to a generated destination", () => {
  const page = routeRenderers[siteData.routes.aiMentors](siteData);

  assert.match(page.body, /data-ai-mentor-prompt/);
  assert.match(page.body, /href="https:\/\/chatgpt\.com\/" target="_blank" rel="noopener noreferrer"/);
});

test("the committed AI mentor page contains the current client and safe fallback", async () => {
  const repositoryRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
  const html = await readFile(path.join(repositoryRoot, "ai-mentors", "index.html"), "utf8");

  assert.match(html, /data-ai-mentor-messages/);
  assert.match(html, /data-ai-mentor-new-conversation/);
  assert.match(html, /data-ai-mentor-prompt/);
  assert.match(html, /href="https:\/\/chatgpt\.com\/" target="_blank" rel="noopener noreferrer"/);
  assert.match(html, /src="\/assets\/ai-mentors\.mjs\?v=20261004-ai-study-companion-1"/);
  assert.match(html, /platform\.css\?v=20261004-ai-study-companion-1/);
});

test("the public AI mentor build uses the deployed non-secret Worker endpoint", async () => {
  const outputRoot = await mkdtemp(path.join(os.tmpdir(), "unleash-ai-mentor-security-"));
  const repositoryRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
  const secretName = ["OPENAI", "API", "KEY"].join("_");
  const publicSourceFiles = [
    "src/page-shell.mjs",
    "src/pages/ai-mentors.mjs",
    "assets/ai-mentors.mjs",
    "tools/build-site.mjs",
  ];

  try {
    const build = await buildSite({ outputRoot });
    const mentorPage = await readFile(path.join(outputRoot, "ai-mentors", "index.html"), "utf8");
    const mentorClient = await readFile(path.join(outputRoot, "assets", "ai-mentors.mjs"), "utf8");
    const endpoint = mentorPage.match(/<meta name="ai-mentor-endpoint" content="([^"]+)">/)?.[1];
    const publicSource = await Promise.all(publicSourceFiles.map((file) => readFile(path.join(repositoryRoot, file), "utf8")));
    const generatedOutput = await Promise.all(build.files.map((file) => readFile(path.join(outputRoot, file), "utf8")));

    assert.equal(endpoint, "https://unleash-your-power-ai-mentor.toslondon9.workers.dev/mentor");
    assert.doesNotMatch(endpoint, /(?:key|token|secret|bearer|password)/i);
    assert.doesNotMatch(publicSource.join("\n"), new RegExp(secretName));
    assert.doesNotMatch(generatedOutput.join("\n"), new RegExp(secretName));
    assert.doesNotMatch(mentorPage, new RegExp(secretName));
    assert.doesNotMatch(mentorClient, new RegExp(secretName));
    assert.match(mentorPage, /data-ai-mentor-prompt/);
    assert.match(mentorPage, /href="https:\/\/chatgpt\.com\/" target="_blank" rel="noopener noreferrer"/);
  } finally {
    await rm(outputRoot, { recursive: true, force: true });
  }
});

test("contact actions derive their email address from shared site data", () => {
  const data = {
    ...siteData,
    contact: { ...siteData.contact, email: "shared-data@example.test" },
  };
  const page = routeRenderers[siteData.routes.contact](data);

  assert.match(page.body, /href="mailto:shared-data@example\.test(?:\?[^\"]*)?"/);
  assert.doesNotMatch(page.body, /mailto:toslondon9@gmail\.com/);
});

test("default preview builds remove stale output without cleaning custom destinations", async () => {
  const repositoryRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
  const previewRoot = path.join(repositoryRoot, ".build-preview");
  const previewMarker = path.join(previewRoot, ".gitkeep");
  const stalePreviewFile = path.join(previewRoot, "stale", "old-page.html");
  const customRoot = await mkdtemp(path.join(os.tmpdir(), "unleash-custom-output-"));
  const customSentinel = path.join(customRoot, "keep-me.txt");

  try {
    await mkdir(path.dirname(stalePreviewFile), { recursive: true });
    await writeFile(previewMarker, "", "utf8");
    await writeFile(stalePreviewFile, "obsolete", "utf8");
    await writeFile(customSentinel, "caller-owned", "utf8");

    await buildSite();
    await assert.rejects(access(stalePreviewFile), { code: "ENOENT" });
    await access(previewMarker);

    await buildSite({ outputRoot: customRoot });
    assert.equal(await readFile(customSentinel, "utf8"), "caller-owned");
  } finally {
    await rm(customRoot, { recursive: true, force: true });
  }
});

test("the source-led Master Key PDF is generated with its illustrated study diagrams", async () => {
  const pdf = await readFile(new URL("../downloads/master-key-system-24-week-deep-dive.pdf", import.meta.url));
  const text = pdf.toString("latin1");
  assert.ok(pdf.length > 5000);
  assert.equal(pdf.subarray(0, 8).toString(), "%PDF-1.4");
  assert.match(text, /A Source-Led 24-Week Study Companion/);
  assert.match(text, /Visualising a familiar place/);
  assert.match(text, /Battleship/);
  assert.match(text, /Concentration without strain/);
});
