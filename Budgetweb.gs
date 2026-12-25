const SHEET_NAME = 'ประชาสัมพันธ์';
const SLIDE_SHEET = 'สไลด์';
const CONF_SHEET = 'ตั้งค่าเว็บ';
const FAVICON_ID = '1zC_TJwmzziZAPRap48Nr4gxK9_Cjs4-e';
const ANN_TYPES = ['alert', 'finance-alert', 'supplies-alert', 'plan-alert', 'bank-alert', 'control-alert', 'office-alert', 'student-alert', 'teacher-alert', 'general', 'document'];

/* กลุ่มงานที่ใช้หน้าต้นแบบ Group (?page=plan|bank|control|office) — เอกสารจากชีต sheet, ข่าวประเภท type
 * บทบาทหน้าที่ อ้างอิงสไลด์ "ต้อนรับ รร.ระโนดวิทยา" กลุ่มบริหารงบประมาณ */
const GROUPS = {
  plan: { title: 'งานแผนงานและนโยบาย', en: 'PLANNING AND POLICY', sheet: 'งานแผนงาน', type: 'plan-alert', label: 'งานแผนงาน',
    links: [{ name: 'ระบบแผนปฏิบัติงาน', icon: 'chart', main: true, url: 'https://planning.mvsk.ac.th/' }],
    scope: ['ควบคุมดูแลการจัดทำแผนพัฒนาการศึกษาของสถานศึกษา', 'จัดทำแผนปฏิบัติการประจำปี', 'ควบคุม ติดตาม รายงาน และประเมินผลการใช้งบประมาณ', 'จัดทำรายงานการคำนวณต้นทุนผลผลิต'] },
  bank: { title: 'งานธนาคารโรงเรียน', en: 'SCHOOL BANKING', sheet: 'งานธนาคารโรงเรียน', type: 'bank-alert', label: 'ธนาคารโรงเรียน',
    scope: ['เปิด - ปิดบัญชีเงินฝาก', 'รับฝาก - ถอนเงินจากผู้ใช้บริการ', 'ประสานงานกับธนาคารออมสิน', 'ส่งเสริมและสนับสนุนกิจกรรมธนาคารโรงเรียนให้เป็นไปด้วยความเรียบร้อย'] },
  control: { title: 'งานควบคุมภายใน', en: 'INTERNAL CONTROL', sheet: 'งานควบคุมภายใน', type: 'control-alert', label: 'ควบคุมภายใน',
    scope: ['จัดวางระบบการควบคุมภายในที่ดำเนินการประจำปีงบประมาณ', 'ติดตามการปฏิบัติตามระบบควบคุมภายในอย่างต่อเนื่อง',
      'ประเมินประสิทธิผลตามมาตรฐานการควบคุมภายใน 5 องค์ประกอบ: สภาพแวดล้อมการควบคุม การประเมินความเสี่ยง กิจกรรมการควบคุม สารสนเทศและการสื่อสาร กิจกรรมการติดตามผล',
      'จัดทำรายงานการควบคุมภายใน แบบ ปค.1 ปค.4 ปค.5 และแบบติดตาม ปค.5'] },
  office: { title: 'งานสำนักงาน', en: 'OFFICE WORK', sheet: 'งานสำนักงาน', type: 'office-alert', label: 'งานสำนักงาน',
    scope: ['งานบริหารสำนักงานกลุ่มบริหารงบประมาณ', 'งานสารสนเทศ', 'งานแผนงาน', 'งานจัดซื้อวัสดุ ครุภัณฑ์'] },
  /* หน้ารวมบริการ (ไม่มีบทบาทหน้าที่) — links: page = หน้าในเว็บนี้, url = เว็บภายนอก; pay = แสดงขั้นตอนชำระเงิน */
  student: { title: 'นักเรียนและผู้ปกครอง', en: 'STUDENTS AND PARENTS', sheet: 'งานนักเรียน', type: 'student-alert', types: ['student-alert', 'finance-alert', 'bank-alert'], label: 'นักเรียน', pay: true, linksTitle: 'บริการสำหรับนักเรียนและผู้ปกครอง',
    links: [{ name: 'ชำระเงินบำรุงการศึกษา', icon: 'card', desc: 'พิมพ์ใบ Pay in หรือสแกนชำระผ่านธนาคาร', main: true, url: 'https://schoolbillingdev31.com/SBMVSK/Pages/PrintReportPayInForStudent.aspx' },
      { name: 'งานธนาคารโรงเรียน', icon: 'wallet', page: 'bank' },
      { name: 'งานการเงินและบัญชี', icon: 'coins', page: 'finan' }] },
  teacher: { title: 'ครูและบุคลากร', en: 'TEACHERS AND STAFF', sheet: 'งานครู', type: 'teacher-alert', types: ['teacher-alert', 'finance-alert', 'supplies-alert', 'plan-alert', 'document'], label: 'ครู', linksTitle: 'บริการสำหรับครูและบุคลากร',
    links: [{ name: 'ทำสัญญายืมเงิน', icon: 'receipt', desc: 'กรอกแล้วพิมพ์ หรือดาวน์โหลด Word', main: true, page: 'Loan&t=loan' },
      { name: 'ส่งคืนเงินยืม', icon: 'refresh', desc: 'ภายใน 30 วัน (ไปราชการ 15 วัน)', main: true, page: 'Loan&t=return' },
      { name: 'ขอเบิกเงิน', icon: 'coins', desc: 'กรณีสำรองจ่ายไปก่อน', main: true, page: 'Loan&t=adv' },
      { name: 'ไฟล์เอกสารและแบบฟอร์ม', icon: 'folder', page: 'docs' },
      { name: 'ระบบ e-money', icon: 'wallet', url: 'https://mvsk.ksom2.net/money/index_desktop.php' },
      { name: 'ระบบแผนปฏิบัติงาน', icon: 'chart', url: 'https://planning.mvsk.ac.th/' }] }
};

