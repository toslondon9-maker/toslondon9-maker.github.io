import { siteData } from "../../content/site-data.mjs";
import { t } from "../../content/translations.mjs";
import { renderInsightCard, insightsArticles } from "../insights.mjs";
import { bookingCallHref } from "../whatsapp.mjs";
import { seoGuideDefinitions } from "./insights-seo-articles.mjs";

function escapeHtml(value) { return String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;"); }

export function insightsIndexPage(data = siteData, language = "en") {
  const routeKeys = { masterKeyDeepDive: "insightsMasterKeyDeepDive", nextLevel: "insightsNextLevel", familiar: "insightsFamiliar", foundationRestart: "insightsFoundationRestart", lifeRebuilt: "insightsLifeRebuilt", energyAttention: "insightsEnergyAttention", howToStudy: "insightsHowToStudy", haanelBiography: "insightsHaanelBiography", powerWithin: "insightsPowerWithin", personalCoaching: "insightsPersonalCoaching", imagineMeditation: "insightsImagineMeditation", foundationDevelopment: "insightsFoundationDevelopment", foundationFirstStep: "insightsFoundationFirstStep", foundationQA: "insightsFoundationQA", people: "insightsPeople", journey: "insightsJourney", lawAttraction: "insightsLawAttraction", introduction: "insightsIntroduction", principles: "insightsPrinciples", worldWithin: "insightsWorldWithin" };
  const insightsHubOrder = [
    "masterKeyDeepDive", "nextLevel", "familiar", "foundationRestart", "lifeRebuilt", "energyAttention",
    "personalCoaching", "foundationDevelopment", "people", "foundationFirstStep", "foundationQA",
    "howToStudy", "haanelBiography", "powerWithin", "imagineMeditation", "journey",
    "lawAttraction", "introduction", "principles", "worldWithin",
  ];
  const orderedArticles = insightsHubOrder.map((id) => {
    const article = insightsArticles.find(([articleId]) => articleId === id);
    if (!article) throw new Error(`Missing Insights article for ${id}`);
    return article;
  });
  const cards = orderedArticles.map(([id]) => {
    const routeKey = routeKeys[id];
    const href = data.routes[routeKey] ?? siteData.routes[routeKey];
    if (!href) throw new Error(`Missing Insights route for ${id}`);
    return renderInsightCard({ id, href, language });
  });
  const contextualCta = `<p class="insightsHub__contextualCta"><a class="button--text" href="${data.routes.startFree}" data-i18n="insights.cta.hubContextual">${escapeHtml(t("insights.cta.hubContextual", language))}</a></p>`;
  const contextualCtaPosition = orderedArticles.findIndex(([id]) => id === "energyAttention") + 1;
  const cardsWithCta = [...cards.slice(0, contextualCtaPosition), contextualCta, ...cards.slice(contextualCtaPosition)].join("");
  const body = `<main id="main-content"><section class="insightArticle insightsHub"><header class="insightArticle__header"><p class="eyebrow" data-i18n="insights.hub.eyebrow">${escapeHtml(t("insights.hub.eyebrow", language))}</p><h1 data-i18n="insights.hub.heading">${escapeHtml(t("insights.hub.heading", language))}</h1><p class="insightArticle__intro" data-i18n="insights.hub.intro">${escapeHtml(t("insights.hub.intro", language))}</p></header><div class="insightsPreview__grid">${cardsWithCta}</div><p class="insightsHub__bridge" data-i18n="insights.cta.hubBridge">${escapeHtml(t("insights.cta.hubBridge", language))}</p><section class="insightsSeoGuides" aria-labelledby="insights-seo-guides-title"><header class="insightsSeoGuides__header"><p class="eyebrow">PRACTICAL GUIDES</p><h2 id="insights-seo-guides-title">Build focus, discipline and purposeful action</h2><p>New practical guides for beginners, learners and anyone deciding how to continue their Master Key System study.</p></header><div class="insightsSeoGuides__grid">${seoGuideDefinitions.map((guide) => `<article class="insightsSeoGuides__card"><p class="insightsSeoGuides__label">PRACTICAL GUIDE</p><h3><a href="${data.routes[guide.routeKey]}">${escapeHtml(guide.title)}</a></h3><p>${escapeHtml(guide.excerpt)}</p><p><a class="button--text" href="${data.routes[guide.routeKey]}">Read the guide</a></p></article>`).join("")}</div></section><p class="insightArticle__links"><a class="button--primary" href="${data.routes.startFree}" data-i18n="insights.cta.start">${escapeHtml(t("insights.cta.start", language))}</a> <a class="button--text" href="${data.routes.foundation}" data-i18n="insights.cta.foundation">${escapeHtml(t("insights.cta.foundation", language))}</a> <a class="button--text" href="${data.routes.masterKeySystem}" data-i18n="insights.cta.viewJourney">${escapeHtml(t("insights.cta.viewJourney", language))}</a> <a class="button--secondary" href="${bookingCallHref(data.contact.whatsapp)}" target="_blank" rel="noopener noreferrer" data-i18n="insights.cta.hubWhatsApp">${escapeHtml(t("insights.cta.hubWhatsApp", language))}</a> <a class="button--text" href="/" data-i18n="insights.hub.homeLink">${escapeHtml(t("insights.hub.homeLink", language))}</a></p></section></main>`;
  return { route: data.routes.insights, language, title: t("insights.hub.metaTitle", language), description: t("insights.hub.metaDescription", language), titleKey: "insights.hub.metaTitle", descriptionKey: "insights.hub.metaDescription", body, structuredData: [], scripts: [] };
}
