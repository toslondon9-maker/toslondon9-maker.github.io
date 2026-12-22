const LEAD_COLUMNS = ["Submission date/time", "Submission ID", "First name", "Surname", "Email", "WhatsApp", "Main goal", "Current difficulty", "WhatsApp consent", "Email marketing consent", "Source page", "Language", "Lead status", "Notes", "Notification status", "Remaining email quota", "Dedupe key", "Welcome email status", "Welcome email sent at", "Welcome email error", "Sequence day sent", "Sequence email sent at", "Sequence email status", "Sequence email error", "Affiliate code"];
const LEAD_COLUMN_INDEX = { submissionId: 1, email: 4, whatsapp: 5, emailMarketing: 9, notification: 14, dedupe: 16, welcomeStatus: 17, welcomeSentAt: 18, welcomeError: 19, sequenceDay: 20, sequenceSentAt: 21, sequenceStatus: 22, sequenceError: 23 };
const SEQUENCE_LESSONS = [
  { day: 2, title: "Take Back Your Attention", titleEs: "Recupera tu atención", message: "Take a few quiet minutes to observe and reflect on what captures your attention, then return gently to what you chose to focus on.", messageEs: "Dedica unos minutos tranquilos: observa y reflexiona sobre lo que capta tu atención y vuelve con suavidad a aquello en lo que elegiste enfocarte.", route: "/start-free/day-2-take-back-your-attention/" },
  { day: 3, title: "Recognise What Keeps Repeating", titleEs: "Reconoce lo que se repite", message: "This is a supportive check-in: notice the first thought and response when a familiar situation appears. Continue with today's practice; no purchase is needed.", messageEs: "Este es un mensaje de apoyo: observa el primer pensamiento y la respuesta cuando aparezca una situación conocida. Continúa con la práctica de hoy; no necesitas comprar nada.", route: "/start-free/day-3-recognise-what-keeps-repeating/" },
  { day: 4, title: "Give Your Mind a Direction", titleEs: "Dale una dirección a tu mente", message: "Consistent practice matters more than rushing. Choose one clear direction for your attention and write it in a sentence you can return to today.", messageEs: "La práctica constante importa más que avanzar deprisa. Elige una dirección clara para tu atención y escríbela en una frase a la que puedas volver hoy.", route: "/start-free/day-4-give-your-mind-a-direction/" },
  { day: 5, title: "Become Someone You Can Rely On", titleEs: "Conviértete en alguien en quien puedas confiar", message: "Review what you are noticing across the experience, then choose one small commitment you can keep today to build self-trust.", messageEs: "Repasa lo que estás observando durante la experiencia y elige hoy un pequeño compromiso que puedas cumplir para fortalecer la confianza en ti.", route: "/start-free/day-5-become-someone-you-can-rely-on/" },
  { day: 6, title: "Strengthen the New Pattern", titleEs: "Refuerza el nuevo patrón", message: "Use today's practice to decide what you would like to do next, then express that useful direction through one action.", messageEs: "Usa la práctica de hoy para decidir qué te gustaría hacer después y expresa esa dirección útil mediante una acción.", route: "/start-free/day-6-change-from-the-inside-out/" },
  { day: 7, title: "Choose What Happens Next", titleEs: "Elige qué viene después", message: "Look back across the week, notice which practice you would willingly repeat and choose a realistic time to return to it.", messageEs: "Repasa la semana, observa qué práctica repetirías de buen grado y elige un momento realista para retomarla.", route: "/start-free/day-7-make-it-part-of-how-you-live/" },
];
const LEAD_LIMITS = { name: 80, email: 254, whatsapp: 32, message: 1000 };
const LEAD_UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const LEAD_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const LEAD_WHATSAPP = /^\+[1-9]\d{7,30}$/;
const START_FREE_DASHBOARD_URL = "https://unleashyourpowerwithtariq.com/start-free/";
const DAY_ONE_URL = START_FREE_DASHBOARD_URL + "day-1-see-whats-running-your-life/";
const WHATSAPP_BOOKING_URL = "https://wa.me/34611223345?text=" + encodeURIComponent("Hi Tariq, I’d like to book a free 15-minute call to discuss Unleash Your Power.");
function json(body) { return ContentService.createTextOutput(JSON.stringify(body)).setMimeType(ContentService.MimeType.JSON); }
function text(value) { return typeof value === "string" ? value.trim() : ""; }
function sanitizeSpreadsheetValue(value) { if (value === undefined || value === null || typeof value !== "string") return value === undefined || value === null ? "" : value; const safe = value.trim(); return /^[=+\-@]/.test(safe) ? "'" + safe : safe; }
function normaliseLead(request) { return { submissionId: text(request.submissionId), submittedAtMs: Number(request.submittedAtMs), firstName: text(request.firstName), surname: text(request.surname), email: text(request.email).toLowerCase(), whatsapp: text(request.whatsapp).replace(/[\s()-]/g, ""), goal: text(request.goal), difficulty: text(request.difficulty), consent: request.consent === true, emailMarketing: request.emailMarketing === true, sourcePage: text(request.sourcePage), language: text(request.language), website: text(request.website), affiliate_code: text(request.affiliate_code) }; }
function validLead(request, nowMs) {
  const lead = normaliseLead(request);
  if (!LEAD_UUID.test(lead.submissionId) || lead.website || lead.sourcePage !== "/start-free/" || ["en", "es"].indexOf(lead.language) === -1) return null;
  if (!lead.firstName || lead.firstName.length > LEAD_LIMITS.name || lead.surname.length > LEAD_LIMITS.name) return null;
  if (!LEAD_EMAIL.test(lead.email) || lead.email.length > LEAD_LIMITS.email) return null;
  if ((lead.whatsapp && !LEAD_WHATSAPP.test(lead.whatsapp)) || lead.whatsapp.length > LEAD_LIMITS.whatsapp) return null;
  if (lead.goal.length > LEAD_LIMITS.message || lead.difficulty.length > LEAD_LIMITS.message) return null;
  if (typeof request.consent !== "boolean" || typeof request.emailMarketing !== "boolean") return null;
  if (lead.affiliate_code && !/^[a-zA-Z0-9_-]{1,40}$/.test(lead.affiliate_code)) return null;
  if (!isFinite(lead.submittedAtMs) || lead.submittedAtMs > nowMs || nowMs - lead.submittedAtMs < 3000) return null;
  return lead;
}
function dedupeKey(lead) {
  const bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, lead.email);
  return bytes.map(function(byte) { const value = byte < 0 ? byte + 256 : byte; return ("0" + value.toString(16)).slice(-2); }).join("");
}
function priorNotification(row) { return row[LEAD_COLUMN_INDEX.welcomeStatus] === "sent" || row[LEAD_COLUMN_INDEX.welcomeStatus] === "Sent" || row[LEAD_COLUMN_INDEX.notification] === "Sent" ? "sent" : "pending"; }
function ensureColumns(sheet) {
  const values = sheet.getDataRange().getValues();
  if (!values.length) { sheet.appendRow(LEAD_COLUMNS); return; }
  const headers = values[0].map(String);
  const missing = LEAD_COLUMNS.filter(function(column) { return headers.indexOf(column) === -1; });
  if (missing.length) sheet.getRange(1, headers.length + 1, 1, missing.length).setValues([missing]);
}
function escapeHtml(value) { return String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\"/g, "&quot;").replace(/'/g, "&#39;"); }
function welcomeEmail(lead) {
  const firstName = escapeHtml(lead.firstName);
  const spanish = lead.language === "es";
  const subject = spanish ? "Bienvenido: tu experiencia gratuita de 7 días" : "Welcome — your Free 7-Day Experience starts here";
  const body = spanish
    ? "Hola " + lead.firstName + ",\n\nMe alegra que estés aquí. Gracias por dar este primer paso y por dedicarte tiempo a explorar tu potencial.\n\nCreé Unleash Your Power para hacer que las ideas del desarrollo personal sean más fáciles de explorar y llevar a la práctica. Mi trabajo se inspira en The Master Key System, de Charles F. Haanel: una obra estructurada en 24 partes que invita a estudiar y practicar la atención, la concentración, la imaginación y la dirección consciente del pensamiento.\n\n¿QUÉ PUEDES EXPLORAR AQUÍ?\n\n1. Conocerte mejor: observar los pensamientos, hábitos y respuestas que influyen en tus decisiones.\n2. Practicar, no solo leer: trabajar con pequeñas lecciones, preguntas y ejercicios que puedes llevar a tu vida diaria.\n3. Seguir un camino estructurado: empezar con siete días y, si te resulta útil, descubrir después el recorrido completo de 24 semanas con orientación y apoyo.\n\nNo prometo resultados instantáneos ni una fórmula mágica. La invitación es sencilla: explora con curiosidad, practica a tu ritmo y decide por ti mismo qué te aporta valor.\n\nTu primer paso está listo:\nDía 1: " + DAY_ONE_URL + "\n\nTu espacio de inicio: " + START_FREE_DASHBOARD_URL + "\n\nTu registro se ha completado.\n\nSi quieres conocer mejor mi trabajo y por qué creé UYP, puedes visitar: https://unleashyourpowerwithtariq.com/\n\n¿Tienes alguna pregunta? Puedes hablar conmigo por WhatsApp: " + WHATSAPP_BOOKING_URL + "\n\nGracias por estar aquí.\nTariq Saddique\nUnleash Your Power"
    : "Hi " + lead.firstName + ",\n\nI’m glad you’re here. Thank you for taking this first step and giving yourself the opportunity to explore your potential.\n\nI created Unleash Your Power to make personal-development ideas easier to explore, understand and put into practice. My work is inspired by Charles F. Haanel’s The Master Key System: a structured 24-part work that invites us to study and practise attention, concentration, imagination and the conscious direction of thought.\n\nWHAT CAN YOU EXPLORE HERE?\n\n1. Understand yourself more clearly: notice the thoughts, habits and responses that influence your decisions.\n2. Practise, rather than simply read: use short lessons, reflection questions and exercises you can bring into everyday life.\n3. Follow a structured path: begin with seven days and, if it proves valuable, explore the complete 24-week journey with guidance and support.\n\nI don’t promise instant results or a magic formula. The invitation is simple: explore with curiosity, practise at your own pace and decide for yourself what is useful.\n\nYour first step is ready:\nDay 1: " + DAY_ONE_URL + "\n\nYour Start Free space: " + START_FREE_DASHBOARD_URL + "\n\nIf you’d like to learn more about my work and why I created UYP, visit: https://unleashyourpowerwithtariq.com/\n\nQuestions? You can contact me on WhatsApp: " + WHATSAPP_BOOKING_URL + "\n\nThank you for being here.\nTariq Saddique\nUnleash Your Power";
  const html = spanish
    ? "<p>Hola " + firstName + ",</p><p>Me alegra que estés aquí. Gracias por dar este primer paso y por dedicarte tiempo a explorar tu potencial.</p><p>Creé Unleash Your Power para hacer que las ideas del desarrollo personal sean más fáciles de explorar y llevar a la práctica. Mi trabajo se inspira en <em>The Master Key System</em>, de Charles F. Haanel: una obra estructurada en 24 partes que invita a estudiar y practicar la atención, la concentración, la imaginación y la dirección consciente del pensamiento.</p><p><strong>¿QUÉ PUEDES EXPLORAR AQUÍ?</strong></p><ol><li><strong>Conocerte mejor:</strong> observar los pensamientos, hábitos y respuestas que influyen en tus decisiones.</li><li><strong>Practicar, no solo leer:</strong> trabajar con pequeñas lecciones, preguntas y ejercicios que puedes llevar a tu vida diaria.</li><li><strong>Seguir un camino estructurado:</strong> empezar con siete días y, si te resulta útil, descubrir después el recorrido completo de 24 semanas con orientación y apoyo.</li></ol><p>No prometo resultados instantáneos ni una fórmula mágica. La invitación es sencilla: explora con curiosidad, practica a tu ritmo y decide por ti mismo qué te aporta valor.</p><p><a href=\"" + DAY_ONE_URL + "\">Empieza el Día 1</a><br><a href=\"" + START_FREE_DASHBOARD_URL + "\">Abre tu espacio de inicio</a></p><p>Tu registro se ha completado.</p><p>Si quieres conocer mejor mi trabajo y por qué creé UYP, <a href=\"https://unleashyourpowerwithtariq.com/\">visita Unleash Your Power</a>.</p><p><a href=\""+ WHATSAPP_BOOKING_URL +"\">Habla con Tariq por WhatsApp</a></p><p>Gracias por estar aquí.<br>Tariq Saddique<br>Unleash Your Power</p>"
    : "<p>Hi " + firstName + ",</p><p>I’m glad you’re here. Thank you for taking this first step and giving yourself the opportunity to explore your potential.</p><p>I created Unleash Your Power to make personal-development ideas easier to explore, understand and put into practice. My work is inspired by Charles F. Haanel’s <em>The Master Key System</em>: a structured 24-part work that invites us to study and practise attention, concentration, imagination and the conscious direction of thought.</p><p><strong>WHAT CAN YOU EXPLORE HERE?</strong></p><ol><li><strong>Understand yourself more clearly:</strong> notice the thoughts, habits and responses that influence your decisions.</li><li><strong>Practise, rather than simply read:</strong> use short lessons, reflection questions and exercises you can bring into everyday life.</li><li><strong>Follow a structured path:</strong> begin with seven days and, if it proves valuable, explore the complete 24-week journey with guidance and support.</li></ol><p>I don’t promise instant results or a magic formula. The invitation is simple: explore with curiosity, practise at your own pace and decide for yourself what is useful.</p><p><a href=\"" + DAY_ONE_URL + "\">Start Day 1</a><br><a href=\"" + START_FREE_DASHBOARD_URL + "\">Open your Start Free space</a></p><p>If you’d like to learn more about my work and why I created UYP, <a href=\"https://unleashyourpowerwithtariq.com/\">visit Unleash Your Power</a>.</p><p><a href=\""+ WHATSAPP_BOOKING_URL +"\">Talk to Tariq on WhatsApp</a></p><p>Thank you for being here.<br>Tariq Saddique<br>Unleash Your Power</p>";
  return { body: body, html: html, subject: subject };
}
function dayNumber(value) {
  const formatted = Utilities.formatDate(new Date(value), "Europe/Madrid", "yyyy-MM-dd");
  const parts = formatted.split("-").map(Number);
  return Date.UTC(parts[0], parts[1] - 1, parts[2]) / 86400000;
}
function sequenceEmail(firstName, lesson, language) {
  const name = escapeHtml(firstName);
  const url = "https://unleashyourpowerwithtariq.com" + lesson.route;
  const spanish = language === "es";
  const title = spanish ? lesson.titleEs : lesson.title;
  const message = spanish ? lesson.messageEs : lesson.message;
  const dayLabel = spanish ? "Día " + lesson.day + " de 7" : "Day " + lesson.day + " of 7";
  const ready = spanish ? "Tu experiencia gratuita de 7 días está lista" : "your Free 7-Day Experience is ready";
  const intro = spanish ? ready + ": " + title : dayLabel + " of " + ready + ": " + title;
  const quiet = spanish ? "Regálate unos minutos tranquilos hoy. Lee la lección, completa el ejercicio y observa qué aparece." : "Give yourself a few quiet minutes today. Read the lesson, complete the exercise and notice what comes up.";
  const start = spanish ? "Empezar el día " + lesson.day : "Start Day " + lesson.day;
  const signoff = spanish ? "Te acompaño en el camino" : "With you on the journey";
  let body = spanish
    ? "Hola " + firstName + ",\n\n" + intro + ".\n\n" + message + "\n\n" + quiet + "\n\n" + start + ":\n" + url
    : "Hi " + firstName + ",\n\n" + intro + ".\n\n" + message + "\n\n" + quiet + "\n\n" + start + ":\n" + url;
  let html = spanish
    ? "<p>Hola " + name + ",</p><p>" + escapeHtml(intro) + ".</p><p>" + escapeHtml(message) + "</p><p>" + quiet + "</p><p><a href=\"" + url + "\">" + start + "</a></p>"
    : "<p>Hi " + name + ",</p><p>" + escapeHtml(intro) + ".</p><p>" + escapeHtml(message) + "</p><p>" + quiet + "</p><p><a href=\"" + url + "\">" + start + "</a></p>";
  if (lesson.day === 7) {
    const foundationUrl = "https://unleashyourpowerwithtariq.com/foundation/";
    const journeyUrl = "https://unleashyourpowerwithtariq.com/complete-journey/";
    const masteryUrl = "https://unleashyourpowerwithtariq.com/coaching/#mastery-circle";
    const congratulations = spanish ? "Enhorabuena: has llegado al final de tu experiencia gratuita de 7 días." : "Congratulations — you have reached the end of your Free 7-Day Experience.";
    const next = spanish ? "Si quieres continuar, puedes explorar Foundation de cuatro semanas por £97 o conocer el recorrido completo de 24 semanas." : "If you would like to continue, you can explore the four-week Foundation stage for £97 or the complete 24-week journey.";
    const whatsapp = spanish ? "Si te ayudaría conversar, puedes reservar una conversación gratuita de 15 minutos por WhatsApp con Tariq." : "If a conversation would help, you can book a free 15-minute WhatsApp conversation with Tariq.";
    const whatsappLabel = spanish ? "Hablar con Tariq por WhatsApp" : "Speak with Tariq on WhatsApp";
    const noPressure = spanish ? "No hay presión para elegir ningún siguiente paso." : "There is no pressure to choose any next step.";
    const caveat = spanish ? "Los resultados dependen de tus circunstancias, participación y práctica constante." : "Outcomes depend on your circumstances, participation and consistent practice.";
    const foundationLabel = spanish ? "Continuar con Foundation (£97)" : "Continue with Foundation (£97)";
    const journeyLabel = spanish ? "Explorar el recorrido completo de 24 semanas" : "Explore the complete 24-week journey";
    const circle = spanish
      ? "Si prefieres estudiar en un grupo reducido, Mastery Circle ofrece diálogo más profundo, práctica en directo, reflexión y responsabilidad compartida. Está disponible mediante solicitud."
      : "If you would prefer to study in a small group, Mastery Circle offers deeper discussion, live practice, reflection and peer accountability. It is available by application.";
    const circleLabel = spanish ? "Conoce Mastery Circle y presenta tu solicitud" : "Explore Mastery Circle and apply";
    body += "\n\n" + congratulations + "\n\n" + whatsapp + "\n" + whatsappLabel + ":\n" + WHATSAPP_BOOKING_URL + "\n\n" + next + "\n" + foundationLabel + ":\n" + foundationUrl + "\n" + journeyLabel + ":\n" + journeyUrl + "\n\n" + noPressure + "\n" + caveat + "\n\n" + circle + "\n" + circleLabel + ":\n" + masteryUrl;
    html += "<p>" + congratulations + "</p><p>" + whatsapp + "</p><p><a href=\"" + WHATSAPP_BOOKING_URL + "\">" + whatsappLabel + "</a></p><p>" + next + "</p><p><a href=\"" + foundationUrl + "\">" + foundationLabel + "</a><br><a href=\"" + journeyUrl + "\">" + journeyLabel + "</a></p><p>" + noPressure + " " + caveat + "</p><p>" + circle + "</p><p><a href=\"" + masteryUrl + "\">" + circleLabel + "</a></p>";
  }
  body += "\n\n" + signoff + ",\nTariq Saddique\nUnleash Your Power";
  html += "<p>" + signoff + ",<br>Tariq Saddique<br>Unleash Your Power</p>";
  return { body: body, html: html, subject: dayLabel + ": " + title };
}
function sendDueSequenceEmails(now) {
  const properties = PropertiesService.getScriptProperties();
  const liveMode = properties.getProperty("LEAD_SEQUENCE_MODE") === "live";
  const testRecipient = text(properties.getProperty("LEAD_SEQUENCE_TEST_EMAIL"));
  if (!liveMode && !testRecipient) return;
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(5000)) return;
  try {
    const sheet = SpreadsheetApp.openById(properties.getProperty("LEAD_SHEET_ID")).getSheetByName(properties.getProperty("LEAD_SHEET_NAME"));
    if (!sheet) return;
    ensureColumns(sheet);
    const values = sheet.getDataRange().getValues();
    const current = now || new Date();
    values.slice(1).forEach(function(row, offset) {
      if (row[LEAD_COLUMN_INDEX.welcomeStatus] !== "sent" && row[LEAD_COLUMN_INDEX.welcomeStatus] !== "Sent") return;
      if (row[LEAD_COLUMN_INDEX.emailMarketing] !== true && row[LEAD_COLUMN_INDEX.emailMarketing] !== "true") return;
      const sentDay = Number(row[LEAD_COLUMN_INDEX.sequenceDay] || 1);
      const next = SEQUENCE_LESSONS.find(function(lesson) { return lesson.day === sentDay + 1; });
      if (!next || dayNumber(current) - dayNumber(row[0]) < next.day - 1) return;
      const rowNumber = offset + 2;
      try {
        const email = sequenceEmail(row[2], next, row[11]);
        MailApp.sendEmail(liveMode ? row[LEAD_COLUMN_INDEX.email] : testRecipient, email.subject, email.body, { htmlBody: email.html });
        sheet.getRange(rowNumber, LEAD_COLUMN_INDEX.sequenceDay + 1, 1, 4).setValues([[next.day, new Date().toISOString(), "sent", ""]]);
      } catch (_) {
        sheet.getRange(rowNumber, LEAD_COLUMN_INDEX.sequenceDay + 1, 1, 4).setValues([[sentDay, "", "failed", "Email delivery failed"]]);
      }
    });
  } finally { lock.releaseLock(); }
}

