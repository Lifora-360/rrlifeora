/**
 * RR Lifeora – booking form → Google Sheet.
 * Paste into the sheet's Extensions › Apps Script, then Deploy › New deployment › Web app
 * (Execute as: Me, Who has access: Anyone). Put the /exec URL in tools/data.mjs → formEndpoint.
 */
const FIELDS = ["name", "phone", "branch", "service", "doctor", "date", "email", "notes", "page"];
const MAX = 1000;

function doPost(e) {
  const p = (e && e.parameter) || {};
  if (p.website) return out_("ignored");                       // bot trap
  const clean = (v) => String(v || "").replace(/^[=+\-@]/, "'$&").slice(0, MAX); // no formulas
  if (!clean(p.name).trim() || String(p.phone || "").replace(/\D/g, "").length < 10) return out_("invalid");
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    sheet.appendRow([new Date()].concat(FIELDS.map((k) => clean(p[k]))).concat(["New"]));
  } finally {
    lock.releaseLock();
  }
  return out_("ok");
}

function doGet() { return out_("RR Lifeora booking endpoint is running."); }

function out_(msg) {
  return ContentService.createTextOutput(JSON.stringify({ result: msg })).setMimeType(ContentService.MimeType.JSON);
}