/* หน้าไฟล์เอกสาร (?page=docs, ไฟล์ Docs) — เพิ่มเอกสาร = เพิ่ม 1 บรรทัด: name ชื่อ, cat หมวด, pdf รหัสไฟล์ PDF ใน Drive (หน้าปกดึงจากไฟล์นี้), word / excel รหัสไฟล์แก้ไขได้, loan กรอกออนไลน์
 * ไฟล์อยู่ในโฟลเดอร์ Drive "ไฟล์เอกสารหน้าเว็บ กลุ่มบริหารงบประมาณ (ห้ามลบ)" ของ jitpanu.kengg@gmail.com (แชร์ ทุกคนที่มีลิงก์ = ดูได้) */
const DOC_FILES = [
  { name: 'สัญญายืมเงิน', cat: 'ยืมเงิน / เบิกเงิน', pdf: '1UvQ5HYDRL3onrTOHGT5lcG8_hJWq8y-5', word: '13D5NhG1XEMWsS-KuH3skeFfBAR6wiXts', loan: 'loan' },
  { name: 'ขออนุมัติส่งใช้เงินยืม', cat: 'ยืมเงิน / เบิกเงิน', pdf: '1efLa0NfqucbXbkJ__QlaOJWDPrOw7y6h', word: '1UW21Unnt-B5I1vV8asWs5sLalxpHcmz5', loan: 'return' },
  { name: 'ขออนุมัติเบิกเงิน', cat: 'ยืมเงิน / เบิกเงิน', pdf: '1cTLxMByUay8WjzD9mgBnSV_nxo7J5CFX', word: '1Z3x0HfHWnrzFDQ5Slj1pc1DostDpOkf9', loan: 'adv' },
  { name: 'ประมาณการค่าใช้จ่ายในการเดินทางไปราชการ', cat: 'เดินทางไปราชการ', pdf: '1xqcIuI_dRw9K_2FtdliGynD72ZGTCnI1', word: '1MYowT0NZdX3PpW5XDeRkcKyPoBEMoHsc' },
  { name: 'ใบเบิกค่าใช้จ่ายในการเดินทางไปราชการ', cat: 'เดินทางไปราชการ', pdf: '1cgWRc81gro5uHvy1FqVEQMJjbYXyeiMI', word: '1kCiymnPzPcgfz09NxV1HLI4XyOAmKWc1' },
  { name: 'ใบขวางครู', cat: 'เดินทางไปราชการ', pdf: '1IlB9KIviE705VJ0YashVy1NQw_Jh4z9q', word: '1lbOSDjQDRgA-LYoyjzYE6AU9pR_RPL29', excel: '13wk6Dlz-sbVAbyjixtpZ41lateyEuTHy' },
  { name: 'ใบสำคัญรับเงิน', cat: 'ใบสำคัญ / ใบรับรอง', pdf: '100RRCuOZGtkGSXDa7kH8ahOgipR9HrPP', word: '11DPJw_VY-IXbHty3L2TZaluFPxlxqJPP' },
  { name: 'ใบสำคัญรับเงินสำหรับวิทยากร', cat: 'ใบสำคัญ / ใบรับรอง', pdf: '1MgY5b9d--RHEYh73aiGtwCqKaPlrvsbf', word: '1RigRN1TQ8TLOldvp8GJ3AC3etmvpzsPo' },
  { name: 'ใบรับรองแทนใบเสร็จ', cat: 'ใบสำคัญ / ใบรับรอง', pdf: '152z3HVLZn_gqm24euotXk0sE_rz1bZdh', word: '1JCEPAQP1kBFTyyCiTuWVC2l564CrHuFt' },
  { name: 'ใบขวางนักเรียน', cat: 'ลงเวลา / นักเรียน', pdf: '1uW2AjiI4tZvNqWA3msuYKzJ6BnxO-Huq', word: '10HDF47NL7wYF5drjtgbK6c09UVhij_nb', excel: '1rOCeefGdUWqB6QLiAF7oMF-QymYY0H9U' },
  { name: 'ใบลงเวลาครู', cat: 'ลงเวลา / นักเรียน', pdf: '1jgu2KJ5BQ06faNCepHsnRTnm-SfZ9ylD', word: '1mUkd5sSriBjuxzTp5_5V-N2RQIw9UN1g' },
  { name: 'ใบลงเวลานักเรียน', cat: 'ลงเวลา / นักเรียน', pdf: '12W_my-LJqjAe4zlv_F5zcrnckGHysib3', word: '1WDA3gDPNjvU24O1rv1z5uRSvctYOSLkM' },
  { name: 'ตัวอย่างใบสำคัญรับเงิน', cat: 'ตัวอย่างการกรอก', pdf: '1FvpLKkOawr_2-sLlfd-GpCCw_-ZuJMZk' },
  { name: 'ตัวอย่างใบสำคัญรับเงินสำหรับวิทยากร', cat: 'ตัวอย่างการกรอก', pdf: '16rx2axH0I-vPenH7-KrDViGq8UUldjqy' }
];

