/**
 * Les Arcs trip votes — Google Apps Script web app.
 * Stores one vote per person (keyed by lowercase name) in a "Votes" sheet.
 */

var SHEET_NAME = "Votes";
var HEADERS = ["key", "name", "flight", "transfer", "stay", "customUrl", "customName", "ts"];

function getSheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) {
    sh = ss.insertSheet(SHEET_NAME);
  }
  if (sh.getLastRow() === 0) {
    sh.appendRow(HEADERS);
  }
  return sh;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function clean_(v, max) {
  var s = v == null ? "" : String(v);
  // Keep formula-looking text as plain text.
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s.slice(0, max || 500);
}

function readVotes_() {
  var sh = getSheet_();
  var last = sh.getLastRow();
  if (last < 2) return [];
  var rows = sh.getRange(2, 1, last - 1, HEADERS.length).getValues();
  var out = [];
  for (var i = 0; i < rows.length; i++) {
    var r = rows[i];
    if (!r[1]) continue;
    out.push({
      name: String(r[1]),
      flight: String(r[2]),
      transfer: String(r[3]),
      stay: String(r[4]),
      customUrl: String(r[5] || "").replace(/^'/, ""),
      customName: String(r[6] || "").replace(/^'/, ""),
      ts: r[7] instanceof Date ? r[7].toISOString() : String(r[7] || "")
    });
  }
  return out;
}

function count_(votes, field) {
  var c = {};
  votes.forEach(function (v) {
    var k = v[field];
    if (!k) return;
    c[k] = (c[k] || 0) + 1;
  });
  return c;
}

function doGet() {
  var votes = readVotes_();
  return json_({
    votes: votes,
    counts: { flight: count_(votes, "flight"), transfer: count_(votes, "transfer"), stay: count_(votes, "stay") }
  });
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var data = JSON.parse(e && e.postData && e.postData.contents ? e.postData.contents : "{}");
    var name = String(data.name || "").trim().slice(0, 80);
    if (!name) return json_({ ok: false, error: "name required" });
    var key = name.toLowerCase();
    var row = [
      key,
      name,
      clean_(data.flight, 20),
      clean_(data.transfer, 20),
      clean_(data.stay, 20),
      clean_(data.customUrl, 500),
      clean_(data.customName, 200),
      clean_(data.ts, 40) || new Date().toISOString()
    ];
    var sh = getSheet_();
    var last = sh.getLastRow();
    var target = -1;
    if (last >= 2) {
      var keys = sh.getRange(2, 1, last - 1, 1).getValues();
      for (var i = 0; i < keys.length; i++) {
        if (String(keys[i][0]).toLowerCase() === key) { target = i + 2; break; }
      }
    }
    if (target > 0) {
      sh.getRange(target, 1, 1, HEADERS.length).setValues([row]);
    } else {
      sh.appendRow(row);
    }
    var votes = readVotes_();
    return json_({
      ok: true,
      votes: votes,
      counts: { flight: count_(votes, "flight"), transfer: count_(votes, "transfer"), stay: count_(votes, "stay") }
    });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}
