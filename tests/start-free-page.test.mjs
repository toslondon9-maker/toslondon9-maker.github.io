import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { sevenDayExperience } from "../content/seven-day-experience.mjs";
import { siteData } from "../content/site-data.mjs";
import { t } from "../content/translations.mjs";
import { routeRenderers } from "../src/routes.mjs";
import { bookingCallHref } from "../src/whatsapp.mjs";
import { renderStartFree } from "../src/pages/start-free.mjs";

const dashboard = () => routeRenderers[siteData.routes.startFree](siteData);

test("Start Free places the registration gate immediately after the free-value pitch, with the seven-day preview available below", () => {
  const html = dashboard().body;
  const registrationIndex = html.indexOf('id="start-free-registration"');
  const journeyIndex = html.indexOf('class="sevenDayPreview"');

  assert.equal((html.match(/class="sevenDayConversion"/g) ?? []).length, 1);
  assert.ok(registrationIndex >= 0 && registrationIndex < journeyIndex);
  assert.match(html.slice(0, registrationIndex), /sevenDayConversion/);
  assert.match(html, /<section class="sevenDayRegistration" id="start-free-registration">/);
});

test("Start Free preserves the shared Digital Key header brand", () => {
  const html = fs.readFileSync(new URL("../start-free/index.html", import.meta.url), "utf8");
  assert.match(html, /<a class="brand" href="\/"[^>]*><img class="brand__mark" src="\/images\/power-key-mark\.png" alt=""/);
  assert.match(html, /UNLEASH YOUR POWER/);
  assert.match(html, /ALL POWER COMES FROM WITHIN\./);
  assert.match(html, /<div class="siteHeader__actions">/);
});

test("Start Free gives the primary conversion CTA a scoped line of space before its reassurance", () => {
  const css = fs.readFileSync(new URL("../assets/platform.css", import.meta.url), "utf8");
  assert.match(css, /\.sevenDayConversion__cta\s*\{[^}]*margin-bottom:\s*1em/i);
});

test("Start Free explains the free value, offers registration, then previews all seven days", () => {
  const html = dashboard().body;
  const valueIndex = html.indexOf("7 Days to Change the Way You Use Your Mind");
  const registrationIndex = html.indexOf('id="start-free-registration"');
  const previewIndex = html.indexOf("sevenDayPreview");
  assert.ok(valueIndex >= 0 && registrationIndex > valueIndex && previewIndex > registrationIndex);
  assert.equal((html.match(/class="sevenDayPreview__day"/g) ?? []).length, 7);
  assert.match(html, /Approximately 75–90 minutes across the entire week\./);
});

test("Start Free uses the canonical total-week commitment and translated Day 6 and Day 7 preview hooks", () => {
  const english = renderStartFree({ language: "en" });
  const spanish = renderStartFree({ language: "es" });
  assert.match(english, /Approximately 75–90 minutes across the entire week\./);
  assert.doesNotMatch(english, /Approximately 90 minutes in total/);
  assert.match(spanish, /Aproximadamente 75–90 minutos durante toda la semana\./);
  assert.match(spanish, /data-i18n="sevenDay\.preview\.title6">Refuerza el nuevo patrón/);
  assert.match(spanish, /data-i18n="sevenDay\.preview\.title7">Elige qué viene después/);
  assert.match(spanish, /data-i18n="sevenDay\.preview\.time6">Aproximadamente 10 minutos/);
});

test("Start Free copy recognises the visitor's challenge and makes the next step concrete", () => {
  const english = renderStartFree({ language: "en" });
  const spanish = renderStartFree({ language: "es" });

  assert.match(english, /overthinking|distraction|stuck|worry/i);
  assert.match(english, /START YOUR 7 DAYS/);
  assert.match(english, /10–15 minutes/);
  assert.match(spanish, /preocup|distracc|atascad|duda/i);
  assert.match(spanish, /EMPIEZA TUS 7 DÍAS/);
});

test("Start Free shows all lead-system requirements before optional details", () => {
  const html = dashboard().body;
  assert.match(html, /<input id="lead-first-name"[^>]+required/);
  assert.match(html, /name="email"[^>]+required/);
  assert.doesNotMatch(html, /<details[^>]+data-optional-details/);
  assert.doesNotMatch(html, /name="surname"[^>]+required/);
  assert.doesNotMatch(html, /name="whatsapp"[^>]+required/);
  assert.doesNotMatch(html, /name="consent"[^>]+required/);
  assert.doesNotMatch(html, /name="goal"[^>]+required/);
  assert.doesNotMatch(html, /name="difficulty"[^>]+required/);
  assert.doesNotMatch(html, /name="emailMarketing"[^>]+required/);
});

