// Приём ответов анкеты со свадебного сайта в Google Таблицу.
// Как подключить — в README.md, раздел «Анкета и Google Таблица».

const SHEET_NAME = 'Ответы';
const HEADERS = ['Когда', 'Имя и фамилия', 'Придёт', 'Напитки'];

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(HEADERS);
      sheet.setFrozenRows(1);
    }
    const p = (e && e.parameter) || {};
    sheet.appendRow([
      new Date(),
      clean(p.name),
      clean(p.attend),
      clean(p.drinks),
    ]);
    return ContentService
      .createTextOutput(JSON.stringify({ ok: true }))
      .setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}

// Обрезает слишком длинный текст и не даёт гостю вписать формулу в таблицу.
function clean(v) {
  const s = String(v || '').slice(0, 300).trim();
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}
