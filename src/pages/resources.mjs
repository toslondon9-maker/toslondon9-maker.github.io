import { siteData } from "../../content/site-data.mjs";
import { t } from "../../content/translations.mjs";
import { aiMentorChapters } from "./ai-mentors.mjs";
import { renderHaanelQuoteExperience } from "../resources-quotes.mjs";

const esc = (value) => String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
const allLessonNumbers = Object.freeze(Array.from({ length: 24 }, (_, index) => index + 1));
const affirmationsFile = "The Master Key System Affirmations For Success And Prosperity.mp3";
function audioCard(number, language) {
  const chapter = aiMentorChapters[number - 1];
  const file = `Lesson_${number}.mp3`;
  const label = t("resources.audio.lessonLabel", language).replace("{number}", String(number));
  const description = t("resources.audio.lessonDescription", language).replace("{number}", String(number));
  return `<figure class="resourcesPage__audioCard"><figcaption><span class="resourcesPage__audioNumber">${String(number).padStart(2, "0")}</span><h3>${esc(chapter.title)}</h3><p>${esc(description)}</p></figcaption><audio controls preload="none" aria-label="${esc(`${label}: ${chapter.title}`)}"><source src="https://media.unleashyourpowerwithtariq.com/${encodeURIComponent(file)}" type="audio/mpeg">${esc(t("resources.audio.playerFallback", language))}</audio></figure>`;
}

export function audioSection(language, { includeHeading = true } = {}) {
  const lessons = allLessonNumbers.map((number) => audioCard(number, language)).join("");
  const affirmationsLabel = t("resources.audio.affirmationsTitle", language);
  const heading = includeHeading ? `<p class="eyebrow" data-i18n="resources.audio.eyebrow">${esc(t("resources.audio.eyebrow", language))}</p><h2 id="resources-audio-title" data-i18n="resources.audio.title">${esc(t("resources.audio.title", language))}</h2><p class="resourcesPage__audioIntro" data-i18n="resources.audio.intro">${esc(t("resources.audio.intro", language))}</p>` : "";
  return `<section class="resourcesPage__audio" aria-labelledby="resources-audio-title">${heading}<div class="resourcesPage__audioGrid">${lessons}</div><section class="resourcesPage__affirmations" aria-labelledby="resources-affirmations-title"><p class="eyebrow">MKS</p><h2 id="resources-affirmations-title">${esc(affirmationsLabel)}</h2><p>${esc(t("resources.audio.affirmationsDescription", language))}</p><audio controls preload="none" aria-label="${esc(affirmationsLabel)}"><source src="https://media.unleashyourpowerwithtariq.com/affirmations/${encodeURIComponent(affirmationsFile)}" type="audio/mpeg">${esc(t("resources.audio.playerFallback", language))}</audio></section></section>`;
}

export function resourcesPage(data = siteData, language = "en") {
  const link = (href, key, download = false) => `<a href="${esc(href)}" data-i18n="${key}"${download ? " download" : ""}>${esc(t(key, language))}</a>`;
  const groups = [
    {
      id: "study",
      items: [
        [data.routes.resourcesStudyQuestions, "resources.studyQuestionsLink"],
        [data.routes.masterKeySystem, "resources.link.curriculum"],
        [data.routes.masterKeySystemOnlineCourse, "resources.link.course"],
        [data.routes.mksLineage, "resources.link.lineage"],
        [data.routes.getTheBook, "resources.link.book"],
      ],
    },
    {
      id: "practise",
      items: [
        ["/resources/mental-superpowers/", "resources.link.superpowers"],
        ["/resources/24-week-exercises/", "resources.weeklyExercisesLink"],
        [data.routes.startFree, "resources.link.startFree"],
        ["/downloads/seven-day-experience-workbook-en.pdf", "resources.link.workbook", true],
      ],
    },
    {
      id: "listen",
      className: "resourcesPage__group--listen",
      items: [[data.routes.resourcesAudio, "resources.link.audio"]],
    },
    {
      id: "reflect",
      items: [
        [data.routes.masterKeySystem, "resources.link.reflect"],
        ["/downloads/mks-end-result.pdf", "resources.link.endResult", true],
      ],
    },
    {
      id: "explore",
      items: [[data.routes.aiMentors, "resources.link.aiMentor"]],
    },
  ];
  const cards = groups.map(({ id, items, className = "" }) => {
    const titleKey = `resources.group.${id}.title`;
    const introKey = `resources.group.${id}.intro`;
    const links = items.map(([href, key, download]) => link(href, key, download)).join("");
    return `<section class="resourcesPage__group${className ? ` ${className}` : ""}" aria-labelledby="resources-group-${id}"><h2 id="resources-group-${id}" data-i18n="${titleKey}">${esc(t(titleKey, language))}</h2><p data-i18n="${introKey}">${esc(t(introKey, language))}</p><div class="resourcesPage__links">${links}</div></section>`;
  }).join("");
  const earlyCta = `<aside class="resourcesPage__earlyCta" aria-label="${esc(t("resources.startPrompt", language))}"><p data-i18n="resources.startPrompt">${esc(t("resources.startPrompt", language))}</p><a class="button--primary" href="${data.routes.startFree}" data-i18n="resources.startCta">${esc(t("resources.startCta", language))}</a></aside>`;
  const quote = `<p class="resourcesPage__quote">“All life and all power is from within.” <span>— Charles F. Haanel, <em>The Master Key System</em>, Part Five</span></p>`;
  const quoteWall = `<details class="resourcesPage__quotesDisclosure"><summary data-i18n="resources.quotes.disclosure">${esc(t("resources.quotes.disclosure", language))}</summary>${renderHaanelQuoteExperience(data, language)}</details>`;
  return { route: data.routes.resources, language, title: t("route.resources.metaTitle", language), description: t("route.resources.metaDescription", language), titleKey: "route.resources.metaTitle", descriptionKey: "route.resources.metaDescription", body: `<main><article class="resourcesPage"><p class="eyebrow">UNLEASH YOUR POWER</p><h1>${esc(t("route.resources.heading", language))}</h1><p class="routeShell__purpose">${esc(t("route.resources.purpose", language))}</p>${earlyCta}<div class="resourcesPage__grid">${cards}</div>${quote}${quoteWall}</article></main>`, scripts: ["/assets/resources-quotes.mjs"] };
}
