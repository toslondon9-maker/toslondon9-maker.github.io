import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { renderPage } from "../src/page-shell.mjs";
import { renderFooter, renderHeader } from "../src/shared-chrome.mjs";
import { mountNavigation } from "../assets/site-navigation.mjs";

const headerDestinations = [
  "/",
  "/referral/",
  "/start-free/",
  "/master-key-system/",
  "/coaching/",
  "/resources/",
  "/about-tariq/",
  "/get-the-book/",
];

const footerDestinations = [
  ...headerDestinations,
  "/faq/",
  "/contact/",
  "/podcasts/",
];

test("header presents the simplified conversion path and Refer & Earn link", () => {
  const html = renderHeader({ route: "/", language: "en" });
  for (const href of headerDestinations) {
    assert.match(html, new RegExp(`href="${href}"`));
  }
  assert.doesNotMatch(html, /href="\/faq\/"|href="\/contact\/"/);
  assert.match(html, /class="navStartFree" href="\/start-free\/"/);
  assert.match(html, />Master Key System<\/a>/);
  assert.match(html, />About Tariq<\/a>/);
  assert.match(html, />BUY THE MKS BOOK<\/a>/);
  assert.match(html, />Start Free<\/a>/);
  assert.match(html, /<img class="brand__mark" src="\/images\/power-key-mark\.png" alt=""/);
  assert.match(html, /<span class="brand__wordmark"[^>]*>.*UNLEASH YOUR POWER.*<small[^>]*>ALL POWER COMES FROM WITHIN\.<\/small>/s);
  assert.match(html, /aria-expanded="false"/);
  assert.match(html, />EN<.*>ES</s);
  assert.equal((html.match(/class="siteNav"/g) ?? []).length, 1);
  assert.match(html, /href="\/" aria-current="page"/);
  assert.doesNotMatch(html, /<div[^>]+(?:onclick|role="button")/);
});

test("header branding keeps the key visual separate from its accessible HTML wording", () => {
  const html = renderHeader({ route: "/", language: "en" });
  const brand = html.match(/<a class="brand"[\s\S]*?<\/a>/)?.[0] ?? "";
  assert.match(brand, /class="brand__mark"/);
  assert.match(brand, /UNLEASH YOUR POWER/);
  assert.match(brand, /ALL POWER COMES FROM WITHIN\./);
  assert.doesNotMatch(brand, /digital-key-lockup\.svg/);
});

test("footer includes mission, primary routes, policies, language and copyright", () => {
  const html = renderFooter({ language: "en" });
  assert.match(html, /independent coaching experience inspired by the Master Key System/i);
  for (const href of footerDestinations) {
    assert.match(html, new RegExp(`href="${href}"`));
  }
  assert.match(html, /href="\/privacy\/"/);
  assert.match(html, /href="\/terms\/"/);
  assert.match(html, />EN<.*>ES</s);
  assert.match(html, /© \d{4} Unleash Your Power/);
});

test("footer exposes Podcasts in the main footer navigation in both languages", () => {
  const english = renderFooter({ language: "en" });
  const spanish = renderFooter({ language: "es" });
  assert.ok(english.includes('href="/podcasts/"') && english.includes('data-i18n="nav.podcasts">Podcasts</a>'));
  assert.ok(spanish.includes('href="/podcasts/"') && spanish.includes('data-i18n="nav.podcasts">Podcasts</a>'));
});

test("footer includes one accessible X social link in English and Spanish", () => {
  for (const language of ["en", "es"]) {
    const html = renderFooter({ language });
    assert.equal((html.match(/data-social-platform="x"/g) ?? []).length, 1);
    assert.match(html, /href="https:\/\/x\.com\/UYPwithTariq"/);
    assert.match(html, /aria-label="(?:Follow Unleash Your Power on X|Sigue a Unleash Your Power en X)"/);
    assert.match(html, /<svg aria-hidden="true" viewBox="0 0 24 24"[^>]*>[^<]*<path/);
  }
});

test("page shell mounts shared chrome and the navigation module once", () => {
  const html = renderPage({
    route: "/faq/",
    language: "en",
    title: "FAQ",
    description: "Answers.",
    body: '<main id="main-content"><h1>FAQ</h1></main>',
    scripts: ["/assets/app.mjs"],
  });

  assert.match(html, /data-site-navigation/);
  assert.match(html, /href="\/faq\/" aria-current="page"/);
  assert.equal((html.match(/src="\/assets\/site-navigation\.mjs\?v=20261109-mobile-nav-bounds-1"/g) ?? []).length, 1);
  assert.equal((html.match(/src="\/assets\/app\.mjs"/g) ?? []).length, 1);
});