function doGet(e) {
  const faviconUrl = 'https://drive.google.com/uc?id=' + FAVICON_ID + '&export=download&format=png';
  const page = (e && e.parameter && e.parameter.page) ? String(e.parameter.page) : '';
  const pages = {
    finan: ['finan', 'งานการเงินและบัญชี - โรงเรียนมหาวชิราวุธ'],
    Supplies: ['Supplies', 'งานพัสดุและสินทรัพย์ - โรงเรียนมหาวชิราวุธ'],
    Budget: ['Budget', 'กลุ่มบริหารงบประมาณ - โรงเรียนมหาวชิราวุธ'],
    Sign: ['Sign', 'เข้าสู่ระบบ - MVSK Finance'],
    MainTeacher: ['MainTeacher', 'ระบบสำหรับครู - MVSK'],
    Loan: ['Loan', 'ยืม ส่งคืน เบิก - งานการเงินและบัญชี'],
    plan: ['Group', GROUPS.plan.title + ' - โรงเรียนมหาวชิราวุธ'],
    bank: ['Group', GROUPS.bank.title + ' - โรงเรียนมหาวชิราวุธ'],
    control: ['Group', GROUPS.control.title + ' - โรงเรียนมหาวชิราวุธ'],
    office: ['Group', GROUPS.office.title + ' - โรงเรียนมหาวชิราวุธ'],
    student: ['Group', GROUPS.student.title + ' - กลุ่มบริหารงบประมาณ'],
    teacher: ['Group', GROUPS.teacher.title + ' - กลุ่มบริหารงบประมาณ'],
    docs: ['Docs', 'ไฟล์เอกสาร - กลุ่มบริหารงบประมาณ'],
    PrintSign: ['PrintSign', 'ระบบพิมพ์ใบลงชื่อค่าอุปกรณ์การเรียนและเครื่องแบบนักเรียน']
  };
  const p = pages[page] || pages.Budget;
  let t;
  try { t = HtmlService.createTemplateFromFile(p[0]); } catch (err) { t = HtmlService.createTemplateFromFile('Budget'); }
  const lt = (e && e.parameter && e.parameter.t) ? String(e.parameter.t) : '';
  t.loanTab = ['loan', 'return', 'adv'].indexOf(lt) >= 0 ? lt : '';   // รับเฉพาะค่าที่รู้จัก กันฝังสคริปต์ผ่านลิงก์
  t.gkey = GROUPS[page] ? page : 'plan';
  t.G = GROUPS[t.gkey];
  return t.evaluate().setTitle(p[1])
    .addMetaTag('viewport', 'width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL)
    .setFaviconUrl(faviconUrl);
}

function getScriptUrl() { return ScriptApp.getService().getUrl(); }
function include(name) { return HtmlService.createHtmlOutputFromFile(name).getContent(); }
/** แถบเมนูลอย (ไฟล์ Island) ใช้ร่วมกันทุกหน้า: <?!= island('finan'); ?> */
function island(page) {
  const t = HtmlService.createTemplateFromFile('Island');
  t.page = page || ''; t.url = getScriptUrl();
  let staff = ''; try { staff = staffUrl_(); } catch (e) { }
  t.staffUrl = staff;
  return t.evaluate().getContent();
}

/* กลุ่มงาน 6 งาน: แถบสลับหน้าใต้หัวเว็บ */
const DEPTS = [['finan', 'การเงินและบัญชี'], ['Supplies', 'พัสดุและสินทรัพย์'], ['plan', 'แผนงานและนโยบาย'], ['bank', 'ธนาคารโรงเรียน'], ['control', 'ควบคุมภายใน'], ['office', 'งานสำนักงาน']];
function deptNav(page) {
  if (!DEPTS.some(d => d[0] === page)) return '';
  const url = getScriptUrl();
  return '<nav class="dep" aria-label="กลุ่มงาน"><div class="wrap">' + DEPTS.map(d => '<a href="' + url + '?page=' + d[0] + '" target="_top"' + (d[0] === page ? ' class="on" aria-current="page"' : '') + '>' + d[1] + '</a>').join('') + '</div></nav>';
}
/* การ์ดบริการ (หน้าฝ่ายต่าง ๆ): { name, desc, icon, page | url, main = การ์ดใหญ่ } */
function svcTiles(links) {
  const url = getScriptUrl(), tile = L => '<a class="tl rv' + (L.main ? ' big' : '') + '" href="' + (L.page ? url + '?page=' + L.page.replace(/&/g, '&amp;') : L.url) + '"' + (L.page ? ' target="_top"' : ' target="_blank" rel="noopener"') +
    '><svg class="ic"><use href="#i-' + (L.icon || 'link') + '"/></svg><span class="tb"><b>' + L.name + '</b>' + (L.desc ? '<small>' + L.desc + '</small>' : '') + '</span></a>';
  return [links.filter(L => L.main), links.filter(L => !L.main)].filter(a => a.length).map(a => '<div class="tls n' + Math.min(a.length, 5) + '">' + a.map(tile).join('') + '</div>').join('');
}

function str_(v) { return v == null ? '' : String(v).trim(); }
function ymd_(v) {
  if (!v) return '';
  if (Object.prototype.toString.call(v) === '[object Date]') return Utilities.formatDate(v, Session.getScriptTimeZone(), 'yyyy-MM-dd');
  const s = str_(v);
  return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : '';
}
function sheet_(name) { return SpreadsheetApp.getActiveSpreadsheet().getSheetByName(name); }

function getConf_(key) {
  const sh = sheet_(CONF_SHEET);
  if (!sh) return '';
  const v = sh.getDataRange().getValues();
  for (let i = 1; i < v.length; i++) if (str_(v[i][0]) === key) return str_(v[i][1]);
  return '';
}

/** ลิงก์ปุ่มเจ้าหน้าที่: รับเฉพาะเว็บแอปของ Google (กันชีตถูกแก้ให้ชี้ไปเว็บปลอม) */
function staffUrl_() {
  const u = getConf_('staffUrl');
  return /^https:\/\/script\.google\.com\/(a\/|macros\/)[^\s"'<>]+$/.test(u) ? u : '';
}
/** ลิงก์รูปที่ใส่ใน CSS url("...") ได้ปลอดภัย: https เท่านั้น และแปลงเครื่องหมายที่ใช้แทรก CSS */
function imgUrl_(u, w) {
  u = str_(u);
  const d = /drive\.google\.com/.test(u) && (u.match(/\/d\/([\w-]{20,})/) || u.match(/[?&]id=([\w-]{20,})/));
  if (d) return 'https://lh3.googleusercontent.com/d/' + d[1] + '=w' + (w || 1200);   // ลิงก์ thumbnail ของ Drive ไม่ขึ้นบน iPhone ที่ล็อกอิน Google
  return /^https:\/\//i.test(u) ? u.replace(/["'()\\<>\s]/g, c => '%' + c.charCodeAt(0).toString(16).toUpperCase().padStart(2, '0')) : '';
}

function getAnnouncements() {
  const sh = sheet_(SHEET_NAME);
  if (!sh || sh.getLastRow() < 2) return [];
  const today = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd');
  return sh.getRange(2, 1, sh.getLastRow() - 1, Math.max(24, sh.getLastColumn())).getValues()
    .filter(r => (str_(r[0]) || str_(r[2])) && str_(r[20]) !== 'HIDDEN' && (!ymd_(r[22]) || ymd_(r[22]) >= today))
    .map(r => {
      let links = [];
      for (let c = 7; c < 19; c += 2) if (str_(r[c]) && str_(r[c + 1])) links.push({ url: str_(r[c]), name: str_(r[c + 1]) });
      if (!links.length && r[6]) { try { links = JSON.parse(r[6]) || []; } catch (e) { links = []; } }
      const m = str_(r[0]).match(/^ANN-(\d{10,})/);
      return {
        id: str_(r[0]), date: str_(r[1]), title: str_(r[2]), details: str_(r[3]), imageUrl: imgUrl_(str_(r[4]).split(/\s*\n\s*/)[0]),
        images: str_(r[4]).split(/\s*\n\s*/).map(x => imgUrl_(x)).filter(String),
        types: annTypes_(r[5]), type: annTypes_(r[5])[0], links: links,
        pinned: str_(r[21]) === 'PIN', createdAt: m ? Number(m[1]) : 0
      };
    }).reverse();
}

function annTypes_(v) {
  const t = String(v || '').split(/\s*,\s*/).filter(x => ANN_TYPES.indexOf(x) >= 0);
  return t.length ? t : ['alert'];
}

function getSlides() {
  const sh = sheet_(SLIDE_SHEET);
  if (!sh || sh.getLastRow() < 2) return [];
  return sh.getRange(2, 1, sh.getLastRow() - 1, 9).getValues()
    .filter(r => str_(r[1]) && str_(r[6]) !== 'HIDDEN')
    .map(r => ({ imageUrl: imgUrl_(r[1], 1920), title: str_(r[2]), subtitle: str_(r[3]), link: str_(r[4]), linkText: str_(r[5]) }));
}

/* ส่วน "งานการเงินและบัญชี" (ชีต งานการเงิน — จัดการได้ที่ระบบการเงิน > เว็บไซต์ หรือแก้ในชีตตรง)
 * คืน null ถ้ายังไม่มีชีต (หน้าเว็บใช้รายการเดิม) */
function embedUrl_(u) {
  u = str_(u);
  const d = u.match(/\/d\/([\w-]{20,})/) || u.match(/[?&]id=([\w-]{20,})/);
  if (/drive\.google\.com|docs\.google\.com/.test(u) && d) return 'https://drive.google.com/file/d/' + d[1] + '/preview';
  const y = u.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{11})/);
  if (y) return 'https://www.youtube.com/embed/' + y[1];
  return '';   // ฝังในหน้าเว็บได้เฉพาะไฟล์ Google Drive และ YouTube
}
function getFinItems(name) {
  if (name && !/^(งาน|ขั้นตอนชำระเงิน$)/.test(String(name))) return null;   // เปิดสาธารณะ: อ่านได้เฉพาะชีตเอกสารกลุ่มงาน
  const sh = sheet_(name || 'งานการเงิน');
  if (!sh) return null;
  if (sh.getLastRow() < 2) return [];
  const w = Math.min(14, sh.getMaxColumns());
  return sh.getRange(2, 1, sh.getLastRow() - 1, w).getValues()
    .filter(r => str_(r[0]) && str_(r[3]) && str_(r[6]) !== 'HIDDEN')
    .map(r => {
      const ty = str_(r[1]), o = { type: ['pdf', 'link', 'manual', 'form'].indexOf(ty) >= 0 ? ty : 'video', title: str_(r[2]), date: str_(r[9]), url: str_(r[3]).replace(/\\n/g, '\n'), embed: embedUrl_(r[3]), linkText: str_(r[4]), link: str_(r[5]) };
      if (w > 10) {   // งานพัสดุ: คู่มือ/แบบฟอร์ม มีรูป หมวด บรรทัดเล็ก คำอธิบาย
        const im = str_(r[10]), d = im.match(/\/d\/([\w-]{20,})/) || im.match(/[?&]id=([\w-]{20,})/);
        o.img = d ? 'https://lh3.googleusercontent.com/d/' + d[1] + '=w1000' : im;
        o.cat = str_(r[11]); o.sub = str_(r[12]); o.desc = str_(r[13]);
      }
      return o;
    });
}

