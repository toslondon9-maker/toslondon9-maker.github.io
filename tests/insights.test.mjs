import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { homePage } from "../src/pages/home.mjs";
import { insightsCoursePage } from "../src/pages/insights-course-works.mjs";
import { insightsIndexPage } from "../src/pages/insights-index.mjs";
import { insightsPrinciplesPage } from "../src/pages/insights-principles.mjs";
import { insightsIntroductionPage } from "../src/pages/insights-introduction.mjs";
import { insightsWorldWithinPage } from "../src/pages/insights-world-within.mjs";
import { insightsJourneyPage, insightsLawAttractionPage, insightsPeoplePage } from "../src/pages/insights-source-article.mjs";
import { insightsFoundationDevelopmentPage, insightsFoundationFirstStepPage, insightsFoundationQAPage, insightsPersonalCoachingPage } from "../src/pages/insights-source-article.mjs";
import { insightsMasterKeyDeepDivePage, insightsHowToStudyPage, insightsEnergyAttentionPage, insightsLifeRebuiltPage, insightsFoundationRestartPage, insightsFamiliarPage } from "../src/pages/insights-source-article.mjs";
import { siteData } from "../content/site-data.mjs";
import { articleReadingMinutes, insightsArticles, renderInsightCard } from "../src/insights.mjs";
import { seoGuideDefinitions, seoGuidePage } from "../src/pages/insights-seo-articles.mjs";


test("Master Key System deep-dive article is indexed with translated page metadata and Article structured data", () => {
  const english = insightsMasterKeyDeepDivePage(undefined, "en");
  const spanish = insightsMasterKeyDeepDivePage(undefined, "es");
  assert.equal(english.route, siteData.routes.insightsMasterKeyDeepDive);
  assert.match(english.body, /The Master Key System: A Source-Led 24-Week Study Companion/);
  assert.match(english.body, /metaphysical Law of Attraction/);
  assert.match(english.body, /The 24 weeks, in the order Haanel gives them/);
  assert.match(english.body, /START YOUR 7 DAYS/);
  assert.match(english.body, /master-key-system-24-week-deep-dive\.pdf/);
  assert.match(spanish.body, /data-i18n="insights.masterKeyDeepDive.heading"/);
  assert.equal(english.structuredData[0]["@type"], "Article");
  assert.equal(english.structuredData[0].datePublished, "2026-11-12");
  assert.match(english.body, /data-i18n="insights.publicationDateMasterKeyDeepDive"/);
  assert.match(english.body, /The diagrams in this companion are modern UYP study aids/);
  for (const exercise of ["Visualising a familiar place", "The photograph", "Visualising a friend", "Tracing the battleship to its origins", "Visualising a plant", "The geometric drawing", "Desire and faith", "Unity with the Universal", "The individual as part of the whole", "Harmony", "Insight", "Happiness and harmony as states of consciousness", "Concentration without strain", "The power to create", "Sustained concentration and appearances", "The Silence and spiritual unity", "Truth", "Spirit meeting spirit", "The spiritual “I” and service", "The Truth and continued discernment"]) assert.match(english.body, new RegExp(exercise));
  for (const diagram of ["mks-24-week-progression.svg", "mks-weeks-1-4-foundation.svg", "mks-weeks-5-10-visualisation.svg", "mks-weeks-11-24-contemplation.svg"]) assert.match(english.body, new RegExp(diagram));
  assert.match(english.body, /15 to 30 minutes/);
  assert.match(english.body, /line, square, circle, point, cone and colour changes/);
  assert.match(english.body, /I am whole, perfect, strong, powerful, loving, harmonious and happy/);
  assert.ok((english.body.match(/class="insightArticle__diagram"/g) ?? []).length >= 4);
  assert.match(insightsIndexPage().body, new RegExp(`href="${siteData.routes.insightsMasterKeyDeepDive}"`));
  assert.match(homePage().body, new RegExp(`href="${siteData.routes.insightsMasterKeyDeepDive}"`));
});

