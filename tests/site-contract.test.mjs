import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { siteData } from "../content/site-data.mjs";

test("commercial and identity values are locked", () => {
  assert.equal(siteData.founder.firstName, "Tariq");
  assert.deepEqual(siteData.stages.map(({ weeks, price }) => [weeks, price]), [
    ["1–4", 97], ["5–11", 197], ["12–18", 397], ["19–24", 497]
  ]);
  assert.deepEqual(siteData.offer, {
    separateTotal: 1188, completePrice: 997, foundingSaving: 191,
    msrpTotal: 1788, msrpSaving: 791, msrpDiscount: 44,
    paymentUrl: "https://www.paypal.com/ncp/payment/JW7JRY5GTRTA6"
  });
  assert.equal(JSON.stringify(siteData).includes("169"), false);
  assert.equal(JSON.stringify(siteData).includes("1,014"), false);
});

test("canonical route definitions are locked", () => {
  assert.deepEqual(siteData.routes, {
    home: "/",
    masterKeySystem: "/master-key-system/",
    masterKeySystemOnlineCourse: "/master-key-system-online-course/",
    mksLineage: "/mks-lineage/",
    helmarRudolph: "/helmar-rudolph/",
    helmarRudolphMasterKeySystem: "/helmar-rudolph/master-key-system/",
    helmarRudolphStudyVideos: "/helmar-rudolph/study-videos/",
    startFree: "/start-free/",
    foundation: "/foundation/",
    completeJourney: "/complete-journey/",
    coaching: "/coaching/",
    aboutTariq: "/about-tariq/",
    podcasts: "/podcasts/",
    insightsAfterFreeCourse: "/insights/after-free-master-key-system-course-foundation/",
    insightsAiCompanion: "/insights/ai-master-key-system-study-companion/",
    insightsBeginnersGuide: "/insights/master-key-system-beginners-guide/",
    insightsChooseCoach: "/insights/choosing-a-personal-development-coach/",
    insightsConcentrationExercises: "/insights/concentration-exercises-for-beginners/",
    insightsMentalDiscipline: "/insights/develop-mental-discipline-daily/",
    insightsVisualisationExercises: "/insights/visualisation-exercises-for-goal-setting/",
    insightsClearGoals: "/insights/set-clear-goals-and-take-action/",
    insightsStudyJournal: "/insights/master-key-system-study-journal/",
    insightsEverydayApplication: "/insights/apply-master-key-system-everyday/",
    insightsImproveFocus: "/insights/improve-focus-at-work-and-home/",
    innerCircleEvent: "/inner-circle/",
    resources: "/resources/",
    resourcesStudyQuestions: "/resources/study-questions/",
    resourcesAudio: "/resources/audio/",
    insightsCourse: "/insights/how-the-24-week-master-key-system-course-works/",
    insightsJourney: "/insights/master-key-system-24-week-journey/",
    insightsLawAttraction: "/insights/law-of-attraction-week-18/",
    insightsPeople: "/insights/10-people-connected-to-the-master-key-system/",
    insightsFoundationDevelopment: "/insights/what-students-develop-during-foundation-stage/",
    insightsFoundationFirstStep: "/insights/take-your-first-step-master-key-system/",
    insightsFoundationQA: "/insights/foundation-stage-questions-and-answers/",
    insightsPersonalCoaching: "/insights/advantages-personal-master-key-system-coaching/",
    insightsImagineMeditation: "/insights/imagine-combining-deep-meditation-personal-development/",
    insightsHaanelBiography: "/insights/who-was-charles-f-haanel-life-and-legacy/",
    insightsPowerWithin: "/insights/the-power-within-charles-haanel-foreword/",
    insightsHowToStudy: "/insights/how-to-study-the-master-key-system/",
    insightsEnergyAttention: "/insights/energy-goes-where-attention-flows/",
    insightsLifeRebuilt: "/insights/how-i-rebuilt-my-life-from-the-inside-out/",
    insightsFoundationRestart: "/insights/when-life-feels-like-it-has-fallen-apart/",
    insightsFamiliar: "/insights/does-any-of-this-feel-familiar/",
    insightsMasterKeyDeepDive: "/insights/the-master-key-system-thought-concentration-law-of-attraction/",
    insightsNextLevel: "/insights/your-next-level-starts-with-a-decision/",
    insights: "/insights/",
    insightsPrinciples: "/insights/eight-principles-master-key-system/",
    insightsIntroduction: "/insights/introduction-charles-haanel-master-key-system/",
    insightsWorldWithin: "/insights/world-within-and-world-without/",
    getTheBook: "/get-the-book/",
    aiMentors: "/ai-mentors/",
    contact: "/contact/",
    faq: "/faq/",
    referral: "/referral/",
    privacy: "/privacy/",
    terms: "/terms/",
    refundPolicy: "/refund-policy/",
    liveCoaching: "/live-coaching/"
  });
});

test("every mapped section has one canonical destination", () => {
  const map = JSON.parse(readFileSync(new URL("../content/content-map.json", import.meta.url)));
  assert.ok(map.length >= 20);
  for (const item of map) {
    assert.match(item.source, /^\//);
    assert.match(item.destination, /^\//);
    assert.ok(["move", "shorten", "retain", "replace"].includes(item.disposition));
  }
  assert.equal(new Set(map.map(({ source }) => source)).size, map.length);

  const mapBySource = new Map(map.map((item) => [item.source, item]));
  assert.equal(mapBySource.get("/#master-key").destination, siteData.routes.masterKeySystem);
  assert.equal(mapBySource.get("/#seven-day").destination, siteData.routes.startFree);
  assert.equal(mapBySource.get("/#pricing").destination, siteData.routes.coaching);
  assert.equal(mapBySource.get("/#story").destination, siteData.routes.aboutTariq);
  assert.equal(mapBySource.get("/coaching/#soundtrack").destination, siteData.routes.resources);
  assert.equal(mapBySource.get("/#word-check").destination, siteData.routes.aiMentors);
  assert.equal(mapBySource.get("/coaching/#contact").destination, siteData.routes.contact);
});

test("shared site data is deeply immutable", () => {
  assert.throws(() => {
    siteData.founder.firstName = "Changed";
  }, TypeError);
  assert.throws(() => {
    siteData.stages.push({ id: "changed" });
  }, TypeError);
  assert.throws(() => {
    siteData.offer.completePrice = 0;
  }, TypeError);
  assert.throws(() => {
    siteData.routes.home = "/changed/";
  }, TypeError);
});