const AFFILIATE_COLUMNS = ["Received at", "Submission ID", "First name", "Surname", "Email", "Partner type", "WhatsApp", "Website / social / community", "Organisation", "Promotion plan", "Terms acknowledged", "Status"];
function validAffiliateApplication(request) {
  const value = function(key) { return text(request[key]); };
  return request.type === "affiliate_application" && /^[0-9a-f-]{36}$/i.test(value("submissionId"))
    && value("firstName").length > 0 && value("firstName").length <= 80
    && value("surname").length > 0 && value("surname").length <= 80
    && LEAD_EMAIL.test(value("email")) && value("email").length <= 254
    && value("partnerType").length > 0 && value("partnerType").length <= 120
    && value("whatsapp").length <= 32 && value("platform").length <= 500
    && value("organisation").length <= 160 && value("plan").length > 0
    && value("plan").length <= 2000 && request.terms === true && value("website") === "";
}
function handleAffiliateApplication(request, properties) {
  if (!validAffiliateApplication(request)) return json({ ok: false, code: "invalid" });
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(5000)) return json({ ok: false, code: "unavailable" });
  try {
    const book = SpreadsheetApp.openById(properties.getProperty("LEAD_SHEET_ID"));
    let sheet = book.getSheetByName("Affiliate Applications");
    if (!sheet) sheet = book.insertSheet("Affiliate Applications");
    if (sheet.getLastRow() === 0) sheet.appendRow(AFFILIATE_COLUMNS);
    const rows = sheet.getDataRange().getValues();
    let rowNumber = 0;
    let status = "";
    const priorIndex = rows.slice(1).findIndex(function(row) { return row[1] === request.submissionId; });
    if (priorIndex >= 0) {
      rowNumber = priorIndex + 2;
      status = String(rows[priorIndex + 1][11] || "");
    } else {
      const fields = [new Date(), request.submissionId, request.firstName, request.surname, request.email.toLowerCase(), request.partnerType, request.whatsapp, request.platform, request.organisation, request.plan, "Yes", "New"].map(sanitizeSpreadsheetValue);
      sheet.appendRow(fields);
      rowNumber = sheet.getLastRow();
    }
    const subject = "New UYP affiliate application — " + request.firstName + " " + request.surname;
    const adminBody = [
      "A new affiliate / collaboration application has been received and saved.", "",
      "Name: " + request.firstName + " " + request.surname,
      "Email: " + request.email, "Partner type: " + request.partnerType,
      "WhatsApp: " + request.whatsapp, "Website / social / community: " + request.platform,
      "Organisation: " + request.organisation, "", "How they would like to collaborate:",
      request.plan, "", "Terms acknowledged: Yes", "Submission ID: " + request.submissionId
    ].join("\n");
    const applicantBody = [
      "Hi " + request.firstName + ",", "",
      "Thank you for applying to partner with Unleash Your Power.",
      "Your application has been received successfully. Tariq will review the details and contact you about the next steps.",
      "", "Please note that partner status, personal referral links and commission eligibility are confirmed only after approval.",
      "", "Thank you,", "Tariq Saddique", "Unleash Your Power",
      "https://unleashyourpowerwithtariq.com/"
    ].join("\n");
    let adminSent = status.indexOf("Admin sent") !== -1;
    let applicantSent = status.indexOf("Applicant confirmation sent") !== -1;
    try {
      if (!adminSent) {
        MailApp.sendEmail(properties.getProperty("LEAD_NOTIFICATION_EMAIL") || "tariq@unleashyourpowerwithtariq.com", subject, adminBody);
        adminSent = true;
      }
    } catch (error) {}
    try {
      if (!applicantSent) {
        MailApp.sendEmail(request.email, "We received your UYP partner application", applicantBody);
        applicantSent = true;
      }
    } catch (error) {}
    status = (adminSent ? "Admin sent" : "Admin email pending") + "; " + (applicantSent ? "Applicant confirmation sent" : "Applicant confirmation pending");
    sheet.getRange(rowNumber, 12).setValue(status);
    return json({ ok: true, stored: true, notification: adminSent && applicantSent ? "sent" : "pending", duplicate: priorIndex >= 0 });
  } catch (error) { return json({ ok: false, code: "unavailable" }); }
  finally { lock.releaseLock(); }
}


