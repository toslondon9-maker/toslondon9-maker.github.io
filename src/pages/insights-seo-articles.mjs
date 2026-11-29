import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const siteUrl = "https://unleashyourpowerwithtariq.com";
export const seoGuideDefinitions = Object.freeze([
  {
    id: "aiStudyCompanion",
    routeKey: "insightsAiCompanion",
    slug: "ai-master-key-system-study-companion",
    title: "How the AI Master Key System Study Companion Works: A Practical Guide",
    metaTitle: "AI Master Key System Study Companion: How It Works | UYP",
    description: "Discover how the UYP AI Master Key System Study Companion helps you explore 24 chapters, ask questions, reflect and prepare for weekly exercises.",
    keyword: "AI Master Key System Study Companion",
    excerpt: "A practical look at the UYP AI study companion: choose a study perspective, explore any of 24 chapters, ask questions and turn ideas into reflection and action.",
    datePublished: "2026-11-29",
    publishedLabel: "Published 29 November 2026"
  },
  {
    "id": "beginnersGuide",
    "routeKey": "insightsBeginnersGuide",
    "slug": "master-key-system-beginners-guide",
    "title": "Master Key System for Beginners: A Clear Guide to Getting Started",
    "metaTitle": "Master Key System for Beginners: Start Here | UYP",
    "description": "New to the Master Key System? Learn what Charles F. Haanel’s 24-part course covers, how to study it and how to begin with a free 7-day introduction.",
    "keyword": "Master Key System for beginners",
    "excerpt": "If you have heard of the Master Key System but are unsure where to begin, this guide explains the course, the way to approach it and a practical first step."
  },
  {
    "id": "concentrationExercises",
    "routeKey": "insightsConcentrationExercises",
    "slug": "concentration-exercises-for-beginners",
    "title": "Concentration Exercises for Beginners: Build a Simple Daily Practice",
    "metaTitle": "Concentration Exercises for Beginners | Unleash Your Power",
    "description": "Try practical concentration exercises for beginners, from single-task focus to stillness and reflection. Build a realistic routine one session at a time.",
    "keyword": "concentration exercises for beginners",
    "excerpt": "Concentration is a skill you can practise in small, repeatable ways. These beginner-friendly exercises help you notice where attention goes and gently bring it back."
  },
  {
    "id": "mentalDiscipline",
    "routeKey": "insightsMentalDiscipline",
    "slug": "develop-mental-discipline-daily",
    "title": "How to Develop Mental Discipline: 7 Small Practices That Add Up",
    "metaTitle": "How to Develop Mental Discipline | 7 Daily Practices",
    "description": "Learn how to develop mental discipline with seven practical habits for attention, consistency and purposeful action—without relying on motivation alone.",
    "keyword": "how to develop mental discipline",
    "excerpt": "Mental discipline is not about controlling every thought. It is about practising the ability to choose a useful next action and return to it consistently."
  },
  {
    "id": "visualisationExercises",
    "routeKey": "insightsVisualisationExercises",
    "slug": "visualisation-exercises-for-goal-setting",
    "title": "Visualisation Exercises for Goal Setting: Turn a Clear Picture Into Action",
    "metaTitle": "Visualisation Exercises for Goal Setting | UYP",
    "description": "Learn practical visualisation exercises for goal setting. Connect a clear, realistic picture of your goal with the skills, habits and next actions it requires.",
    "keyword": "visualisation exercises for goal setting",
    "excerpt": "Visualisation can help you clarify what you are working towards. Make it useful by connecting the picture in your mind to the actions and preparation required in real life."
  },
  {
    "id": "clearGoals",
    "routeKey": "insightsClearGoals",
    "slug": "set-clear-goals-and-take-action",
    "title": "How to Set Clear Goals and Turn Them Into Daily Action",
    "metaTitle": "How to Set Clear Goals and Take Action | UYP",
    "description": "A practical guide to setting clear goals, choosing measurable next steps, anticipating obstacles and building a weekly review that keeps you moving.",
    "keyword": "how to set clear goals",
    "excerpt": "A goal becomes more useful when you can explain what it means, why it matters and what you will do next. Use this simple framework to turn intention into action."
  },
  {
    "id": "studyJournal",
    "routeKey": "insightsStudyJournal",
    "slug": "master-key-system-study-journal",
    "title": "How to Keep a Master Key System Study Journal: Prompts and Weekly Review",
    "metaTitle": "Master Key System Study Journal: Prompts & Review",
    "description": "Create a simple Master Key System study journal with daily reflection prompts, exercise notes and a weekly review to turn reading into practical learning.",
    "keyword": "Master Key System study journal",
    "excerpt": "A study journal helps you connect what you read with what you notice and practise. It does not need to be elaborate—one honest entry a day is enough to begin."
  },
  {
    "id": "everydayApplication",
    "routeKey": "insightsEverydayApplication",
    "slug": "apply-master-key-system-everyday",
    "title": "How to Apply the Master Key System in Everyday Life",
    "metaTitle": "How to Apply the Master Key System in Everyday Life",
    "description": "Move beyond reading: learn practical ways to apply Master Key System ideas to work, decisions, relationships and daily habits with realistic examples.",
    "keyword": "how to apply the Master Key System",
    "excerpt": "The value of a study is easier to recognise when an idea changes how you approach an ordinary situation. Here are practical ways to connect reflection with everyday choices."
  },
  {
    "id": "improveFocus",
    "routeKey": "insightsImproveFocus",
    "slug": "improve-focus-at-work-and-home",
    "title": "How to Improve Focus at Work and at Home: A Practical Reset",
    "metaTitle": "How to Improve Focus at Work and Home | UYP",
    "description": "Learn how to improve focus with practical changes to your environment, task planning and attention habits. Includes a simple daily focus reset.",
    "keyword": "how to improve focus",
    "excerpt": "If your attention feels scattered, start by changing the next 20 minutes—not by demanding a completely different personality from yourself."
  },
  {
    "id": "chooseCoach",
    "routeKey": "insightsChooseCoach",
    "slug": "choosing-a-personal-development-coach",
    "title": "How to Choose a Personal Development Coach: 8 Questions to Ask",
    "metaTitle": "How to Choose a Personal Development Coach | UYP",
    "description": "Compare personal development coaches with confidence. Ask about experience, approach, goals, support, fees and realistic expectations before you commit.",
    "keyword": "how to choose a personal development coach",
    "excerpt": "A good coaching relationship should be clear about its purpose, boundaries and practical arrangements. These questions can help you decide whether a coach is right for you."
  },
  {
    "id": "afterFreeCourse",
    "routeKey": "insightsAfterFreeCourse",
    "slug": "after-free-master-key-system-course-foundation",
    "title": "Finished a Free Master Key System Introduction? How to Choose Your Next Step",
    "metaTitle": "After a Free Master Key System Course: What Next? | UYP",
    "description": "Finished a free Master Key System introduction? Compare independent study and structured coaching, and decide whether a four-week Foundation stage suits you.",
    "keyword": "Master Key System coaching after free course",
    "excerpt": "A free introduction can help you decide whether the subject and style of study suit you. The next step should depend on what you want and the kind of support you need."
  }
].map((guide) => Object.freeze(guide)));