test("Start Free keeps conversion translation hooks stable in English and Spanish", () => {
  for (const language of ["en", "es"]) {
    const html = renderStartFree({ language });
    for (const key of ["sevenDay.conversion.title", "sevenDay.conversion.intro", "sevenDay.conversion.benefitsHeading", "sevenDay.conversion.commitment", "sevenDay.conversion.reassurance", "sevenDay.conversion.cta"]) assert.match(html, new RegExp(`data-i18n="${key}"`));
    assert.doesNotMatch(html, /name="surname"[^>]+required/);
    assert.doesNotMatch(html, /name="whatsapp"[^>]+required/);
    assert.doesNotMatch(html, /name="consent"[^>]+required/);
  }
});

test("the Start Free page requires registration before its main dashboard while public lesson URLs remain present", () => {
  const page = dashboard();
  const html = page.body;

  assert.equal((html.match(/<h1[ >]/g) ?? []).length, 1);
  assert.match(html, /data-lead-capture-form/);
  assert.match(html, /name="firstName"[^>]+required/);
  assert.doesNotMatch(html, /name="surname"[^>]+required/);
  assert.doesNotMatch(html, /name="whatsapp"[^>]+required/);
  assert.doesNotMatch(html, /name="consent"[^>]+required/);
  assert.doesNotMatch(html, /name="goal"/);
  assert.doesNotMatch(html, /name="difficulty"/);
  assert.match(html, /name="emailMarketing"/);
  assert.match(html, /<input type="checkbox" name="emailMarketing">/);
  assert.match(html, /data-lead-heading/);
  assert.match(html, /data-lead-placeholder="first"/);
  assert.match(html, /<input type="checkbox" name="consent"><span data-lead-label="consent"/);
  assert.match(html, /data-lead-privacy-link/);
  assert.match(html, /data-lead-success-action/);
  assert.match(html, /data-lead-capture-dashboard hidden/);
  assert.equal((html.match(/class="sevenDayDashboard__lesson"/g) ?? []).length, 7);

  for (const lesson of sevenDayExperience.lessons) {
    assert.match(html, new RegExp(`href="${lesson.route}"`));
    assert.match(html, new RegExp(`data-i18n="${lesson.translationKey}\\.title"`));
    assert.match(html, new RegExp(`data-i18n="${lesson.translationKey}\\.status"`));
  }
});

test("the registration-gated dashboard places the Foundation next step after the workbook and before the next-steps panel", () => {
  const html = dashboard().body;
  const foundation = siteData.stages.find((stage) => stage.id === "foundation");
  const dashboardStart = html.indexOf("data-lead-capture-dashboard hidden");
  const workbookIndex = html.indexOf('class="sevenDayDashboard__workbook"', dashboardStart);
  const foundationIndex = html.indexOf('class="foundationNextStep"', dashboardStart);
  const afterSevenDaysIndex = html.indexOf('id="after-seven-days"', dashboardStart);

  assert.ok(foundation, "the canonical Foundation offer is available");
  assert.equal((html.match(/class="foundationNextStep"/g) ?? []).length, 1);
  assert.ok(workbookIndex < foundationIndex && foundationIndex < afterSevenDaysIndex);
  assert.match(html.slice(dashboardStart), new RegExp(`href="${escapeRegExp(siteData.routes.foundation)}"`));
  assert.match(html.slice(dashboardStart), /Individual outcomes depend on your circumstances, participation and consistent practice\./);
  assert.match(html.slice(dashboardStart), new RegExp(`href="${escapeRegExp(siteData.routes.startFree)}"[^>]+data-i18n="conversion\.foundation\.secondary"`));
});

