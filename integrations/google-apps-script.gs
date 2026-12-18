/**
 * KOHANI — приймання заявок із сайту в Google Таблицю + сповіщення на e-mail / у Telegram.
 *
 * Як підключити (≈5 хвилин):
 * 1. Створіть Google Таблицю → Розширення → Apps Script, вставте цей код.
 * 2. За бажанням заповніть NOTIFY_EMAIL, TELEGRAM_BOT_TOKEN і TELEGRAM_CHAT_ID нижче.
 * 3. Розгорнути → Нове розгортання → Тип «Вебзастосунок»;
 *    «Виконувати як» — Я, «Хто має доступ» — Усі. Скопіюйте URL вебзастосунку.
 * 4. У файлі src/assets/js/config.js вкажіть:
 *      formEndpoint: 'https://script.google.com/macros/s/…/exec',
 *      formNoCors: true,          // Apps Script не віддає CORS-заголовки
 *    і перезберіть сайт (node build/index.mjs) або відредагуйте docs/assets/js/config.js.
 */
const NOTIFY_EMAIL = '';        // напр. 'kohanibtq@gmail.com'
const TELEGRAM_BOT_TOKEN = '';  // токен бота від @BotFather
const TELEGRAM_CHAT_ID = '';    // id чату/групи менеджерів

const HEADERS = ['Дата', 'Тип', 'Імʼя', 'Телефон', 'E-mail', 'Звʼязок', 'Деталі', 'Товари', 'Сума, грн', 'Сторінка', 'UTM'];

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const data = JSON.parse(e.postData.contents || '{}');
    const f = data.fields || {};
    const sheet = getSheet_();
    const items = (data.items || []).map(function (x) {
      return [x.name, x.color, x.size && ('р. ' + x.size), x.lining, (x.qty || 1) + ' шт', x.sku && ('арт. ' + x.sku)].filter(String).join(', ');
    }).join('\n');
    const skip = { name: 1, phone: 1, email: 1, channel: 1 };
    const details = Object.keys(f).filter(function (k) { return !skip[k] && f[k]; }).map(function (k) { return k + ': ' + f[k]; }).join('\n');
    sheet.appendRow([new Date(), data.title || data.type, f.name || '', "'" + (f.phone || ''), f.email || '', f.channel || '', details, items, data.total || '', data.page || '', JSON.stringify(data.utm || {})]);

    const text = data.text || (data.title + '\n' + (f.name || '') + ' ' + (f.phone || ''));
    if (NOTIFY_EMAIL) MailApp.sendEmail(NOTIFY_EMAIL, 'KOHANI: ' + (data.title || 'нова заявка'), text);
    if (TELEGRAM_BOT_TOKEN && TELEGRAM_CHAT_ID) {
      UrlFetchApp.fetch('https://api.telegram.org/bot' + TELEGRAM_BOT_TOKEN + '/sendMessage', {
        method: 'post', contentType: 'application/json', muteHttpExceptions: true,
        payload: JSON.stringify({ chat_id: TELEGRAM_CHAT_ID, text: text, disable_web_page_preview: true }),
      });
    }
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

function doGet() { return json_({ ok: true, service: 'kohani-leads' }); }

function getSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sh = ss.getSheetByName('Заявки') || ss.insertSheet('Заявки');
  if (sh.getLastRow() === 0) { sh.appendRow(HEADERS); sh.setFrozenRows(1); sh.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold'); }
  return sh;
}

function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
