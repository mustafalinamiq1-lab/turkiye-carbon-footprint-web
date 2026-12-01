/**
 * KarbonTR — Universal HTTPS Transactional Mail Relay (Google Apps Script)
 *
 * Deployed as a Web App ("Execute as: Me", "Who has access: Anyone") so Render Free Tier
 * (which blocks outbound SMTP 25/465/587) can deliver DKIM/SPF-aligned verification and
 * password-reset emails to ANY recipient email address over HTTPS port 443.
 *
 * Security:
 *   Store a random 32+ char token in Project Settings -> Script Properties as `RELAY_SECRET`
 *   (or set it once via `setupSecret()`), and configure the exact same value in Render as
 *   `MAIL_WEBHOOK_SECRET` alongside `MAIL_WEBHOOK_URL`.
 */
function doPost(e) {
  try {
    var payload = JSON.parse((e && e.postData && e.postData.contents) || "{}");
    var expected = PropertiesService.getScriptProperties().getProperty("RELAY_SECRET") || "";
    if (!expected || payload.secret !== expected) {
      return _jsonResponse({ ok: false, error: "Unauthorized relay secret." });
    }
    var to = String(payload.to || "").trim();
    var subject = String(payload.subject || "KarbonTR Bildirim").trim();
    var textBody = String(payload.text || "");
    var htmlBody = String(payload.html || "");
    var fromName = String(payload.from_name || "KarbonTR").trim();

    if (!to || to.indexOf("@") === -1) {
      return _jsonResponse({ ok: false, error: "Invalid recipient email." });
    }

    MailApp.sendEmail({
      to: to,
      subject: subject,
      body: textBody,
      htmlBody: htmlBody || undefined,
      name: fromName
    });

    return _jsonResponse({ ok: true, provider: "gmail_relay", to: to });
  } catch (err) {
    return _jsonResponse({ ok: false, error: String(err) });
  }
}

function doGet() {
  return _jsonResponse({ ok: true, service: "KarbonTR Mail Relay", status: "ready" });
}

function _jsonResponse(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}
