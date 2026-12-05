export const invitation = "I thought you might be interested in Unleash Your Power — a practical way to explore focus, thought and personal development through a free 7-Day Experience. No pressure — just take a look if it speaks to you.";
export const startFreeUrl = "https://unleashyourpowerwithtariq.com/start-free/";
export const supportEmail = "tariq@unleashyourpowerwithtariq.com";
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
    if (link) {
      link.href = hasCode ? url : startFreeUrl;
      link.textContent = hasCode ? url : "Enter your code to create your link";
    }
    if (whatsapp) { whatsapp.href = buildReferralShareUrl(url); whatsapp.removeAttribute("aria-disabled"); }
    copyButton.disabled = !hasCode;
    const affiliateCopy = document.querySelector("[data-affiliate-copy-link]");
    const affiliateOpen = document.querySelector("[data-affiliate-open-link]");
    if (affiliateCopy) affiliateCopy.disabled = !hasCode;
    if (affiliateOpen) affiliateOpen.disabled = !hasCode;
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
    const status = application.querySelector("[data-affiliate-application-status]");
    const submit = application.querySelector('button[type="submit"]');
    if (!application.checkValidity()) { application.reportValidity(); return; }
    const values = Object.fromEntries(new FormData(application));
    const payload = {
      type: "affiliate_application", submissionId: crypto.randomUUID(),
      firstName: String(values.firstName || "").trim(), surname: String(values.surname || "").trim(),
      email: String(values.email || "").trim(), partnerType: String(values.partnerType || "").trim(),
      whatsapp: String(values.whatsapp || "").trim(), platform: String(values.platform || "").trim(),
      organisation: String(values.organisation || "").trim(), plan: String(values.plan || "").trim(),
      terms: values.terms === "on", website: String(values.website || "")
    };
    const endpoint = application.dataset.affiliateEndpoint;
    if (!endpoint || !/^https:\/\/[^/?#]+\/affiliate$/.test(endpoint)) {
      if (status) status.textContent = "Applications are temporarily unavailable. Please contact Tariq directly at " + supportEmail + ".";
      return;
    }
    submit.disabled = true; submit.textContent = "SUBMITTING APPLICATION…";
    if (status) status.textContent = "Sending your application securely…";
    try {
      const response = await fetch(endpoint, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(payload) });
      const requestId = response.headers.get("X-Request-ID") || "";
      const result = await response.json();
      if (!response.ok || result.ok !== true || result.stored !== true) {
        const error = new Error("Submission was not saved. Please try again."); error.requestId = requestId; throw error;
      }
      application.reset();
      application.classList.add("is-submitted");
      application.querySelectorAll("input, select, textarea, button").forEach((field) => { field.disabled = true; });
      if (submit) submit.textContent = "APPLICATION RECEIVED ✓";
      const note = application.querySelector(".affiliateApplication__note");
      if (note) note.hidden = true;
      if (status) {
        status.classList.add("is-success");
        status.textContent = result.notification === "sent"
          ? "Application received and saved securely. A confirmation email has been sent to you, and Tariq has been notified."
          : "Application received and saved securely. Email notification is pending; Tariq will follow up.";
      }
      const success = document.createElement("p");
      success.className = "affiliateApplication__success";
      success.setAttribute("role", "status");
      success.textContent = "Application reference: " + payload.submissionId;
      application.append(success);
    } catch (error) {
      submit.disabled = false; submit.textContent = "SUBMIT APPLICATION";
      if (status) status.textContent = (error.message || "We could not submit your application.") + (error.requestId ? " Reference: " + error.requestId : "");
    }
  });
}

if (typeof document !== "undefined") {
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initReferral, { once: true });
  else initReferral();
}