/* ข้อมูลหน้าเว็บ (ข่าว สไลด์ งานการเงิน งานพัสดุ) — แคช 5 นาที ล้างอัตโนมัติเมื่อแก้ผ่านระบบการเงิน (webRev เปลี่ยน)
 * ถ้าแก้ในชีตตรง ๆ หน้าเว็บจะเปลี่ยนภายใน 5 นาที */
function getHomeData() {
  let rev = '';
  try { rev = getConf_('webRev'); } catch (e) { }
  const cache = CacheService.getScriptCache(), key = 'home2_' + rev;
  try { const c = cache.get(key); if (c) return JSON.parse(c); } catch (e) { }
  const out = buildHomeData_();
  const j = JSON.stringify(out);
  try { if (Utilities.newBlob(j).getBytes().length < 100000) cache.put(key, j, 300); } catch (e) { }
  if (out.news.length) saveSnap_(j);   // อ่านชีตไม่สำเร็จ ไม่ทับชุดเดิม
  return out;
}

/* สำเนาข้อมูลหน้าเว็บชุดล่าสุด เก็บใน Script Properties (ช่องละไม่เกิน 9KB จึงตัดเป็นท่อน)
 * ฝังไปกับหน้าเว็บ ข่าวจึงขึ้นทันทีโดยไม่ต้องรออ่านชีต แล้วหน้าเว็บถามชุดใหม่ตามหลังเอง */
