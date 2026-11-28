import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { referralPage } from "../src/pages/referral.mjs";
import { siteData } from "../content/site-data.mjs";
import { translations } from "../content/translations.mjs";

test("the UYP partner page presents one simple KISS package for every partner type", () => {
  const page = referralPage(siteData);
  assert.match(page.body, /THE UYP PARTNER PROGRAMME/);
  assert.match(page.body, /KISS: Keep It Simple, Stupid\./);
  assert.match(page.body, /One package\. Different ways to collaborate\./);
  assert.match(page.body, /Affiliates/);
  assert.match(page.body, /Collaborators/);
  assert.match(page.body, /Community &amp; strategic partners/);
  assert.match(page.body, /25% commission on eligible referred sales/);
  assert.match(page.body, /COMPLETE JOURNEY · £997/);
  assert.match(page.body, /£249\.25/);
  assert.match(page.body, /No earnings are guaranteed/);
  assert.deepEqual(page.scripts, ["/assets/referral.mjs"]);
  assert.deepEqual(page.styles, ["/assets/referral-page.css?v=20261128-affiliate-link-earnings"]);
});

test("the package keeps one clear referral link builder and share message", () => {
  const page = referralPage(siteData);
  assert.match(page.body, /data-affiliate-code/);
  assert.match(page.body, /data-affiliate-build/);
  assert.match(page.body, /data-affiliate-copy-link/);
  assert.match(page.body, /data-affiliate-whatsapp|data-referral-whatsapp/);
  assert.match(page.body, /data-referral-copy-button/);
  assert.match(page.body, /data-referral-copy/);
  assert.match(page.body, /https:\/\/unleashyourpowerwithtariq\.com\/start-free\//);
});

test("the partner enquiry stays lightweight and supports all three partner types", async () => {
  const page = referralPage(siteData);
  assert.match(page.body, /data-affiliate-application/);
  assert.match(page.body, /name="partnerType"/);
  assert.match(page.body, /Applications are reviewed before any partner code or commission eligibility is issued/);
  assert.match(page.body, /Your approved UYP partner code/);
  assert.match(page.body, /Only use the code issued to you by UYP/);
  assert.match(page.body, /CREATE MY LINK/);
  assert.match(page.body, /value="Affiliate"/);
  assert.match(page.body, /value="Collaborator"/);
  assert.match(page.body, /value="Community or strategic partner"/);
  assert.match(page.body, /SUBMIT APPLICATION|SEND PARTNER ENQUIRY/);
  assert.match(page.body, /Bespoke campaigns, paid advertising or custom marketing work are discussed separately/);
  const referralScript = await readFile(new URL("../assets/referral.mjs", import.meta.url), "utf8");
  assert.match(referralScript, /application\.checkValidity\(\)/);
  assert.match(referralScript, /application\.checkValidity\(\)/);

});


test("the partner enquiry form controls stay within the card on narrow mobile screens", async () => {
  const styles = await readFile(new URL("../assets/referral-page.css", import.meta.url), "utf8");
  assert.match(styles, /\.referralPage\[data-partner-page\].*\.affiliateApplication input[\s\S]*?width:\s*100%/);
  assert.match(styles, /\.referralPage\[data-partner-page\].*\.affiliateApplication select[\s\S]*?min-width:\s*0/);
  assert.match(styles, /box-sizing:\s*border-box/);
  assert.match(styles, /grid-template-columns:\s*minmax\(0,\s*1fr\)/);
});

test("existing referral tracking keeps sanitised personal codes", async () => {
  const source = await import("../assets/referral.mjs");
  assert.equal(source.sanitiseAffiliateCode("John Smith"), "john-smith");
  assert.equal(source.buildAffiliateLink("Tariq"), "https://unleashyourpowerwithtariq.com/start-free/?ref=tariq");
  assert.match(decodeURIComponent(source.buildReferralShareUrl(source.buildAffiliateLink("Tariq"))), /start-free\/\?ref=tariq/);
});

test("partner page retains the existing navigation label", () => {
  assert.equal(translations["nav.referral"].en, "Refer & Earn");
});

test("the Master Key article PDF is generated, included in the static build and published for connected hosts", async () => {
  const { buildSite } = await import("../tools/build-site.mjs");
  const { mkdtemp, rm, readFile: read } = await import("node:fs/promises");
  const os = await import("node:os");
  const path = await import("node:path");
  const workflow = await readFile(new URL("../.github/workflows/static-site-build.yml", import.meta.url), "utf8");
  const outputRoot = await mkdtemp(path.join(os.tmpdir(), "uyp-article-pdf-"));
  try {
    const build = await buildSite({ outputRoot });
    const pdfPath = path.join(outputRoot, "downloads/master-key-system-24-week-deep-dive.pdf");
    const pdf = await read(pdfPath);
    assert.ok(pdf.length > 5000);
    assert.equal(pdf.subarray(0, 8).toString(), "%PDF-1.4");
    assert.ok(build.files.includes("downloads/master-key-system-24-week-deep-dive.pdf"));
    assert.match(workflow, /Publish generated Master Key article PDF for connected static hosts/);
    assert.match(workflow, /contents: write/);
    assert.match(workflow, /git add downloads\/master-key-system-24-week-deep-dive\.pdf/);
  } finally {
    await rm(outputRoot, { recursive: true, force: true });
  }
});


test("affiliate application confirmation has a clear success state and hides the pre-submit note", async () => {
  const script = await readFile(new URL("../assets/referral.mjs", import.meta.url), "utf8");
  assert.match(script, /APPLICATION RECEIVED ✓/);
  assert.match(script, /note\.hidden = true/);
  assert.match(script, /classList\.add\("is-submitted"\)/);
  assert.match(script, /A confirmation email has been sent to you, and Tariq has been notified/);
  assert.match(script, /Email notification is pending; Tariq will follow up/);
});


test("affiliate page explains the approved-code process and shows clear commission scenarios", () => {
  const page = referralPage(siteData);
  assert.match(page.body, /Receive your personal code by email or WhatsApp/);
  assert.match(page.body, /Enter the exact code/);
  assert.match(page.body, /£24\.25/);
  assert.match(page.body, /£121\.25/);
  assert.match(page.body, /£249\.25/);
  assert.match(page.body, /£498\.50/);
  assert.match(page.body, /£2,492\.50/);
  assert.match(page.body, /GROWTH EXAMPLE/);
  assert.match(page.body, /£5,000/);
  assert.match(page.body, /£1,250 total commission/);
  assert.match(page.body, /not a product price/);
  assert.match(page.body, /Illustrations only/);
});
