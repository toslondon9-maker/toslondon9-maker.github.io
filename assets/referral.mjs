export const invitation = "I thought you might be interested in Unleash Your Power — a practical way to explore focus, thought and personal development through a free 7-Day Experience. No pressure — just take a look if it speaks to you.";
export const startFreeUrl = "https://unleashyourpowerwithtariq.com/start-free/";
export function sanitiseAffiliateCode(value) { return String(value ?? "").trim().replace(/\s+/g, "-").replace(/[^a-zA-Z0-9_-]/g, "").toLowerCase().slice(0, 40); }
export function buildAffiliateLink(code) { const safe = sanitiseAffiliateCode(code); return safe ? `${startFreeUrl}?ref=${encodeURIComponent(safe)}` : startFreeUrl; }
export async function copyAffiliateLink(url, navigatorObject = globalThis.navigator) { if (!navigatorObject?.clipboard?.writeText) return false; try { await navigatorObject.clipboard.writeText(url); return true; } catch { return false; } }

export function buildReferralShareUrl(affiliateUrl = "") {
  let destination = startFreeUrl;
  try {
    const candidate = new URL(affiliateUrl || startFreeUrl);
    if (sanitiseAffiliateCode(candidate.searchParams.get("ref"))) destination = candidate.href;
  } catch {}
  return `https://wa.me/?text=${encodeURIComponent(`${invitation} ${destination}`)}`;
}

export async function copyReferralMessage(affiliateUrl, navigatorObject = globalThis.navigator) {
  if (!affiliateUrl || !sanitiseAffiliateCode(new URL(affiliateUrl).searchParams.get("ref"))) return false;
  const text = `${invitation} ${affiliateUrl}`;
  if (!navigatorObject?.clipboard?.writeText) return false;
  try { await navigatorObject.clipboard.writeText(text); return true; } catch { return false; }
}