test("homepage presents the Insights & Guides preview before its final call to action", () => {
  const body = homePage().body;
  const insightsIndex = body.indexOf('data-home-section="insights"');
  const finalPanelIndex = body.indexOf('data-home-section="final-cta"');
  assert.ok(insightsIndex >= 0);
  assert.ok(finalPanelIndex > insightsIndex);
  assert.equal((body.match(/class="insightsPreview__card[^\"]*/g) ?? []).length, 3);
  assert.match(body, new RegExp(`href="${siteData.routes.insights}"`));
  assert.match(body, /data-i18n="home\.final\.start"/);
  assert.doesNotMatch(body, /data-home-section="next-step"/);
});

test("the course article exposes bilingual content, internal links and CTA", () => {
  const english = insightsCoursePage(undefined, "en");
  const spanish = insightsCoursePage(undefined, "es");
  assert.equal(english.route, siteData.routes.insightsCourse);
  assert.match(english.body, /How the Unleash Your Power 24-Week Master Key System Course Works/);
  assert.match(english.body, /Foundation/);
  assert.match(english.body, /Visualisation/);
  assert.match(english.body, /Concentration/);
  assert.match(english.body, /Integration &amp; Mastery/);
  assert.match(english.body, new RegExp(`href="${siteData.routes.startFree}"`));
  assert.match(english.body, new RegExp(`href="${siteData.routes.coaching}"`));
  assert.match(english.body, new RegExp(`href="${siteData.routes.masterKeySystem}"`));
  assert.match(spanish.body, /curso de 24 semanas/);
});

test("the course article includes canonical SEO metadata and Article breadcrumbs", () => {
  const page = insightsCoursePage();
  assert.equal(page.titleKey, "insights.courseWorks.metaTitle");
  assert.equal(page.descriptionKey, "insights.courseWorks.metaDescription");
  assert.equal(page.structuredData[0]["@type"], "Article");
  assert.match(page.structuredData[0].mainEntityOfPage, /how-the-24-week-master-key-system-course-works/);
});

test("insights presentation uses scoped responsive layout hooks", () => {
  const page = insightsCoursePage();
  assert.match(page.body, /class="insightArticle/);
  assert.match(homePage().body, /class="insightsPreview/);
});

test("the Insights hub links the branded collection articles", () => {
  const page = insightsIndexPage();
  assert.equal(page.route, siteData.routes.insights);
  assert.match(page.body, new RegExp(`href="${siteData.routes.insightsIntroduction}"`));
  assert.match(page.body, new RegExp(`href="${siteData.routes.insightsPrinciples}"`));
  assert.match(page.body, new RegExp(`href="${siteData.routes.insightsWorldWithin}"`));
  assert.match(page.body, new RegExp(`href="${siteData.routes.insightsJourney}"`));
  assert.match(page.body, new RegExp(`href="${siteData.routes.insightsLawAttraction}"`));
  assert.match(page.body, /data-i18n="insights\.hub\.heading"/);
  assert.match(page.body, /href="\/"[^>]*data-i18n="insights\.hub\.homeLink"/);
  assert.equal((page.body.match(/class="insightsPreview__card"/g) ?? []).length, 20);
  assert.match(page.body, new RegExp(`href="${siteData.routes.insightsLifeRebuilt}"`));
  assert.match(page.body, new RegExp(`href="${siteData.routes.insightsEnergyAttention}"`));
  assert.equal((page.body.match(/data-i18n="insights\.publicationDate"/g) ?? []).length, 5);
  assert.match(page.body, /data-i18n="insights\.publicationDatePeople"/);
  assert.match(page.body, /data-i18n="insights\.publicationDateHaanel"/);
  assert.match(page.body, new RegExp(`href="${siteData.routes.insightsHaanelBiography}"`));
  assert.ok(page.body.indexOf("The Advantages of Personal Master Key System Coaching") < page.body.indexOf("What Students Develop During the Foundation Stage"));
  assert.ok(page.body.indexOf("What Students Develop During the Foundation Stage") < page.body.indexOf("10 People Connected to The Master Key System"));
  assert.match(page.body, new RegExp(`href="${siteData.routes.insightsPersonalCoaching}"`));
  assert.doesNotMatch(page.body, /href="[^"]*undefined[^"]*"/);
});

test("all 20 Insights articles have sequential numbers and consistent reading times, with PDFs where available", () => {
  assert.equal(insightsArticles.length, 20);
  insightsArticles.forEach(([id], index) => {
    const minutes = articleReadingMinutes[id];
    assert.ok(Number.isInteger(minutes) && minutes > 0, `${id} has a valid reading-time estimate`);
    const card = renderInsightCard({ id, href: `/insights/${id}/` });
    assert.match(card, new RegExp(`insightsPreview__number[^>]*>${String(index + 1).padStart(2, "0")}</span>`));
    if (id !== "masterKeyDeepDive") assert.match(card, new RegExp(`href="/downloads/[^"]+\\.pdf" download`));
    assert.match(card, new RegExp(`${minutes}-minute read`));
  });
});

test("the how-to-study preview resolves to its published article route", () => {
  const page = insightsIndexPage();
  assert.match(page.body, new RegExp(`href="${siteData.routes.insightsHowToStudy}"`));
  assert.doesNotMatch(page.body, /href="\/insights\/undefined"/);
});

test("the how-to-study article is registered with exact source title, SEO and PDF", () => {
  const page = insightsHowToStudyPage();
  assert.equal(page.route, "/insights/how-to-study-the-master-key-system/");
  assert.equal(page.titleKey, "insights.howToStudy.metaTitle");
  assert.equal(page.descriptionKey, "insights.howToStudy.metaDescription");
  assert.match(page.body, /How to Study the Master Key System: A Practical Daily Routine/);
  assert.match(page.body, /A practical daily Master Key System routine/);
  assert.match(page.body, /<ul>/);
  assert.match(page.body, /<table/);
  assert.match(page.body, /Start your 7 days/);
  assert.match(page.body, /href="\/downloads\/how-to-study-the-master-key-system\.pdf"/);
  assert.equal(page.structuredData[0].mainEntityOfPage, "https://unleashyourpowerwithtariq.com/insights/how-to-study-the-master-key-system/");
});

test("the energy-attention article is registered with its source image, SEO, CTA and PDF", () => {
  const page = insightsEnergyAttentionPage();
  assert.equal(page.route, "/insights/energy-goes-where-attention-flows/");
  assert.equal(page.titleKey, "insights.energyAttention.metaTitle");
  assert.equal(page.descriptionKey, "insights.energyAttention.metaDescription");
  assert.match(page.body, /Energy Goes Where Attention Flows: How I Used a 90-Day Vision to Change My Weight/);
  assert.match(page.body, /82 kg became 75 kg/);
  assert.match(page.body, /energy-goes-where-attention-flows-82kg-75kg\.png/);
  assert.match(page.body, /Visualization kept the destination in front of me/);
  assert.match(page.body, /href="\/start-free\/"/);
  assert.match(page.body, /href="\/downloads\/energy-goes-where-attention-flows\.pdf"/);
  assert.equal(page.structuredData[0].mainEntityOfPage, "https://unleashyourpowerwithtariq.com/insights/energy-goes-where-attention-flows/");
});

test("the life-rebuilt article preserves its supplied source, SEO metadata and free-experience link", () => {
  const page = insightsLifeRebuiltPage();
  assert.equal(page.route, "/insights/how-i-rebuilt-my-life-from-the-inside-out/");
  assert.equal(page.title, "How I Rebuilt My Life from the Inside Out | Tariq Saddique");
  assert.equal(page.description, "After losing his business, falling into debt and facing serious illness, Tariq Saddique rebuilt his inner world through meditation and the Master Key System. Discover the story behind Unleash Your Power.");
  assert.match(page.body, /How I Rebuilt My Life from the Inside Out/);
  for (const heading of ["When life forced me to stop", "Inspiration opened the door", "Searching for the deeper source", "From reading to disciplined practice", "My internal compass changed", "A different quality of life", "Why I created Unleash Your Power with Tariq", "Your life may need a new direction—not a new identity"]) {
    assert.match(page.body, new RegExp(heading.replace(/[.*+?^${}()|[\]\\]/g, "\\    assert.match(page.body, new RegExp(heading.replace(/[.*+?^${}()|[\\]\\]/g, "\\$&")));")));
  }
  assert.match(page.body, /href="\/start-free\/"/);
  assert.match(page.body, /unleashyourpowerwithtariq\.com\/start-free/);
  assert.equal(page.structuredData[0]["@type"], "Article");
  assert.equal(page.structuredData[0].headline, "How I Rebuilt My Life from the Inside Out");
  assert.equal(page.structuredData[0].mainEntityOfPage, "https://unleashyourpowerwithtariq.com/insights/how-i-rebuilt-my-life-from-the-inside-out/");
  const source = readFileSync("content/insights-article-how-i-rebuilt-my-life-from-the-inside-out.md", "utf8");
  assert.equal((source.match(/\S+/g) ?? []).length, 1603);
  assert.match(source, /## Suggested SEO details/);
});

test("the Foundation restart article is registered in the Insights collection", () => {
  assert.equal(siteData.routes.insightsFoundationRestart, "/insights/when-life-feels-like-it-has-fallen-apart/");
  const page = insightsIndexPage();
  assert.match(page.body, new RegExp(`href="${siteData.routes.insightsFoundationRestart}"`));
  const article = insightsFoundationRestartPage();
  assert.equal(article.title, "When Life Feels Like It Has Fallen Apart | The Foundation");
  assert.equal(article.route, siteData.routes.insightsFoundationRestart);
  assert.match(article.body, /What’s included in The Foundation/);
  assert.equal((article.body.match(/<ul>/g) ?? []).length, 2);
  assert.equal((article.body.match(/<li>/g) ?? []).length, 10);
  assert.match(article.body, /href="https:\/\/unleashyourpowerwithtariq\.com\/foundation\/"/);
  assert.equal(article.structuredData[0].datePublished, "2026-10-02");
});

test("the energy-attention PDF is a non-empty PDF generated from the article source", () => {
  const pdf = readFileSync("downloads/energy-goes-where-attention-flows.pdf");
  assert.ok(pdf.length > 1000);
  assert.equal(pdf.subarray(0, 8).toString(), "%PDF-1.4");
  assert.match(pdf.toString("latin1"), /Energy Goes Where Attention Flows/);
  assert.match(pdf.toString("latin1"), /Health note/);
});

test("the how-to-study PDF is a non-empty A4 PDF generated from the article source", () => {
  const pdf = readFileSync("downloads/how-to-study-the-master-key-system.pdf");
  assert.ok(pdf.length > 1000);
  assert.equal(pdf.subarray(0, 8).toString(), "%PDF-1.4");
  assert.match(pdf.toString("latin1"), /How to Study the Master Key System/);
  assert.match(pdf.toString("latin1"), /Begin 7 Days to Change the Way You Use Your Mind/);
});

test("the Insights hub gives bilingual readers a contextual free-study CTA and existing booking choice", () => {
  const english = insightsIndexPage(undefined, "en").body;
  const spanish = insightsIndexPage(undefined, "es").body;
  const bookingMessage = encodeURIComponent("Hi Tariq, I’d like to book a free 15-minute call to discuss Unleash Your Power.");

  assert.match(english, /Start 7 Days to Change the Way You Use Your Mind, or book a free 15-minute WhatsApp call to ask a question before you begin\./);
  assert.match(english, /BOOK A FREE 15-MINUTE CALL/);
  assert.match(english, new RegExp(`href="https://calendly\\.com/tariq-unleashyourpowerwithtariq"`));
  assert.match(english, /data-i18n="insights\.cta\.hubContextual">Not sure where to begin\? Start with the free 7-Day Experience\./);
  assert.ok(english.indexOf("Not sure where to begin?") > english.indexOf("Energy Goes Where Attention Flows"));
  assert.ok(english.indexOf("Not sure where to begin?") < english.indexOf("How to Study the Master Key System"));
  assert.match(english, /target="_blank" rel="noopener noreferrer"/);
  assert.match(spanish, /Empieza 7 días para cambiar la forma en que usas tu mente o reserva una llamada gratuita de 15 minutos por WhatsApp para hacer una pregunta antes de empezar\./);
  assert.match(spanish, /RESERVAR UNA LLAMADA GRATUITA DE 15 MINUTOS/);
  assert.match(spanish, /data-i18n="insights\.cta\.hubContextual">¿No sabes por dónde empezar\? Empieza con la experiencia gratuita de 7 días\./);
});

test("the principles article contains all eight principles, careful Tact guidance and the PDF CTA", () => {
  const english = insightsPrinciplesPage(undefined, "en");
  const spanish = insightsPrinciplesPage(undefined, "es");
  for (const principle of ["Truth", "Tact", "Loyalty", "Individuality", "Courage", "Accumulation", "Constructiveness", "Sagacity"]) assert.match(english.body, new RegExp(principle));
  assert.match(english.body, /sympathy, understanding/);
  assert.match(english.body, /not weakness or people-pleasing/);
  assert.match(english.body, /START YOUR 7 DAYS/);
  assert.match(english.body, /href="\/downloads\/eight-principles-master-key-system\.pdf" download/);
  assert.match(english.body, new RegExp(`href="${siteData.routes.startFree}"`));
  assert.match(english.body, new RegExp(`href="${siteData.routes.masterKeySystem}"`));
  assert.match(english.body, new RegExp(`href="${siteData.routes.mksLineage}"`));
  assert.match(english.body, new RegExp(`href="${siteData.routes.coaching}"`));
  assert.match(english.body, new RegExp(`href="${siteData.routes.resources}"`));
  assert.match(spanish.body, /Tacto/);
  assert.doesNotMatch(spanish.body, />insights\.principles\.[^<]*</);
  assert.equal(english.structuredData[0]["@type"], "Article");
  assert.equal(english.structuredData[0].datePublished, "2026-09-10");
  assert.match(english.body, /Published 10 September 2026/);
});

test("the introduction and world-within articles render bilingual content, links and PDF downloads", () => {
  for (const [page, route, pdf, phrase] of [[insightsIntroductionPage(), siteData.routes.insightsIntroduction, "charles-haanel-master-key-system-introduction.pdf", "The mind as a creative power"], [insightsWorldWithinPage(), siteData.routes.insightsWorldWithin, "world-within-and-world-without.pdf", "The world within"]]) {
    assert.equal(page.route, route);
    assert.match(page.body, new RegExp(phrase));
    assert.match(page.body, /DOWNLOAD THIS ARTICLE AS A PDF/);
    assert.match(page.body, new RegExp(`/downloads/${pdf}`));
    assert.match(page.body, new RegExp(`href="${siteData.routes.startFree}"`));
    assert.match(page.body, new RegExp(`href="${siteData.routes.masterKeySystem}"`));
    assert.equal(page.structuredData[0]["@type"], "Article");
  }
  assert.match(insightsIntroductionPage(undefined, "es").body, /La mente como poder creativo/);
  assert.match(insightsWorldWithinPage(undefined, "es").body, /El mundo interior/);
});

test("the two source articles preserve supplied wording, PDF links and BOOK YOUR CALL", () => {
  const journey = insightsJourneyPage();
  const law = insightsLawAttractionPage();
  assert.match(journey.body, /The Master Key System: A 24-Week Journey of Personal Development/);
  assert.match(journey.body, /href="\/downloads\/master-key-system-24-week-journey\.pdf" download/);
  assert.match(journey.body, /BOOK YOUR CALL/);
  assert.match(law.body, /The Law of Attraction: Week 18 and the Transformation of Completing the Master Key System/);
  assert.match(law.body, /href="\/downloads\/law-of-attraction-week-18\.pdf" download/);
  assert.match(law.body, /BOOK YOUR CALL/);
  assert.equal(journey.structuredData[0]["@type"], "Article");
  assert.equal(law.structuredData[0]["@type"], "Article");
  assert.equal(journey.structuredData[0].datePublished, "2026-09-10");
  assert.equal(law.structuredData[0].datePublished, "2026-09-10");
  assert.match(journey.body, /Published 10 September 2026/);
  assert.match(law.body, /Published 10 September 2026/);
});

test("the connected-people article preserves supplied content, date, sources and structured data", () => {
  const english = insightsPeoplePage(undefined, "en");
  const spanish = insightsPeoplePage(undefined, "es");
  assert.equal(english.route, siteData.routes.insightsPeople);
  assert.match(english.body, /10 People Connected to The Master Key System—and What We Can Learn from Them/);
  assert.match(english.body, /Published 11 September 2026/);
  assert.match(english.body, /href="\/downloads\/10-people-connected-to-the-master-key-system\.pdf" download/);
  assert.match(english.body, /BOOK YOUR CALL/);
  assert.match(english.body, /Sources and Further Reading/);
  assert.match(english.body, /target="_blank" rel="noopener noreferrer"/);
  assert.match(spanish.body, /data-i18n="insights\.people\.heading"/);
  assert.equal(english.structuredData[0].datePublished, "2026-09-11");
  assert.equal(english.structuredData[0].author.name, "Tariq Saddique");
  assert.equal(english.structuredData[0].publisher.name, "Unleash Your Power");
  assert.match(english.description, /Discover ten people connected/);
});

test("the three Foundation articles are published as separate dated source articles", () => {
  const pages = [insightsFoundationDevelopmentPage(), insightsFoundationFirstStepPage(), insightsFoundationQAPage()];
  assert.deepEqual(pages.map((page) => page.route), [siteData.routes.insightsFoundationDevelopment, siteData.routes.insightsFoundationFirstStep, siteData.routes.insightsFoundationQA]);
  for (const page of pages) {
    assert.match(page.body, /Published 11 September 2026/);
    assert.match(page.body, /START YOUR 7 DAYS/);
    assert.match(page.body, /BOOK YOUR CALL/);
    assert.match(page.body, /calendly\.com\/tariq-unleashyourpowerwithtariq/);
    assert.equal(page.structuredData[0].datePublished, "2026-09-11");
  }
  const qa = pages[2].body;
  for (const number of [1, 10, 11, 20, 21, 30, 31, 40]) assert.match(qa, new RegExp(`${number}\\.`));
});

test("personal coaching article is visible and linked from the homepage/archive", () => {
  const page = insightsPersonalCoachingPage();
  assert.match(page.body, /The Advantages of Personal Master Key System Coaching/);
  assert.match(page.body, /START YOUR 7 DAYS/);
  assert.match(page.body, /BOOK YOUR CALL/);
  assert.match(page.body, /advantages-personal-master-key-system-coaching\.pdf/);
});

test("the two new article PDFs are valid downloadable files", () => {
  for (const file of ["downloads/master-key-system-24-week-journey.pdf", "downloads/law-of-attraction-week-18.pdf", "downloads/10-people-connected-to-the-master-key-system.pdf", "downloads/when-life-feels-like-it-has-fallen-apart.pdf", "downloads/how-i-rebuilt-my-life-from-the-inside-out.pdf"]) {
    assert.equal(readFileSync(new URL(`../${file}`, import.meta.url)).subarray(0, 5).toString(), "%PDF-");
  }
});

test("every published article has one free-experience hook, a 24-week journey hook, and no payment link", () => {
  const articles = [insightsCoursePage, insightsIntroductionPage, insightsWorldWithinPage, insightsPrinciplesPage];

  for (const renderArticle of articles) {
    const body = renderArticle(undefined, "en").body;
    const startHooks = body.match(/<a\b(?=[^>]*href="\/start-free\/")[^>]*>START YOUR 7 DAYS<\/a>/g) ?? [];

    assert.equal(startHooks.length, 1, "article has one primary free-experience CTA");
    assert.match(body, /<a\b(?=[^>]*href="\/master-key-system\/")[^>]*data-i18n="insights\.cta\.viewJourney"/);
    assert.doesNotMatch(body, /paypal\.com/i);
  }
});

test("the Does Any of This Feel Familiar article is registered with a branded downloadable PDF", () => {
  assert.equal(siteData.routes.insightsFamiliar, "/insights/does-any-of-this-feel-familiar/");
  const page = insightsIndexPage();
  assert.match(page.body, /data-i18n="insights.preview.familiar.readingTime"/);
  assert.match(page.body, new RegExp(`href="${siteData.routes.insightsFamiliar}"`));
  assert.match(page.body, /href="\/downloads\/does-any-of-this-feel-familiar\.pdf" download/);
  const article = insightsFamiliarPage();
  assert.equal(article.route, siteData.routes.insightsFamiliar);
  assert.equal(article.structuredData[0].datePublished, "2026-11-04");
  for (const challenge of ["Overthinking", "Scattered Focus", "Procrastination", "Self-Doubt", "Emotional Reactivity", "Repeating Old Patterns", "Feeling Overwhelmed", "Lack of Direction", "Fear of Getting It Wrong", "Harsh Inner Dialogue", "Inconsistent Discipline", "Living for Approval", "Dwelling on the Past", "Constant Comparison", "A Loss of Purpose"]) assert.match(article.body, new RegExp(challenge));
  assert.match(article.body, /href="\/downloads\/does-any-of-this-feel-familiar\.pdf" download/);
  assert.match(article.body, /href="\/start-free\/"/);
  assert.match(article.body, /not therapy, mental-health treatment or a promise of specific results/i);
});


test("all SEO guides are generated as indexable routes with metadata, internal links and hub discovery", () => {
  assert.equal(seoGuideDefinitions.length, 11);
  const hub = insightsIndexPage().body;
  for (const guide of seoGuideDefinitions) {
    const page = seoGuidePage(siteData, guide.id);
    assert.equal(page.route, siteData.routes[guide.routeKey]);
    assert.equal(page.title, guide.metaTitle);
    assert.equal(page.description, guide.description);
    assert.equal(page.structuredData[0]["@type"], "Article");
    assert.equal(page.structuredData[0].keywords, guide.keyword);
    assert.match(page.body, /href="\\/start-free\\/"/);
    assert.match(page.body, /href="\\/foundation\\/"/);
    assert.match(hub, new RegExp(guide.slug));
  }
});