const PAYPAL_EVENT_COLUMNS = ["Received at", "Event ID", "Event type", "Capture ID", "Order ID", "Payer email", "Currency", "Gross amount", "Affiliate code", "Commission rate", "Commission amount", "Commission status", "Related event ID"];
const AFFILIATE_PARTNER_COLUMNS = ["Partner code", "Partner email", "Partner name", "Status", "Approved at", "Notes"];
function handlePayPalWebhook(request, properties) {
  const event = request.event;
  if (!event || typeof event.id !== "string" || typeof event.event_type !== "string" || !event.resource) return json({ ok: false, code: "invalid" });
  const accepted = ["PAYMENT.CAPTURE.COMPLETED", "PAYMENT.CAPTURE.REFUNDED", "PAYMENT.CAPTURE.REVERSED"];
  if (accepted.indexOf(event.event_type) === -1) return json({ ok: true, stored: true, ignored: true });
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(5000)) return json({ ok: false, code: "unavailable" });
  try {
    const book = SpreadsheetApp.openById(properties.getProperty("LEAD_SHEET_ID"));
    let ledger = book.getSheetByName("Affiliate Commissions");
    if (!ledger) ledger = book.insertSheet("Affiliate Commissions");
    if (ledger.getLastRow() === 0) ledger.appendRow(PAYPAL_EVENT_COLUMNS);
    const rows = ledger.getDataRange().getValues();
    const duplicate = rows.slice(1).some(function(row) { return String(row[1]) === event.id; });
    if (duplicate) return json({ ok: true, stored: true, duplicate: true });
    const resource = event.resource;
    const captureId = String(resource.id || "");
    const related = resource.supplementary_data && resource.supplementary_data.related_ids || {};
    const orderId = String(related.order_id || "");
    const payerEmail = String((resource.payer && resource.payer.email_address) || (resource.payment_source && resource.payment_source.paypal && resource.payment_source.paypal.email_address) || "").trim().toLowerCase();
    const amount = Number(resource.amount && resource.amount.value);
    const currency = String(resource.amount && resource.amount.currency_code || "").toUpperCase();
    let affiliateCode = "";
    let commissionAmount = "";
    let commissionStatus = "Unmatched — manual review";
    if (event.event_type === "PAYMENT.CAPTURE.COMPLETED" && payerEmail && isFinite(amount) && amount > 0 && currency) {
      const leadSheet = book.getSheetByName(properties.getProperty("LEAD_SHEET_NAME"));
      if (leadSheet) {
        ensureColumns(leadSheet);
        const leadRows = leadSheet.getDataRange().getValues();
        const matchingLead = leadRows.slice(1).reverse().find(function(row) { return String(row[4] || "").trim().toLowerCase() === payerEmail && String(row[24] || "").trim(); });
        if (matchingLead) {
          const candidate = String(matchingLead[24]).trim();
          const partnerSheet = book.getSheetByName("Affiliate Partners");
          if (partnerSheet) {
            if (partnerSheet.getLastRow() === 0) partnerSheet.appendRow(AFFILIATE_PARTNER_COLUMNS);
            const partners = partnerSheet.getDataRange().getValues().slice(1);
            const approved = partners.find(function(row) { return String(row[0] || "").trim().toLowerCase() === candidate.toLowerCase() && String(row[3] || "").trim().toLowerCase() === "approved"; });
            if (approved) {
              affiliateCode = candidate;
              commissionAmount = Math.round(amount * 0.25 * 100) / 100;
              commissionStatus = "Pending review";
            } else commissionStatus = "Unapproved or unknown code — no commission";
          } else commissionStatus = "Partner register missing — manual review";
        }
      }
    }
    if (event.event_type !== "PAYMENT.CAPTURE.COMPLETED") {
      const targetId = String(related.capture_id || related.refund_id || resource.id || "");
      const originalIndex = rows.slice(1).findIndex(function(row) { return String(row[3]) === targetId || String(row[3]) === String(related.capture_id || ""); });
      if (originalIndex >= 0) {
        const targetRow = originalIndex + 2;
        ledger.getRange(targetRow, 12).setValue(event.event_type === "PAYMENT.CAPTURE.REFUNDED" ? "Refunded — commission reversed" : "Reversed — commission held");
        ledger.getRange(targetRow, 13).setValue(event.id);
      }
      commissionStatus = event.event_type === "PAYMENT.CAPTURE.REFUNDED" ? "Refund event recorded" : "Reversal event recorded";
    }
    const row = [new Date(), event.id, event.event_type, captureId, orderId, payerEmail, currency, isFinite(amount) ? amount : "", affiliateCode, affiliateCode ? 0.25 : "", commissionAmount, commissionStatus, ""].map(sanitizeSpreadsheetValue);
    ledger.appendRow(row);
    return json({ ok: true, stored: true, duplicate: false });
  } catch (_) { return json({ ok: false, code: "unavailable" }); }
  finally { lock.releaseLock(); }
}