test("SEE ALL 7 DAYS keeps pure-white text in every interaction state", () => {
  const html = dashboard().body;
  assert.match(html, /class="button--secondary" href="#seven-day-lessons-heading"[^>]*>(?:SEE ALL 7 DAYS|VER LOS 7 DIAS)/);
  const css = fs.readFileSync(new URL("../assets/platform.css", import.meta.url), "utf8");
  assert.match(css, /\.sevenDayDashboard__heroActions a\.button--secondary,[\s\S]*?\.sevenDayDashboard__heroActions a\.button--secondary:active\{color:#fff\}/);
});

test("the Foundation handoff is hidden until Day 7 progress is complete", () => {
  const html = dashboard().body;
  assert.match(html, /data-day7-foundation[^>]+hidden/);
  assert.match(html, /CONTINUE TO FOUNDATION — £97 \/ €114/);
  assert.match(html, /href="\/foundation\/"/);
});

test("the Start Free registration defers optional long-answer questions in both languages", () => {
  const spanish = renderStartFree({ language: "es" });

  assert.doesNotMatch(spanish, /name="goal"/);
  assert.doesNotMatch(spanish, /name="difficulty"/);
});

test("the registration honeypot is hidden without changing the status message element", () => {
  const html = dashboard().body;
  const css = fs.readFileSync(new URL("../assets/platform.css", import.meta.url), "utf8");

  assert.match(html, /<input name="website" class="visually-hidden"[^>]*>/);
  assert.match(css, /\.sevenDayRegistration input\.visually-hidden\s*\{[^}]*position:\s*absolute[^}]*width:\s*1px[^}]*height:\s*1px[^}]*clip:\s*rect\(/s);
  assert.match(html, /<p data-lead-capture-status role="status"[^>]*><\/p>/);
  assert.doesNotMatch(html, /<input[^>]+data-lead-capture-status/);
});

test("the registration form cannot fall back to a GET query-string submission", () => {
  const html = dashboard().body;

  assert.match(html, /<form data-lead-capture-form[^>]*method="post"/);
  assert.doesNotMatch(html, /<form data-lead-capture-form[^>]*\bnovalidate\b/);
  assert.match(html, /<button type="button"[^>]+data-lead-submit[^>]+disabled/);
});

test("the registration page provides a no-JavaScript WhatsApp fallback without exposing the form", () => {
  const html = dashboard().body;
  const css = fs.readFileSync(new URL("../assets/platform.css", import.meta.url), "utf8");

  assert.match(html, /<noscript>[\s\S]*sevenDayRegistration__noScript[\s\S]*wa\.me\/34611223345[\s\S]*<\/noscript>/);
  assert.match(css, /html:not\(\.has-js\) \.sevenDayRegistration form\s*\{[^}]*display:\s*none/s);
});

test("success panel offers online and PDF continuation choices", () => {
  const html = dashboard().body;
  assert.match(html, /data-lead-capture-success hidden/);
  assert.match(html, /data-lead-success-prompt/);
  assert.match(html, /data-lead-success-prompt>Choose how you’d like to continue\.<\/p>/);
  assert.match(html, /data-lead-success-action[^>]*>YOU’RE IN — START DAY 1 NOW<\/a>/);
  assert.match(html, /data-lead-success-download[^>]*>DOWNLOAD WORKBOOK \(PDF\)<\/a>/);
  assert.match(html, /data-lead-success-action[^>]+href="\/start-free\/day-1-see-whats-running-your-life\/"/);
  assert.match(html, /data-lead-success-download[^>]+href="\/downloads\/seven-day-experience-workbook-en\.pdf"[^>]+download/);
  assert.match(html, /data-lead-success-note/);
});

test("registration success explains the free Day 1 and optional WhatsApp next step in both languages", () => {
  const expected = {
    en: {
      welcome: /Welcome to Unleash Your Power/, noPurchase: /Free registration required\. No purchase required\./,
      next: /what happens next|next step/i,
    },
    es: {
      welcome: /Bienvenid[oa]/i, noPurchase: /Registro gratuito obligatorio\. No es necesario comprar\./,
      next: /qué ocurre después|siguiente paso/i,
    },
  };

  for (const [language, copy] of Object.entries(expected)) {
    const html = renderStartFree({ language });
    const success = html.match(/<div class="sevenDayRegistration__success"[\s\S]*?<\/div><\/div><\/section>/)?.[0] ?? "";

    assert.match(success, copy.welcome);
    assert.match(success, copy.noPurchase);
    assert.match(success, /data-lead-success-action[^>]+href="\/start-free\/day-1-see-whats-running-your-life\/"/);
    assert.match(success, new RegExp(`data-lead-success-whatsapp[^>]+href="${escapeRegExp(bookingCallHref(siteData.contact.whatsapp))}"[^>]*>[^<]*WhatsApp`, "i"));
    assert.match(success, /data-lead-success-next-steps/);
    assert.match(success, copy.next);
  }
});

