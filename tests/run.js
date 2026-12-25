/* ทดสอบโค้ดฝั่งเซิร์ฟเวอร์กับชีตจำลอง: node tests/run.js [โฟลเดอร์โค้ด] */
const fs = require('fs'), path = require('path'), vm = require('vm');
const dir = process.argv[2] || path.join(__dirname, '..');
const FILES = ['Code.gs', 'Allocation', 'Finance', 'Student', 'Refund', 'Report', 'Balance25', 'Ktb', 'Documents', 'Activity', 'Settings', 'FiscalYear', 'Account', 'Reconcile', 'Ledger', 'Office', 'Print', 'Electric', 'Incoming', 'PrWeb'];
/* เลียนแบบการตีความค่าของ Google Sheets เมื่อเขียนด้วย setValues/appendRow */
function parse(v) {
  if (typeof v !== 'string') return v == null ? '' : v;
  if (v[0] === "'") return v.slice(1);
  if (/^=/.test(v)) return '#FORMULA';
  if (/^-?\d+(\.\d+)?$/.test(v)) return Number(v);
  let m = v.match(/^(\d{1,2})\/(\d{4})$/); if (m && +m[1] <= 12) return new Date(Date.UTC(+m[2], +m[1] - 1, 1) - 7 * 36e5);
  m = v.match(/^(\d{4})-(\d\d)-(\d\d)$/); if (m) return new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]) - 7 * 36e5);
  return v;
}
class Sheet {
  constructor(n) { this.n = n; this.d = []; this.max = 1000; }
  getName() { return this.n; } getMaxRows() { return this.max; }
  getLastRow() { let i = this.d.length; while (i && !(this.d[i - 1] || []).some(v => v !== '' && v != null)) i--; return i; }
  getLastColumn() { return Math.max(0, ...this.d.map(r => r.length)); }
  appendRow(r) { this.d[this.getLastRow()] = r.map(parse); }
  insertRowAfter() { this.max++; } insertRowsAfter(r, n) { this.max += n; }
  deleteRows(s, n) { if (n >= this.max - 1) throw new Error('ลบแถวที่ไม่ตรึงทั้งหมดไม่ได้'); this.d.splice(s - 1, n); this.max -= n; }
  setFrozenRows() {}
  getMaxColumns() { return this.maxC || Math.max(26, this.getLastColumn()); } insertColumnsAfter(c, n) { this.maxC = this.getMaxColumns() + n; }
  getDataRange() { return this.getRange(1, 1, this.getLastRow(), this.getLastColumn()); }
  getRange(r, c, h = 1, w = 1) {
    const S = this, R = {
      getValues: () => Array.from({ length: h }, (_, i) => Array.from({ length: w }, (_, j) => { const v = (S.d[r - 1 + i] || [])[c - 1 + j]; return v === undefined ? '' : v; })),
      setValues: a => { if (S.failSet) throw new Error('หลุดกลางคัน'); if (r - 1 + h > S.max) throw new Error('เกินขอบชีต'); a.forEach((x, i) => { const q = S.d[r - 1 + i] = S.d[r - 1 + i] || []; x.forEach((v, j) => q[c - 1 + j] = parse(v)); }); return R; },
      setValue: v => { R.setValues([[v]]); return R; }, setFormula: f => { (S.f = S.f || {})[r + ',' + c] = f; R.setValues([['']]); return R; },
      getDisplayValues: () => R.getValues().map(x => x.map(v => v instanceof Date ? (z => z.getUTCDate() + '/' + (z.getUTCMonth() + 1) + '/' + z.getUTCFullYear())(new Date(+v + 7 * 36e5)) : String(v))),
      clearContent: () => { for (let i = 0; i < h; i++) S.d[r - 1 + i] = []; return R; }
    };
    ['setFontWeight', 'setBackground', 'setFontColor', 'setNumberFormat', 'setFontSize', 'setWrap'].forEach(k => R[k] = () => R);
    return R;
  }
}
function world() {
  const sheets = {}, props = {}, cache = {}, lock = { held: false, log: [] };
  const ss = { getSheetByName: n => sheets[n] || null, insertSheet: n => sheets[n] = new Sheet(n) };
  const fmt = (d, tz, f) => { const x = new Date(+d + (tz === 'UTC' ? 0 : 7 * 36e5)).toISOString(); return f.includes('HH') ? x.slice(0, 19) + (f.includes('Z') ? 'Z' : '') : f === 'yyyy' ? x.slice(0, 4) : f === 'MM-dd' ? x.slice(5, 10) : f === 'M' ? String(+x.slice(5, 7)) : x.slice(0, 10); };
  const W = { files: {}, folders: {}, ext: {}, Sheet, sheets, cache, lock, me: 'admin@x.com', owner: 'admin@x.com' };
  const g = { console, Date, JSON, Math,
    SpreadsheetApp: { getActiveSpreadsheet: () => ss, openById: id => W.ext[id], flush() {} },
    PropertiesService: { getScriptProperties: () => ({ deleteProperty: k => delete props[k], getProperty: k => props[k] || null, setProperty: (k, v) => props[k] = v }) },
    CacheService: { getScriptCache: () => ({ get: k => cache[k] || null, getAll: ks => { const o = {}; ks.forEach(k => { if (cache[k]) o[k] = cache[k]; }); return o; }, putAll: o => Object.assign(cache, o), removeAll: ks => ks.forEach(k => delete cache[k]) }) },
    LockService: { getScriptLock: () => ({ waitLock() { lock.held = true; }, releaseLock() { lock.held = false; lock.log.push('release'); } }) },
    Session: { getActiveUser: () => ({ getEmail: () => W.me }), getEffectiveUser: () => ({ getEmail: () => W.owner }), getScriptTimeZone: () => 'Asia/Bangkok' },
    Utilities: { DigestAlgorithm: {}, Charset: {}, computeDigest: (a, t) => require('crypto').createHash('md5').update(t).digest(), base64Encode: b => Buffer.from(b).toString('base64'),
      unzip: b => require('child_process').execFileSync('unzip', ['-Z1', b.file]).toString().trim().split('\n').map(n => ({ getName: () => n, getDataAsString: () => require('child_process').execFileSync('unzip', ['-p', b.file, n], { maxBuffer: 1e8 }).toString() })),
      formatDate: fmt, getUuid: () => require('crypto').randomUUID() },
    Logger: { log() {} }, HtmlService: {}, DriveApp: { getFileById: id => W.files[id], getFolderById: id => W.folders[id] || (() => { throw new Error('x'); })() }, ScriptApp: { getProjectTriggers: () => [] }, UrlFetchApp: {}
  };
  const src = FILES.map(f => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n');
  /* แต่ละ run = google.script.run 1 ครั้ง (ตัวแปรระดับไฟล์เริ่มใหม่) */
  W.run = code => { const r = vm.runInContext('(function(){' + src + '\nreturn (' + code + ');})()', vm.createContext(Object.assign({}, g))); return r; };
  return W;
}
let pass = 0, fail = 0;
function t(name, fn) { try { fn(); pass++; console.log('ผ่าน   ' + name); } catch (e) { fail++; console.log('ไม่ผ่าน ' + name + ' — ' + e.message); } }
const eq = (a, b, m) => { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error((m || '') + ' ได้ ' + JSON.stringify(a) + ' ควรเป็น ' + JSON.stringify(b)); };
const throws = (fn, m) => { let ok = false; try { fn(); } catch (e) { ok = true; } if (!ok) throw new Error(m || 'ควรถูกปฏิเสธ'); };
function base() {
  const W = world(); W.run('ensureSchema_()');
  W.run(`appendObjects_('Students', [
    {studentId:'01001',firstName:'ก',lastName:'ก',grade:'ม.1',room:'1',status:'active',acadYear:2568,no:1,bankAccount:'0123456789'},
    {studentId:'01002',firstName:'ข',lastName:'ข',grade:'ม.1',room:'1',status:'active',acadYear:2569,no:1,bankAccount:'0987654321'},
    {studentId:'01003',firstName:'ค',lastName:'ค',grade:'ม.4',room:'2',status:'active',acadYear:2569,no:1,bankAccount:'0111111111'}])`);
  return W;
}
const col = (W, s, c) => { const d = W.sheets[s].d; return d.slice(1).map(r => r[d[0].indexOf(c)]); };

t('ลบแถวแล้ว 0 นำหน้าเลขบัญชี/รหัสของแถวอื่นไม่หาย', () => { const W = base();
  W.run("deleteWhere_('Students', o => String(o.studentId) === '01002')");
  eq(col(W, 'Students', 'bankAccount'), ['0123456789', '0111111111']); eq(col(W, 'Students', 'studentId'), ['01001', '01003']); });
t('ลบแถวแล้วภาคเรียน 1/2569 ยังเป็นข้อความ', () => { const W = base();
  W.run("savePayment('1/2569','EQUIP',['01002','01003'],'2026-06-01','')");
  W.run("cancelPayment(readObjects_('StudentPayments')[0].id)");
  eq(col(W, 'StudentPayments', 'term'), ['1/2569']); });
t('แก้แถวเดียว คอลัมน์อื่นไม่ถูกแปลงค่า', () => { const W = base();
  W.run("saveReceipt({fy:2569,date:'2026-06-01',term:'1/2569',fund:'EQUIP',amount:5,refNo:'0012'})");
  W.run("updateObject_('Receipts_Finance', readObjects_('Receipts_Finance')[0].id, {amount:6})");
  eq(col(W, 'Receipts_Finance', 'refNo'), ['0012']); eq(col(W, 'Receipts_Finance', 'term'), ['1/2569']); });
t('ลบแล้วหลุดกลางคัน ข้อมูลทั้งชีตไม่หาย', () => { const W = base(); W.sheets.Students.failSet = true;
  try { W.run("deleteWhere_('Students', o => String(o.studentId) === '01002')"); } catch (e) {}
  W.sheets.Students.failSet = false; eq(col(W, 'Students', 'studentId').filter(Boolean).length >= 2, true); });
t('ลบทุกแถวได้ แม้ชีตเหลือแถวพอดี', () => { const W = base(); W.sheets.Students.max = 4;
  eq(W.run("deleteWhere_('Students', o => true)"), 3); });
t('แคชเก่าไม่ทำให้บันทึกรับเงินซ้ำ', () => { const W = base(); W.run("readObjects_('StudentPayments')"); const old = Object.assign({}, W.cache);
  W.run("savePayment('1/2569','EQUIP',['01002'],'2026-06-01','')"); Object.keys(old).filter(k => /StudentPayments/.test(k)).forEach(k => W.cache[k] = old[k]);
  W.run("savePayment('1/2569','EQUIP',['01002'],'2026-06-01','')"); eq(col(W, 'StudentPayments', 'studentId').length, 1); });
t('ล็อกซ้อนกัน ชั้นในไม่ปล่อยล็อกชั้นนอก', () => { const W = base();
  W.run('withLock_(() => { withLock_(() => 1); return 1; })'); eq(W.lock.log.length, 1); });
t('ข้อความขึ้นต้นด้วย = ไม่กลายเป็นสูตร', () => { const W = base();
  W.run("saveReceipt({fy:2569,date:'2026-06-01',term:'1/2569',fund:'EQUIP',amount:5,note:'=1+1'})"); eq(col(W, 'Receipts_Finance', 'note'), ['=1+1']); });
t('คนนอกเรียก setup / calcRoundPercent ไม่ได้', () => { const W = base(); W.me = ''; 
  throws(() => W.run('setup()')); throws(() => W.run("calcRoundPercent(2569,'ALL')")); });
t('ผู้ดูแลระบบยังรัน setup ได้ และเปิดแดชบอร์ดได้', () => { const W = base(); eq(W.run('setup()'), 'ok'); W.run("getDashboardFull(2569,'ALL')"); });
t('ยอดรายจ่ายรวมตรงกับรายชื่อหลังบันทึกและยกเลิก', () => { const W = base();
  W.run("savePayment('1/2569',['EQUIP','UNIFORM'],['01002','01003'],'2026-06-01','')"); eq(col(W, 'Expenses_Finance', 'amount'), [520, 1050]);
  W.run("cancelPayment(readObjects_('StudentPayments')[0].id)"); eq(col(W, 'Expenses_Finance', 'amount'), [260, 550]); });
module.exports = { t, eq, throws, base, col };
if (fs.existsSync(path.join(__dirname, 'extra.js'))) require('./extra.js');
console.log('\nผ่าน ' + pass + ' ไม่ผ่าน ' + fail); process.exitCode = fail ? 1 : 0;