function doPost(e) {
  const properties = PropertiesService.getScriptProperties(); let request;
  try { request = JSON.parse(e.postData.contents); } catch (_) { return json({ ok: false, code: "invalid" }); }
  const secret = properties.getProperty("LEAD_CAPTURE_SHARED_SECRET");
  if (!secret || request.gatewaySecret !== secret) return json({ ok: false, code: "unauthorized" });
  if (request.type === "affiliate_application") return handleAffiliateApplication(request, properties);
  if (request.type === "paypal_webhook") return handlePayPalWebhook(request, properties);
  const lead = validLead(request, Date.now()); if (!lead) return json({ ok: false, code: "invalid" });
  const lock = LockService.getScriptLock(); if (!lock.tryLock(5000)) return json({ ok: false, code: "unavailable" });
  try {
    const sheet = SpreadsheetApp.openById(properties.getProperty("LEAD_SHEET_ID")).getSheetByName(properties.getProperty("LEAD_SHEET_NAME"));
    if (!sheet) return json({ ok: false, code: "unavailable" });
    ensureColumns(sheet);
    const values = sheet.getDataRange().getValues(); const prior = values.slice(1).find(function(row) { return row[LEAD_COLUMN_INDEX.submissionId] === lead.submissionId; });
    if (prior) return json({ ok: true, stored: true, notification: priorNotification(prior) });
    const minutes = Number(properties.getProperty("LEAD_DUPLICATE_WINDOW_MINUTES")); const key = dedupeKey(lead); const since = Date.now() - (minutes * 60 * 1000);
    const duplicate = isFinite(minutes) && minutes > 0 && values.slice(1).find(function(row) { return row[LEAD_COLUMN_INDEX.dedupe] === key && new Date(row[0]).getTime() >= since; });
    if (duplicate) return json({ ok: true, stored: true, notification: priorNotification(duplicate) });
    const row = [new Date(), lead.submissionId, lead.firstName, lead.surname, lead.email, lead.whatsapp, lead.goal, lead.difficulty, lead.consent, lead.emailMarketing, lead.sourcePage, lead.language, "New", "", "Pending", "", key, "Pending", "", "", 0, "", "pending", "", lead.affiliate_code].map(sanitizeSpreadsheetValue);
    sheet.appendRow(row); const rowNumber = sheet.getLastRow(); let status = "Pending"; let quota = "";
    try { quota = MailApp.getRemainingDailyQuota(); if (quota >= 1) { MailApp.sendEmail(properties.getProperty("LEAD_NOTIFICATION_EMAIL"), "New Unleash Your Power registration", "A new registration was stored."); status = "Sent"; } } catch (_) { status = "Failed"; }
    sheet.getRange(rowNumber, 15, 1, 2).setValues([[status, quota]]);
    let welcomeStatus = "failed"; let welcomeSentAt = ""; let welcomeError = "";
    try {
      const email = welcomeEmail(lead);
      MailApp.sendEmail(lead.email, email.subject, email.body, { htmlBody: email.html });
      welcomeStatus = "sent"; welcomeSentAt = new Date().toISOString();
    } catch (_) { welcomeError = "Email delivery failed"; }
    sheet.getRange(rowNumber, 18, 1, 3).setValues([[welcomeStatus, welcomeSentAt, welcomeError]]);
    if (welcomeStatus === "sent") sheet.getRange(rowNumber, LEAD_COLUMN_INDEX.sequenceDay + 1, 1, 4).setValues([[1, welcomeSentAt, "sent", ""]]);
    return json({ ok: true, stored: true, notification: status === "Sent" ? "sent" : "pending" });
  } catch (_) { return json({ ok: false, code: "unavailable" }); } finally { lock.releaseLock(); }
}

/**
 * Run once from the private Apps Script editor to schedule the opted-in
 * Day 2–7 follow-up sequence. Re-running this installer will not create
 * duplicate hourly triggers.
 */
function installLeadSequenceTrigger() {
  const handler = "sendDueSequenceEmails";
  const existing = ScriptApp.getProjectTriggers().some(function(trigger) {
    return trigger.getHandlerFunction() === handler;
  });
  if (existing) return "already-installed";
  ScriptApp.newTrigger(handler).timeBased().everyHours(1).create();
  return "installed";
}