test("hidden registration form stays out of layout despite generic form display", () => {
  const css = fs.readFileSync(new URL("../assets/platform.css", import.meta.url), "utf8");
  assert.match(css, /\.sevenDayRegistration form\[hidden\]\s*\{[\s\S]*display:\s*none\s*!important/);
});

test("the free dashboard provides an honest progressive, private no-JavaScript baseline", () => {
  const page = dashboard();
  const html = page.body;

  assert.match(html, /data-i18n="sevenDay\.dashboard\.progressive"/);
  assert.match(html, /role="status"[^>]+data-progress-status/);
  assert.match(html, /data-i18n="sevenDay\.progress\.empty"/);
  assert.match(html, /type="button"[^>]+data-progress-reset/);
  assert.match(html, /data-i18n="sevenDay\.reset\.label"/);
  assert.match(html, /data-i18n="sevenDay\.privacy\.body"/);
  assert.match(html, /Only lesson-completion flags are saved in this browser on this device/);
  assert.match(html, /Clearing browser data or changing devices may remove/);
  assert.match(html, /aria-labelledby="seven-day-progress-heading"[\s\S]*?<h2 id="seven-day-progress-heading"/);
  assert.match(html, /aria-labelledby="seven-day-lessons-heading"[\s\S]*?<h2 id="seven-day-lessons-heading"/);
  assert.match(html, /aria-labelledby="seven-day-workbook-heading"[\s\S]*?<h2 id="seven-day-workbook-heading"/);
  assert.match(html, /aria-labelledby="seven-day-privacy-heading"[\s\S]*?<h2 id="seven-day-privacy-heading"/);
});

test("the dashboard describes active local-only progress saving in both languages", () => {
  const privacyKey = sevenDayExperience.sharedKeys.privacy.body;

  assert.match(t(privacyKey, "en"), /saved in this browser on this device/);
  assert.match(t(privacyKey, "en"), /not transmitted to or stored by Tariq/i);
  assert.match(t(privacyKey, "en"), /Clearing browser data or changing devices may remove/i);
  assert.match(t(privacyKey, "es"), /se guardan en este navegador y dispositivo/);
  assert.match(t(privacyKey, "es"), /no se transmiten a Tariq ni se almacenan con él/i);
  assert.match(t(privacyKey, "es"), /Borrar los datos del navegador o cambiar de dispositivo puede eliminar/i);
});

test("the dashboard loads form and progress enhancements while preserving disabled no-JavaScript controls", () => {
  const page = dashboard();

  assert.deepEqual(page.scripts, ["/assets/lead-capture-form.mjs", "/assets/seven-day-progress.mjs", "/assets/start-free-conversion.mjs", "/assets/flyer-lightbox.mjs"]);
  assert.match(page.body, /data-progress-reset disabled/);
  for (const lesson of sevenDayExperience.lessons) {
    assert.match(page.body, new RegExp(`data-progress-lesson="${lesson.id}"`));
  }
});

test("the free dashboard exposes only the available English workbook", () => {
  const page = dashboard();
  const html = page.body;

  assert.match(html, /href="\/downloads\/seven-day-experience-workbook-en\.pdf"[^>]+download/);
  assert.match(html, /data-i18n="sevenDay\.workbook\.english"/);
  assert.doesNotMatch(html, /experiencia-siete-dias-cuaderno-es\.pdf/);
});

test("the free dashboard connects every changeable dashboard value to the bilingual registry", () => {
  const html = dashboard().body;
  const { sharedKeys } = sevenDayExperience;
  const keys = [
    sharedKeys.independence,
    ...Object.values(sharedKeys.dashboard),
    sharedKeys.progress.heading,
    sharedKeys.progress.empty,
    sharedKeys.privacy.heading,
    sharedKeys.privacy.body,
    sharedKeys.reset.label,
    sharedKeys.workbook.heading,
    sharedKeys.workbook.intro,
    sharedKeys.workbook.english,
    ...sevenDayExperience.lessons.flatMap((lesson) => [
      lesson.contentKeys.title,
      lesson.contentKeys.status,
    ]),
  ];

  for (const key of keys) assert.match(html, new RegExp(`data-i18n="${key}"`));
});

test("the seven-day flyer has an accessible enlarge control and lightbox", () => {
  const page = dashboard();
  const html = page.body;

  assert.match(html, /data-flyer-trigger/);
  assert.match(html, /aria-haspopup="dialog"/);
  assert.match(html, /Click to enlarge/);
  assert.match(html, /Tap to enlarge/);
  assert.match(html, /data-flyer-dialog/);
  assert.match(html, /role="dialog"/);
  assert.match(html, /aria-modal="true"/);
  assert.match(html, /data-flyer-close/);
  assert.match(html, /free-7-day-taster\.jpeg/);
  assert.match(html, /data-flyer-image/);
  assert.ok(page.scripts.includes("/assets/flyer-lightbox.mjs"));
});

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