test("page shell cache-busts the release assets that control visible copy and layout", () => {
  const html = renderPage({
    route: "/",
    language: "en",
    title: "Home",
    description: "Home.",
    body: '<main id="main-content"><h1>Home</h1></main>',
    scripts: [],
  });
  const languageModule = readFileSync(new URL("../assets/site-language.mjs", import.meta.url), "utf8");

  assert.match(html, /href="\/assets\/platform\.css\?v=[^"]+"/);
  assert.match(html, /src="\/assets\/site-language\.mjs\?v=20261107-study-room-seo-1"/);
  assert.match(languageModule, /translations\.mjs\?v=20261107-study-room-seo-1/);
});

test("final header breakpoint guard prevents the desktop cascade from re-enabling overlap", () => {
  const css = readFileSync(new URL("../assets/platform.css", import.meta.url), "utf8");
  const navigation = readFileSync(new URL("../assets/site-navigation.mjs", import.meta.url), "utf8");
  const compactStart = css.lastIndexOf("@media (max-width: 1439px)");
  const laterDesktopRule = css.lastIndexOf("@media (min-width: 801px)");

  assert.ok(compactStart > laterDesktopRule, "compact header rules must be last");
  assert.match(css.slice(compactStart), /\.siteHeader__actions > \.siteNav[\s\S]*?display:\s*none\s*!important/);
  assert.match(css.slice(compactStart), /\.siteHeader \.mobileNav[\s\S]*?display:\s*block\s*!important/);
  assert.match(navigation, /matchMedia\?\.\("\(min-width: 1440px\)"\)/);
});

