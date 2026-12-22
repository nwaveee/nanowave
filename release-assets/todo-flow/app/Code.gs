const DATA_TAB = 'HaruData';
const ID_PROP = 'HARU_SPREADSHEET_ID';

// Run once from the Apps Script editor opened from your spreadsheet.
function setup() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) throw new Error('스프레드시트에서 확장 프로그램 > Apps Script로 프로젝트를 열어 주세요.');
  PropertiesService.getScriptProperties().setProperty(ID_PROP, ss.getId());
  let sheet = ss.getSheetByName(DATA_TAB);
  if (!sheet) sheet = ss.insertSheet(DATA_TAB);
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, 4).setValues([['key', 'record_json', 'updated_at', 'operation_id']]);
    sheet.setFrozenRows(1);
    sheet.getRange('A:B').setNumberFormat('@');
  } else if (sheet.getRange('A1:B1').getValues()[0].join('|') !== 'key|record_json') {
    throw new Error('HaruData 시트 이름이 기존 데이터와 충돌합니다.');
  }
}

function doGet() {
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle('하루 정리 · 일정과 할 일')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

function getDataSheet_() {
  const id = PropertiesService.getScriptProperties().getProperty(ID_PROP);
  if (!id) throw new Error('Apps Script 편집기에서 setup 함수를 먼저 실행해 주세요.');
  const sheet = SpreadsheetApp.openById(id).getSheetByName(DATA_TAB);
  if (!sheet) throw new Error('HaruData 시트를 찾을 수 없습니다.');
  return sheet;
}

// Only the owner must be allowed to access this deployment.
function syncRecords(changes) {
  if (!Array.isArray(changes) || changes.length > 100) throw new Error('잘못된 동기화 요청입니다.');
  const keyPattern = /^haru-planner\.v1\.(category|task|order|schedule|preference)\.([\w/-]{1,180})$/;
  for (const change of changes) {
    if (!change || typeof change.key !== 'string' || typeof change.op !== 'string' || !/^[\w-]{1,100}$/.test(change.op)) throw new Error('잘못된 항목입니다.');
    const match = keyPattern.exec(change.key);
    if (!match || (change.value !== null && typeof change.value !== 'string')) throw new Error('잘못된 저장 형식입니다.');
    if (change.value !== null) {
      if (change.value.length > 45000) throw new Error('메모가 너무 깁니다.');
      const record = JSON.parse(change.value);
      if (!record || record.id !== match[2]) throw new Error('잘못된 항목 ID입니다.');
    }
  }
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const sheet = getDataSheet_();
    const n = sheet.getLastRow();
    const rows = n > 1 ? sheet.getRange(2, 1, n - 1, 4).getValues() : [];
    const index = new Map(rows.map((r, i) => [String(r[0]), i]));
    for (const change of changes) {
      let i = index.get(change.key);
      if (i !== undefined && rows[i][3] === change.op) continue;
      const row = [change.key, change.value === null ? '' : change.value, new Date().toISOString(), change.op];
      if (i === undefined) {
        i = rows.length;
        index.set(change.key, i);
        rows.push(row);
      } else rows[i] = row;
      sheet.getRange(i + 2, 1, 1, 4).setValues([row]);
    }
    if (changes.length) SpreadsheetApp.flush();
    return rows.filter(r => r[0] && r[1]).map(r => ({ key: String(r[0]), value: String(r[1]) }));
  } finally {
    lock.releaseLock();
  }
}
