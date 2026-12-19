// Приём ответов анкеты со свадебного сайта в Google Таблицу «Данные анкеты свадьба».
// Пишет в первый лист: A — Гестлист, B — Присутствие, C — Алкоголь, D — Дата ответа.
// Как подключить — в README.md, раздел «Анкета и Google Таблица».

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName('Лист1') || ss.getSheets()[0];
    if (!sheet.getRange('D1').getValue()) sheet.getRange('D1').setValue('Дата ответа');
    const p = (e && e.parameter) || {};
    sheet.appendRow([
      clean(p.name),
      clean(p.attend),
      clean(p.drinks),
      new Date(),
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