test("page shell establishes enhancement state before styles can paint mobile chrome", () => {
  const html = renderPage({
    route: "/",
    language: "en",
    title: "Home",
    description: "Home.",
    body: '<main id="main-content"><h1>Home</h1></main>',
    scripts: [],
  });
  const stateScript = html.indexOf('document.documentElement.classList.add("has-js")');
  const stylesheet = html.indexOf('rel="stylesheet" href="/assets/platform.css');
  const css = readFileSync(new URL("../assets/platform.css", import.meta.url), "utf8");

  assert.ok(stateScript > 0, "enhancement state must be set by an early inline script");
  assert.ok(stateScript < stylesheet, "enhancement state must be set before the stylesheet loads");
  assert.match(css, /\.has-js\s+\.siteHeader:not\(\.navigationEnhanced\)[^{]*\.mobileNav__panel\s*\{[^}]*display:\s*none/s);
});

test("mobile destinations remain usable before JavaScript enhancement", () => {
  const html = renderHeader({ route: "/", language: "en" });
  const panel = html.match(/<div class="mobileNav__panel"[\s\S]*?<\/div><\/div><\/div><\/header>/)?.[0] ?? "";
  const css = readFileSync(new URL("../assets/platform.css", import.meta.url), "utf8");

  assert.ok(panel, "mobile navigation panel should be present in the response HTML");
  assert.doesNotMatch(panel, /data-navigation-panel hidden/);
  for (const href of headerDestinations) {
    assert.match(panel, new RegExp(`href="${href}"`));
  }
  assert.match(css, /\.mobileNav__toggle\s*\{[^}]*display:\s*none/s);
  assert.match(css, /\.navigationEnhanced\s+\.mobileNav__toggle\s*\{[^}]*display:\s*grid/s);
  assert.match(css, /\.siteHeader:not\(\.navigationEnhanced\)[^{]*\.mobileNav__panel/);
});

function createNavigationFixture({ legacyMediaQuery = false } = {}) {
  const listeners = new Map();
  const buttonListeners = new Map();
  const panelListeners = new Map();
  const classes = new Set();
  const rootClasses = new Set();
  const outside = {};
  const link = {};
  let focused = 0;
  let breakpointListener;

  const button = {
    attributes: new Map([["aria-expanded", "false"]]),
    addEventListener(type, listener) { buttonListeners.set(type, listener); },
    removeEventListener(type) { buttonListeners.delete(type); },
    getAttribute(name) { return this.attributes.get(name); },
    setAttribute(name, value) { this.attributes.set(name, value); },
    focus() { focused += 1; },
  };
  const panel = {
    hidden: false,
    addEventListener(type, listener) { panelListeners.set(type, listener); },
    removeEventListener(type) { panelListeners.delete(type); },
  };
  const root = {
    classList: {
      add(name) { rootClasses.add(name); },
      remove(name) { rootClasses.delete(name); },
    },
    querySelector(selector) {
      if (selector === "[data-navigation-toggle]") return button;
      if (selector === "[data-navigation-panel]") return panel;
      return null;
    },
    contains(target) { return target === button || target === panel || target === link; },
  };
  const document = {
    defaultView: {
      matchMedia(query) {
        assert.equal(query, "(min-width: 1440px)");
        const mediaQuery = {
          matches: false,
        };
        if (legacyMediaQuery) {
          mediaQuery.addListener = (listener) => { breakpointListener = listener; };
          mediaQuery.removeListener = (listener) => {
            if (breakpointListener === listener) breakpointListener = undefined;
          };
        } else {
          mediaQuery.addEventListener = (type, listener) => {
            assert.equal(type, "change");
            breakpointListener = listener;
          };
          mediaQuery.removeEventListener = (type, listener) => {
            assert.equal(type, "change");
            if (breakpointListener === listener) breakpointListener = undefined;
          };
        }
        return mediaQuery;
      },
    },
    body: {
      classList: {
        toggle(name, force) { force ? classes.add(name) : classes.delete(name); },
        remove(name) { classes.delete(name); },
      },
    },
    querySelector(selector) { return selector === "[data-site-navigation]" ? root : null; },
    addEventListener(type, listener) { listeners.set(type, listener); },
    removeEventListener(type) { listeners.delete(type); },
  };

  return {
    button,
    panel,
    link,
    outside,
    classes,
    rootClasses,
    focused: () => focused,
    clickButton: () => buttonListeners.get("click")?.({ target: button }),
    clickPanelLink: () => panelListeners.get("click")?.({ target: { closest: () => link } }),
    clickOutside: () => listeners.get("click")?.({ target: outside }),
    pressEscape: () => listeners.get("keydown")?.({ key: "Escape" }),
    crossToDesktop: () => breakpointListener?.({ matches: true }),
    document,
  };
}

test("mobile navigation toggles and closes accessibly", () => {
  const fixture = createNavigationFixture();
  const unmount = mountNavigation(fixture.document);

  assert.ok(fixture.rootClasses.has("navigationEnhanced"));
  assert.equal(fixture.panel.hidden, true);

  fixture.clickButton();
  assert.equal(fixture.button.getAttribute("aria-expanded"), "true");
  assert.equal(fixture.panel.hidden, false);
  assert.ok(fixture.classes.has("navigationOpen"));

  fixture.pressEscape();
  assert.equal(fixture.button.getAttribute("aria-expanded"), "false");
  assert.equal(fixture.panel.hidden, true);
  assert.equal(fixture.focused(), 1);
  assert.equal(fixture.classes.has("navigationOpen"), false);

  fixture.clickButton();
  fixture.clickOutside();
  assert.equal(fixture.panel.hidden, true);
  assert.equal(fixture.focused(), 2);

  fixture.clickButton();
  fixture.clickPanelLink();
  assert.equal(fixture.panel.hidden, true);
  assert.equal(fixture.focused(), 3);

  unmount();
  assert.equal(fixture.classes.has("navigationOpen"), false);
  assert.equal(fixture.rootClasses.has("navigationEnhanced"), false);
});

test("crossing to the desktop breakpoint resets an open mobile menu", () => {
  const fixture = createNavigationFixture();
  mountNavigation(fixture.document);

  fixture.clickButton();
  assert.equal(fixture.panel.hidden, false);
  assert.ok(fixture.classes.has("navigationOpen"));

  fixture.crossToDesktop();
  assert.equal(fixture.button.getAttribute("aria-expanded"), "false");
  assert.equal(fixture.panel.hidden, true);
  assert.equal(fixture.classes.has("navigationOpen"), false);
});

test("legacy MediaQueryList listeners also reset and clean up the mobile menu", () => {
  const fixture = createNavigationFixture({ legacyMediaQuery: true });
  const unmount = mountNavigation(fixture.document);

  fixture.clickButton();
  fixture.crossToDesktop();
  assert.equal(fixture.button.getAttribute("aria-expanded"), "false");
  assert.equal(fixture.panel.hidden, true);
  assert.equal(fixture.classes.has("navigationOpen"), false);

  unmount();
  fixture.button.setAttribute("aria-expanded", "true");
  fixture.panel.hidden = false;
  fixture.classes.add("navigationOpen");
  fixture.crossToDesktop();
  assert.equal(fixture.button.getAttribute("aria-expanded"), "true");
  assert.equal(fixture.panel.hidden, false);
  assert.ok(fixture.classes.has("navigationOpen"));
});

test("mountNavigation is a safe no-op when chrome is absent", () => {
  assert.doesNotThrow(() => mountNavigation({ querySelector: () => null }));
});

test("shared header reserves branding space and switches to the hamburger before overlap", () => {
  const css = readFileSync(new URL("../assets/platform.css", import.meta.url), "utf8");
  const navigation = readFileSync(new URL("../assets/site-navigation.mjs", import.meta.url), "utf8");
  assert.match(css, /@media \(min-width: 1361px\)[\s\S]*?\.siteHeader__actions[^}]*min-width:\s*0[\s\S]*?\.siteHeader \.siteNav[^}]*display:\s*flex/s);
  assert.match(css, /@media \(max-width: 1439px\)[\s\S]*?\.siteHeader__actions > \.siteNav[\s\S]*?display:\s*none\s*!important[\s\S]*?\.siteHeader \.mobileNav[\s\S]*?display:\s*block\s*!important/s);
  assert.match(css, /@media \(max-width: 1439px\)[\s\S]*?\.siteHeader \.mobileNav__panel\[hidden\][^}]*display:\s*none\s*!important[\s\S]*?\.siteHeader \.mobileNav__panel:not\(\[hidden\]\)[^}]*display:\s*block\s*!important/s);
  assert.doesNotMatch(css.slice(css.lastIndexOf("@media (max-width: 1439px)")), /overflow-x:\s*clip/);
  assert.match(navigation, /matchMedia\?\.\("\(min-width: 1440px\)"\)/);
});