const SNAP_CUT_ = 2800, SNAP_MAX_ = 60;
function readSnap_() {
  const p = PropertiesService.getScriptProperties().getProperties(), n = Number(p.snap_n || 0);
  let j = '';
  for (let i = 0; i < n; i++) j += p['snap_' + i] || '';
  return n && j.length === Number(p.snap_len) ? j : '';
}
function saveSnap_(j) {
  try {
    const n = Math.ceil(j.length / SNAP_CUT_);
    if (n > SNAP_MAX_ || j === readSnap_()) return;
    const o = { snap_n: String(n), snap_len: String(j.length) };
    for (let i = 0; i < n; i++) o['snap_' + i] = j.substr(i * SNAP_CUT_, SNAP_CUT_);
    PropertiesService.getScriptProperties().setProperties(o);
  } catch (e) { }
}
function homeSnap() {
  try { const j = readSnap_(); JSON.parse(j); return j.replace(/</g, '\\u003c').replace(/\//g, '\\/').replace(/\u2028|\u2029/g, ' '); } catch (e) { return 'null'; }
}
function buildHomeData_() {
  let news = [], slides = [];
  try { news = getAnnouncements(); } catch (e) { }
  try { slides = getSlides(); } catch (e) { }
  let staffUrl = '';
  try { staffUrl = staffUrl_(); } catch (e) { }
  let fin = null;
  try { fin = getFinItems(); } catch (e) { }
  let sup = null;
  try { sup = getFinItems('งานพัสดุ'); } catch (e) { }
  let pay = null;
  try { pay = getFinItems('ขั้นตอนชำระเงิน'); } catch (e) { }
  const groups = {};
  Object.keys(GROUPS).forEach(k => { try { groups[k] = getFinItems(GROUPS[k].sheet); } catch (e) { groups[k] = null; } });
  return { news: news, slides: slides, staffUrl: staffUrl, fin: fin, sup: sup, pay: pay, groups: groups };
}

/* ---------- หน้า "ยืม ส่งคืน เบิก" สาธารณะ (ไฟล์ Loan สร้างจาก tools/build_loanweb.py) ----------
 * กรอกแล้วพิมพ์อย่างเดียว ไม่บันทึกข้อมูล ชื่อผู้ลงนาม/เลขที่หนังสือ แก้ได้ในชีต "ตั้งค่าเว็บ"
 * คีย์: schoolName, area, docPrefix, director, deputy, finOfficer, accOfficer, garudaUrl, perdiemRate, lodgeRate */
const LOAN_FUNDS_ = [
  { code: 'TEACH', name: 'ค่าจัดการเรียนการสอน', short: 'จัดการเรียนการสอน', order: 1 },
  { code: 'ACT', name: 'ค่ากิจกรรมพัฒนาคุณภาพผู้เรียน', short: 'กิจกรรมพัฒนาผู้เรียน', order: 2 },
  { code: 'EQUIP', name: 'ค่าอุปกรณ์การเรียน', short: 'อุปกรณ์การเรียน', order: 3 },
  { code: 'UNIFORM', name: 'ค่าเครื่องแบบนักเรียน', short: 'เครื่องแบบนักเรียน', order: 4 },
  { code: 'BOOK', name: 'ค่าหนังสือเรียน', short: 'หนังสือเรียน', order: 5 }
];
function loanConfJson_() {
  const c = { schoolName: 'โรงเรียนมหาวชิราวุธ จังหวัดสงขลา', area: '', docPrefix: 'ศธ ', director: '', deputy: '', finOfficer: '', accOfficer: '',
    garudaUrl: '', perdiemRate: 240, lodgeRate: 800 };
  Object.keys(c).forEach(k => { try { const v = getConf_(k); if (v) c[k] = v; } catch (e) { } });
  c.funds = LOAN_FUNDS_;
  c.kinds = { travel: 'ยืมเงิน (เดินทางไปราชการ)', loanAct: 'ยืมเงิน (จัดกิจกรรม/โครงการ)',
    advance: 'ขอเบิกเงิน (จัดกิจกรรม/จัดซื้อ ไม่ยืม)', advTravel: 'ขอเบิกค่าเดินทางไปราชการ (ไม่ยืม)' };
  c.backUrl = getScriptUrl() + '?page=finan';
  return JSON.stringify(c).replace(/</g, '\\u003c');
}