export function seoGuidePage(data, id) {
  const guide = seoGuideDefinitions.find((item) => item.id === id);
  if (!guide) throw new Error(`Unknown SEO guide: ${id}`);
  const route = data.routes[guide.routeKey];
  if (!route) throw new Error(`Missing route for SEO guide: ${id}`);
  const canonical = `${siteUrl}${route}`;
  const articleHtml = readFileSync(path.join(root, "content", `insights-seo-${guide.slug}.html`), "utf8");
  const words = articleHtml.replace(/<[^>]*>/g, " ").replace(/&[a-z]+;/gi, " ").trim().split(/\s+/).length;
  const readingTime = `${Math.max(3, Math.ceil(words / 200))}-minute read`;
  const publishedDate = guide.datePublished ?? "2026-11-28";
  const publishedLabel = guide.publishedLabel ?? "Published 28 November 2026";
  const body = `<main id="main-content"><article class="insightArticle sourceInsightArticle"><header class="insightArticle__header"><p class="eyebrow">INSIGHTS &amp; GUIDES</p><h1>${guide.title}</h1><time class="insightArticle__date" datetime="${publishedDate}">${publishedLabel}</time><p class="insightArticle__meta">${readingTime} · By <a href="/about-tariq/">Tariq Saddique</a></p><p class="insightArticle__intro">${guide.excerpt}</p><p class="insightArticle__contextualCta"><a class="button--secondary" href="/start-free/">Start with the free 7-Day journey</a></p></header><div class="insightArticle__body">${articleHtml}<section class="insightArticle__start"><h2>Choose your next step</h2><p>Try the free seven-day introduction first. If you decide that personal guidance and a structured next stage would help, review the Foundation programme and its current inclusions.</p><p class="insightArticle__links"><a class="button--primary" href="/start-free/">START YOUR FREE 7 DAYS</a> <a class="button--text" href="/foundation/">Explore Foundation</a> <a class="button--text" href="/complete-journey/">Explore the Complete 24-week Journey</a> <a class="button--text" href="/insights/">More Insights &amp; Guides</a></p></section><aside class="insightArticle__author"><h2>About the author</h2><p><strong>Tariq Saddique</strong> is the founder of Unleash Your Power. His coaching and learning resources are inspired by Charles F. Haanel’s Master Key System and focus on helping people study its ideas, practise deliberately and connect reflection with purposeful action.</p><p><a href="/about-tariq/">Read more about Tariq</a> · <a href="/master-key-system/">Explore the Master Key System</a></p></aside><p class="insightArticle__disclaimer">This article is for general educational and personal-development purposes. It does not promise specific outcomes or replace professional advice where that is needed.</p></div></article></main>`;
  return { route, language: "en", title: guide.metaTitle, description: guide.description, body, structuredData: [{ "@type": "Article", headline: guide.title, description: guide.description, datePublished: publishedDate, dateModified: publishedDate, author: { "@type": "Person", name: "Tariq Saddique", url: `${siteUrl}/about-tariq/` }, publisher: { "@type": "Organization", name: "Unleash Your Power" }, mainEntityOfPage: canonical, keywords: guide.keyword }], scripts: [] };
}