test("shared header keeps the enlarged brand within a non-overlapping desktop row", async () => {
  const { readFile } = await import("node:fs/promises");
  const css = await readFile("assets/platform.css", "utf8");
  assert.match(css, /\.siteHeader[^}]*min-width:\s*0/s);
  assert.match(css, /\.siteHeader__actions[^}]*min-width:\s*0/s);
  assert.match(css, /\.siteHeader \.brand__wordmark[^}]*min-width:\s*0/s);
  assert.doesNotMatch(css.slice(css.lastIndexOf("@media (max-width: 768px)")), /\.siteHeader[^}]*overflow-x:\s*clip/);
});

test("large desktop header constrains branding and keeps full navigation in normal flex flow", async () => {
  const { readFile } = await import("node:fs/promises");
  const css = await readFile("assets/platform.css", "utf8");
  const largeDesktop = css.slice(css.lastIndexOf("@media (min-width: 1440px)"));
  assert.match(largeDesktop, /\.siteHeader,\s*\.site-header\s*\{[^}]*display:\s*flex[^}]*align-items:\s*center[^}]*justify-content:\s*space-between[^}]*gap:/s);
  assert.match(largeDesktop, /\.siteHeader\s*>\s*\.brand,\s*\.site-header\s*>\s*\.brand\s*\{[^}]*flex:\s*1\s+1\s+520px[^}]*min-width:\s*0[^}]*max-width:\s*520px/s);
  assert.match(largeDesktop, /\.siteHeader__actions\s*\{[^}]*flex:\s*0\s+0\s+auto[^}]*margin-left:\s*auto/s);
  assert.match(largeDesktop, /\.siteHeader__actions\s*>\s*\.siteNav\s*\{[^}]*flex:\s*0\s+0\s+auto/s);
  assert.match(largeDesktop, /\.siteHeader\s+\.brand__wordmark,\s*\.site-header\s+\.brand__wordmark\s*\{[^}]*min-width:\s*0[^}]*max-width:\s*100%/s);
  assert.match(largeDesktop, /@media \(max-width:\s*1439px\)[\s\S]*?\.siteHeader\s+\.brand__wordmark,\s*\.site-header\s+\.brand__wordmark\s*\{[^}]*min-width:\s*0[^}]*max-width:\s*100%/s);
  assert.match(largeDesktop, /@media \(max-width:\s*1439px\)[\s\S]*?\.siteHeader,[\s\S]*?width:\s*100vw[^}]*max-width:\s*100vw/s);
  assert.match(largeDesktop, /@media \(max-width:\s*1439px\)[\s\S]*?\.siteHeader__actions\s*\{[^}]*width:\s*48px/s);
  assert.match(largeDesktop, /@media \(max-width:\s*1439px\)[\s\S]*?\.siteHeader \.mobileNav,[\s\S]*?width:\s*48px/s);
});

test("shared header stays sticky and protects anchored content from its height", async () => {
  const { readFile } = await import("node:fs/promises");
  const css = await readFile("assets/platform.css", "utf8");
  assert.match(css, /\.siteHeader,\s*\.site-header\s*\{[\s\S]*?position:\s*sticky/s);
  assert.match(css, /\.siteHeader,\s*\.site-header\s*\{[\s\S]*?top:\s*0/s);
  assert.match(css, /html\s*\{[\s\S]*?scroll-padding-block-start:/s);
});