function initReferral() {
  const personalSection = document.querySelector(".referralInvite");
  const affiliateSection = document.querySelector(".affiliateLinkSection");
  if (personalSection && !document.getElementById("personal-invite")) { const alias = document.createElement("span"); alias.id = "personal-invite"; alias.className = "anchor-alias"; alias.setAttribute("aria-hidden", "true"); personalSection.prepend(alias); }
  personalSection?.setAttribute("id", "share-personally");
  affiliateSection?.setAttribute("id", "affiliate-link");
  if (personalSection && !personalSection.querySelector(".referralAffiliateBridge")) {
    const bridge = document.createElement("p"); bridge.className = "referralAffiliateBridge"; bridge.innerHTML = 'Want to promote Unleash Your Power to a wider audience? <a href="#affiliate-link">Create your affiliate link</a> below.'; personalSection.append(bridge);
  }
  const copyButton = document.querySelector("[data-referral-copy-button]");
  const status = document.querySelector("[data-referral-status]");
  const whatsapp = document.querySelector("[data-referral-whatsapp]");
  if (!copyButton || !status) return;
  const codeInput = document.querySelector("[data-affiliate-code]");
  const link = document.querySelector("[data-affiliate-link]");
  const build = document.querySelector("[data-affiliate-build]");
  const setShareState = () => {
    const url = buildAffiliateLink(codeInput?.value);
    const hasCode = Boolean(sanitiseAffiliateCode(codeInput?.value));
    if (link) { link.href = url; link.textContent = url; }
    if (whatsapp) { whatsapp.href = buildReferralShareUrl(url); whatsapp.removeAttribute("aria-disabled"); }
    copyButton.disabled = !hasCode;
    return url;
  };
  copyButton.addEventListener("click", async () => {
    const copied = await copyReferralMessage(setShareState());
    status.textContent = copied ? "Copied!" : "Copy unavailable — select the invitation text to copy it.";
    if (copied) window.setTimeout(() => { status.textContent = ""; }, 3500);
  });
  const refresh = () => setShareState();
  build?.addEventListener("click", refresh); codeInput?.addEventListener("input", refresh); refresh();
  const copyLink = document.querySelector("[data-affiliate-copy-link]"); const openLink = document.querySelector("[data-affiliate-open-link]"); const linkStatus = document.querySelector("[data-affiliate-link-status]");
  copyLink?.addEventListener("click", async () => { const copied = await copyAffiliateLink(link?.href || startFreeUrl); if (linkStatus) linkStatus.textContent = copied ? "Copied!" : "Copy unavailable — select the link to copy it."; });
  openLink?.addEventListener("click", () => { if (link) window.open(link.href, "_blank", "noopener,noreferrer"); });
  const application = document.querySelector("[data-affiliate-application]");
  application?.addEventListener("submit", async (event) => {
    event.preventDefault();
    const applicationStatus = application.querySelector("[data-affiliate-application-status]");
    if (!application.checkValidity()) {
      application.reportValidity();
      if (applicationStatus) applicationStatus.textContent = "Please complete the required fields and accept the affiliate terms.";
      return;
    }
    const values = Object.fromEntries(new FormData(application));
    const recipient = application.dataset.affiliateApplicationEmail || "tariq@unleashyourpowerwithtariq.com";
    const subjectText = "Unleash Your Power affiliate application";
    const bodyText = [
      "UNLEASH YOUR POWER — AFFILIATE APPLICATION",
      "",
      "Name: " + (values.firstName || "") + " " + (values.surname || ""),
      "Email: " + (values.email || ""),
      "Partner type: " + (values.partnerType || ""),
      "WhatsApp: " + (values.whatsapp || ""),
      "Website / social / community: " + (values.platform || ""),
      "Organisation: " + (values.organisation || ""),
      "Idea: " + (values.plan || ""),
      "",
      "Terms acknowledged: " + (values.terms ? "Yes" : "No"),
    ].join("\n");
    const mailto = "mailto:" + recipient + "?subject=" + encodeURIComponent(subjectText) + "&body=" + encodeURIComponent(bodyText);
    let fallback = application.querySelector("[data-affiliate-email-fallback]");
    if (!fallback) {
      fallback = document.createElement("details");
      fallback.dataset.affiliateEmailFallback = "";
      fallback.className = "affiliateApplication__fallback";
      const heading = document.createElement("summary");
      heading.textContent = "If your email app did not open — show backup options";
      const backupContent = document.createElement("div");
      backupContent.className = "affiliateApplication__fallbackContent";
      const explanation = document.createElement("p");
      explanation.textContent = "Your application has not been sent yet. Copy the application details below, then email them to " + recipient + ".";
      const copyButton = document.createElement("button");
      copyButton.type = "button";
      copyButton.className = "button--secondary";
      copyButton.textContent = "COPY APPLICATION DETAILS";
      const emailLink = document.createElement("a");
      emailLink.href = "mailto:" + recipient;
      emailLink.textContent = "Email " + recipient;
      const details = document.createElement("textarea");
      details.readOnly = true;
      details.rows = 10;
      details.setAttribute("aria-label", "Affiliate application details to copy");
      details.value = bodyText;
      copyButton.addEventListener("click", async () => {
        try {
          if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(details.value);
          else { details.focus(); details.select(); if (!document.execCommand("copy")) throw new Error("copy unavailable"); }
          copyButton.textContent = "COPIED — NOW EMAIL UYP";
        } catch {
          details.focus(); details.select();
          copyButton.textContent = "SELECTED — COPY THE TEXT";
        }
      });
      backupContent.append(explanation, copyButton, emailLink, details);
      fallback.append(heading, backupContent);
      application.append(fallback);
    } else {
      const details = fallback.querySelector("textarea");
      if (details) details.value = bodyText;
    }
    if (applicationStatus) applicationStatus.textContent = "Your email app should open with the application ready. Please review it and press Send. If it does not open, expand the backup options below.";
    window.location.href = mailto;
  });
}

if (typeof document !== "undefined") {
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initReferral, { once: true });
  else initReferral();
}
