/**
 * SAT tracker – Google Sheet backend.
 * Paste this into a new Apps Script project (script.new), set SHEET_ID below, then
 * Deploy > New deployment > Web app (Execute as: Me, Who has access: Anyone).
 */
// The Google Sheet that holds the data (the long ID in its address).
const SHEET_ID = '1eJnS3Jx0NHib72V4Z4rlCw6sIWHdzpM-oZstiGnY6ik';

const HEADERS = {
  Questions: ['Date','Source','Question ID','Section','Domain','Skill','Difficulty','Result','Cause','Notes','Redo status','Is redo','Redo misses','Logged at','Row ID'],
  Scores: ['Date','Test','R&W','Math','Total','Row ID'],
  Settings: ['Key','Value']
};

function setup() {           // optional: run once from the editor to create the tabs
  Object.keys(HEADERS).forEach(sheet_);
  const blank = SpreadsheetApp.openById(SHEET_ID).getSheetByName('Sheet1');
  if (blank && blank.getLastRow() === 0) SpreadsheetApp.openById(SHEET_ID).deleteSheet(blank);
  const s = sheet_('Scores');
  if (s.getLastRow() < 2) {
    s.appendRow(['2026-10-15','PSAT/NMSQT',590,520,1110,'psat2026']);
    s.appendRow(['2026-11-07','SAT',590,570,1160,'sat20261107']);
  }
}

function sheet_(name) {
  const ss = SpreadsheetApp.openById(SHEET_ID);
  let sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    sh.getRange(1, 1, 1, HEADERS[name].length).setValues([HEADERS[name]]).setFontWeight('bold');
    sh.setFrozenRows(1);
    if (name === 'Questions') sh.getRange('C:C').setNumberFormat('@');
  }
  return sh;
}

function header_(sh, name) {
  const lc = Math.max(sh.getLastColumn(), 1);
  let h = sh.getRange(1, 1, 1, lc).getDisplayValues()[0];
  if (name !== 'Settings' && h.indexOf('Row ID') < 0) {
    sh.getRange(1, h.length + 1).setValue('Row ID');
    h = h.concat('Row ID');
  }
  return h;
}

function read_(name) {
  const sh = sheet_(name);
  const h = header_(sh, name);
  const lr = sh.getLastRow();
  if (lr < 2) return [h];
  const v = sh.getRange(1, 1, lr, h.length).getDisplayValues();
  if (name !== 'Settings') {                       // give hand-typed rows an ID
    const ic = h.indexOf('Row ID');
    for (let r = 1; r < v.length; r++) {
      if (v[r].join('').trim() && !v[r][ic]) {
        v[r][ic] = Utilities.getUuid().slice(0, 12);
        sh.getRange(r + 1, ic + 1).setValue(v[r][ic]);
      }
    }
  }
  return v;
}

function clean_(x) {          // keep notes like "=..." from turning into formulas
  if (typeof x === 'string' && /^[=+\-@]/.test(x)) return "'" + x;
  return x == null ? '' : x;
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

function doGet() {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    return json_({ q: read_('Questions'), s: read_('Scores'), c: read_('Settings') });
  } catch (e) {
    return json_({ error: String(e) });
  } finally { lock.releaseLock(); }
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const body = JSON.parse(e.postData.contents);
    (function groupOps() {
      const by = {};
      (body.ops || []).forEach(op => { if (HEADERS[op.sheet] && op.sheet !== 'Settings') (by[op.sheet] = by[op.sheet] || []).push(op); });
      Object.keys(by).forEach(name => applyOps_(name, by[name]));
    })();
    if (body.settings) {
      const sh = sheet_('Settings');
      const lr = sh.getLastRow();
      const v = lr > 1 ? sh.getRange(2, 1, lr - 1, 2).getValues() : [];
      Object.keys(body.settings).forEach(k => {
        const i = v.findIndex(r => r[0] === k);
        if (i >= 0) sh.getRange(i + 2, 2).setValue(body.settings[k]);
        else { sh.appendRow([k, body.settings[k]]); v.push([k, body.settings[k]]); }
      });
    }
    return json_({ ok: true });
  } catch (err) {
    return json_({ error: String(err) });
  } finally { lock.releaseLock(); }
}

function applyOps_(name, ops) {
  const sh = sheet_(name);
  const h = header_(sh, name);
  const ic = h.indexOf('Row ID');
  const lr = sh.getLastRow();
  const ids = lr > 1 ? sh.getRange(2, ic + 1, lr - 1, 1).getDisplayValues().map(r => r[0]) : [];
  const at = {}; ids.forEach((id, i) => { if (id) at[id] = i + 2; });
  const toAppend = [], toDelete = [];
  ops.forEach(op => {
    const id = String(op.id);
    if (op.del) { if (at[id]) { toDelete.push(at[id]); delete at[id]; } return; }
    const row = h.map(col => col in op.row ? clean_(op.row[col]) : null);
    if (at[id]) {
      row.forEach((val, c) => { if (val !== null) sh.getRange(at[id], c + 1).setValue(val); });
    } else {
      toAppend.push(row.map(x => x === null ? '' : x));
    }
  });
  if (toAppend.length) sh.getRange(sh.getLastRow() + 1, 1, toAppend.length, h.length).setValues(toAppend);
  toDelete.sort((a, b) => b - a).forEach(r => sh.deleteRow(r));
}
