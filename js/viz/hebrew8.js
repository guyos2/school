// Hebrew for the grade-8 test (Itamar): question words and comprehension levels, connectives and logical relations,
// referring words (מאזכרים), parts of speech, and noun phrases (סמיכות / שם ותואר).
// Every topic has 4+ ways to see an example; vizPanel switches between them.
// Specs: q { q, level } · conn { s (connective in [brackets]), rel, alt?, bad? } · ref { t ([[word]]), ans, kind }
//        pos { s ([word]), pos, note? } · np (an np item of the unit).
import { esc } from '../ui.js';

let D = { levels: [], qwords: [], rels: [], refkinds: [], families: [], actPatterns: [], posNames: {} };
export const useUnit = (U) => { D = U; };

export const TOPICS = {
  q: { name: 'מילות שאלה ורמות הבנה', short: 'שאלות', icon: '❓', color: '#0ea5e9' },
  conn: { name: 'מילות קישור וקשרים לוגיים', short: 'מילות קישור', icon: '🔗', color: '#f97316' },
  ref: { name: 'מאזכרים', short: 'מאזכרים', icon: '👉', color: '#8b5cf6' },
  pos: { name: 'חלקי דיבור', short: 'חלקי דיבור', icon: '🧩', color: '#10b981' },
  np: { name: 'צירופים שמניים', short: 'צירופים', icon: '🧱', color: '#ec4899' },
};
export const POS_ORDER = ['v', 'inf', 'a', 'act', 'n'];
export const relOf = (id) => D.rels.find((r) => r.id === id);
export const levelOf = (id) => D.levels.find((l) => l.id === id);
const kindOf = (id) => D.refkinds.find((k) => k.id === id);

// ---------- connectives ----------
export function parseConn(s) {
  const m = s.match(/^(.*?)\[(.+?)\](.*)$/s);
  return { before: m[1], w: m[2], after: m[3] };
}
// "מפני ש", "כש", "בדומה ל" are written joined to the next word.
const joins = (w) => /(^|\s)[שלבכ]$/.test(w) || /^ו?כש$/.test(w);
// The sentence with `word` in the connective's place; wrap(word) returns its html.
export function withConn(c, word, wrap = esc) {
  const rest = c.after.replace(/^\s+/, '');
  const sep = !rest || /^[,.;:!?]/.test(rest) || (word && joins(word)) ? '' : ' ';
  return `${esc(c.before)}${wrap(word)}${sep}${esc(rest)}`;
}
export const connHtml = (c, cls = 'h8-cw') => withConn(c, c.w, (w) => `<span class="${cls}">${esc(w)}</span>`);

// The two parts the connective links: con = the part it opens, main = the other part.
function sides(c) {
  const b = c.before.trim(), a = c.after.replace(/^[\s,]+/, '');
  if (b) return { main: b.replace(/,$/, ''), con: a };
  const k = a.indexOf(',');
  if (k < 0 || c.after.trimStart().startsWith(',')) return { main: '', con: a };
  return { con: a.slice(0, k), main: a.slice(k + 1).trim() };
}
const SIDES = {
  add: ['דבר אחד', 'עוד דבר'], contrast: ['צד אחד', 'הצד השונה'], concede: ['מה שקרה בכל זאת', 'מה שהיה אמור למנוע את זה'],
  cause: ['מה קרה', 'הסיבה: למה?'], result: ['הסיבה', 'התוצאה'], purpose: ['הפעולה', 'המטרה: לשם מה?'],
  cond: ['מה יקרה', 'התנאי: באיזה מצב?'], time: ['מה קרה', 'מתי?'], example: ['הכלל', 'ההסבר או הדוגמה'],
  compare: ['מה שמתואר', 'למה זה דומה'], summary: ['מה שנאמר קודם', 'העיקר'], choice: ['אפשרות אחת', 'אפשרות אחרת'],
};
// Which part comes first in the logic (cause before result, condition before what happens).
const CON_FIRST = new Set(['cause', 'cond', 'concede', 'time']);
const SYMBOL = { add: '➕', contrast: '↔️', concede: '⚡', cause: '⬅️', result: '⬅️', purpose: '🎯', cond: '⬅️', time: '⏱️', example: '🔍', compare: '🟰', summary: '🧾', choice: '🔀' };
const CAPTION = {
  cause: 'מילת סיבה באה לפני <b>הסיבה</b>: ״כי, מפני ש, בגלל״. שואלים: למה?',
  result: 'מילת תוצאה באה לפני <b>התוצאה</b>: ״לכן, לפיכך, על כן״. שואלים: מה קרה בעקבות זה?',
  purpose: 'תכלית היא <b>מטרה</b>, משהו שרוצים שיקרה: ״כדי, על מנת, לשם״. שואלים: לשם מה?',
  concede: 'ויתור: היה משהו שאמור היה למנוע, <b>ובכל זאת</b> זה קרה: ״למרות, אף על פי ש״',
  contrast: 'ניגוד: שני דברים <b>שונים או הפוכים</b> זה לצד זה: ״אבל, אולם, ואילו, לעומת זאת״',
  add: 'הוספה: עוד פרט או עוד נימוק <b>באותו כיוון</b>: ״וגם, נוסף על כך, יתרה מזאת״',
  cond: 'תנאי: זה יקרה <b>רק אם</b> יתקיים משהו: ״אם, אילו, בתנאי ש, אלא אם״',
  time: 'זמן: <b>מתי</b> זה קרה: ״כאשר, לפני ש, אחרי ש, עד ש״',
  example: 'הסבר ודוגמה: <b>מפרטים</b> את מה שנאמר: ״כלומר, דהיינו, למשל, כגון״',
  compare: 'השוואה: משהו <b>דומה</b> למשהו אחר: ״כמו, בדומה ל, כפי ש״',
  summary: 'סיכום: <b>העיקר</b> בקצרה: ״לסיכום, בקיצור, בסופו של דבר״',
  choice: 'ברירה: <b>אחת</b> מכמה אפשרויות: ״או, או ש, ולחלופין״',
};
const CONFUSE = { cause: ['result', 'purpose'], result: ['cause', 'purpose'], purpose: ['cause', 'result'], contrast: ['concede', 'add'],
  concede: ['contrast', 'cause'], add: ['contrast', 'example'], cond: ['time', 'cause'], time: ['cond', 'cause'], example: ['summary', 'add'],
  summary: ['example', 'result'], compare: ['contrast', 'example'], choice: ['add', 'contrast'] };
export const confusable = (rel) => CONFUSE[rel] || [];

const box = (label, text, cls = '') => `<div class="h8-box ${cls}"><small>${label}</small><span>${esc(text) || '…'}</span></div>`;

function connAsk(c) {
  const R = relOf(c.rel), { main, con } = sides(c);
  return {
    html: `<p class="h8-line">${connHtml(c)}</p>
      <div class="h8-flow">${main ? box('המשפט', main) : ''}<span class="h8-q">${R.icon} ${esc(R.ask)}</span>${box(`״${c.w}״ +`, con, 'on')}</div>`,
    caption: `״${esc(c.w)}״ פותחת חלק שעונה על השאלה <b>${esc(R.ask)}</b>. זה קשר של <b>${esc(R.name)}</b>`,
  };
}
function connArrow(c) {
  const R = relOf(c.rel), { main, con } = sides(c), [lm, lc] = SIDES[c.rel];
  const A = box(lc, con, 'on'), B = box(lm, main);
  const pair = CON_FIRST.has(c.rel) ? [A, B] : [B, A];
  return {
    html: `<div class="h8-flow">${pair[0]}<span class="h8-sym">${SYMBOL[c.rel]}</span>${pair[1]}</div>`,
    caption: CAPTION[c.rel] || R.name,
  };
}
function connTable(c) {
  return {
    html: `<table class="hb-table h8-rels"><tbody>${D.rels.map((R) => `
      <tr class="${R.id === c.rel ? 'on' : ''}"><td>${R.icon} <b>${esc(R.name)}</b></td><td class="muted">${esc(R.ask)}</td>
        <td>${R.words.map((w) => `<span class="h8-wchip ${R.id === c.rel && sameConn(w, c.w) ? 'hit' : ''}">${esc(w)}</span>`).join(' ')}</td></tr>`).join('')}</tbody></table>`,
    caption: `כל מילות הקישור, לפי הקשר. ״${esc(c.w)}״ נמצאת בשורה של <b>${esc(relOf(c.rel).name)}</b>`,
  };
}
const bareConn = (w) => w.replace(/^ו(?=[^ו])/, '').replace(/\s+/g, ' ').trim();
const sameConn = (a, b) => bareConn(a) === bareConn(b);

function connSwap(c) {
  const R = relOf(c.rel);
  const good = c.alt || R.words.find((w) => !sameConn(w, c.w) && joins(w) === joins(c.w)) || R.words[0];
  const otherRel = relOf(confusable(c.rel)[0] || 'add');
  const bad = c.bad?.[0] || otherRel.words.find((w) => joins(w) === joins(c.w)) || otherRel.words[0];
  const badRel = D.rels.find((X) => X.words.some((w) => sameConn(w, bad)));
  const mark = (cls) => (w) => `<span class="${cls}">${esc(w)}</span>`;
  return {
    html: `<p class="h8-line">${connHtml(c)}</p>
      <p class="h8-line">✔ ${withConn(c, good, mark('h8-cw ok'))} <small class="muted">אותה משמעות</small></p>
      <p class="h8-line">✘ ${withConn(c, bad, mark('h8-cw bad'))} <small class="muted">${badRel ? esc(badRel.name) : 'משמעות אחרת'}</small></p>`,
    caption: 'מחליפים במילה אחרת מאותה קבוצה: אם המשמעות לא השתנתה, זה אותו קשר. מילה מקבוצה אחרת משנה את המשמעות',
  };
}

// ---------- referring words ----------
export function parseRef(t) {
  const m = t.match(/^(.*?)\[\[(.+?)\]\](.*)$/s);
  return { before: m[1], expr: m[2], after: m[3] };
}
// Highlight the referent inside a text, if it appears there (also without ה / ו).
function markIn(text, ans) {
  const tries = [ans, ans.replace(/^ה/, ''), ans.split(/[ ,]/)[0], ans.split(/[ ,]/)[0].replace(/^ה/, '')].filter((x) => x.length > 1);
  for (const x of tries) {
    const k = text.indexOf(x);
    if (k >= 0) return `${esc(text.slice(0, k))}<span class="h8-ant">${esc(x)}</span>${esc(text.slice(k + x.length))}`;
  }
  return esc(text);
}
export const refHtml = (r) => {
  const p = parseRef(r.t);
  return `${markIn(p.before, '')}<span class="h8-ref">${esc(p.expr)}</span>${esc(p.after)}`;
};
function refArrow(r) {
  const p = parseRef(r.t);
  return {
    html: `<p class="h8-line">${markIn(p.before, r.ans)}<span class="h8-ref">${esc(p.expr)}</span>${esc(p.after)}</p>
      <div class="h8-flow"><span class="h8-ref">${esc(p.expr)}</span><span class="h8-sym">← חוזרים אחורה ←</span><span class="h8-ant">${esc(r.ans)}</span></div>`,
    caption: 'מאזכר מחליף משהו שכבר נאמר בטקסט. חוזרים אחורה ומחפשים למה הוא מתייחס',
  };
}
function refSwap(r) {
  const p = parseRef(r.t);
  return {
    html: `<p class="h8-line">${esc(p.before)}<s class="hb-struck">${esc(p.expr)}</s> <span class="h8-ant">(${esc(r.ans)})</span>${esc(p.after)}</p>`,
    caption: 'שמים את התשובה במקום המאזכר וקוראים שוב. אם המשפט הגיוני ושומר על המשמעות, מצאנו',
  };
}
function refKinds(r) {
  return {
    html: `<table class="hb-table"><tbody>${D.refkinds.map((k) => `
      <tr class="${k.id === r.kind ? 'on' : ''}"><td><b>${esc(k.name)}</b></td><td>${esc(k.ex)}</td><td class="muted">${esc(k.how)}</td></tr>`).join('')}</tbody></table>`,
    caption: `״${esc(parseRef(r.t).expr)}״ הוא <b>${esc(kindOf(r.kind)?.name || '')}</b>`,
  };
}
const GN_FORMS = [
  ['הוא', 'אותו', 'לו', 'בו', 'ממנו', 'עליו', 'אליו', 'איתו', 'שלו', 'בינו', 'בעזרתו'],
  ['היא', 'אותה', 'לה', 'בה', 'ממנה', 'עליה', 'אליה', 'איתה', 'שלה', 'בינה'],
  ['הם', 'אותם', 'להם', 'בהם', 'מהם', 'עליהם', 'אליהם', 'איתם', 'שלהם', 'שבהם'],
  ['הן', 'אותן', 'להן', 'בהן', 'מהן', 'עליהן', 'אליהן', 'איתן', 'שלהן', 'שתיהן'],
];
const GN_NAMES = ['זכר, יחיד', 'נקבה, יחידה', 'זכר, רבים', 'נקבה, רבות'];
export function gnOf(expr, kind) {
  const w = expr.split(' ')[0];
  for (const pre of ['', 'ו', 'ש', 'וש', 'כש']) {
    if (!w.startsWith(pre)) continue;
    const k = GN_FORMS.findIndex((f) => f.includes(w.slice(pre.length)));
    if (k >= 0) return k;
  }
  if (kind === 'suf') {
    if (/(יהם|ם)$/.test(w)) return 2;
    if (/(יהן|ן)$/.test(w)) return 3;
    if (/ה$/.test(w)) return 1;
    if (/ו$/.test(w)) return 0;
  }
  return -1;
}
function refMatch(r) {
  const p = parseRef(r.t), k = gnOf(p.expr, r.kind);
  if (k < 0) {
    return {
      html: `<div class="h8-flow">${box('המאזכר', p.expr, 'on')}<span class="h8-sym">=</span>${box('מה שהוא מסכם', r.ans)}</div>`,
      caption: 'כינוי רמז ומאזכר שמני יכולים להצביע על מילה אחת, על כמה מילים, ואפילו על רעיון שלם מהמשפט הקודם',
    };
  }
  return {
    html: `<div class="hb-grid">${GN_NAMES.map((g, j) => `<div class="hb-cell ${j === k ? 'on' : ''}"><small>${g}</small><b>${GN_FORMS[j][0]}</b>${j === k ? `<span class="h8-ant">${esc(r.ans)}</span>` : ''}</div>`).join('')}</div>`,
    caption: `״${esc(p.expr)}״ = ${GN_NAMES[k]}. מחפשים לפניו מישהו או משהו שהוא ${GN_NAMES[k]}, ושמתאים למשמעות`,
  };
}

// ---------- parts of speech ----------
export const parsePos = (s) => { const m = s.match(/^(.*?)\[(.+?)\](.*)$/s); return { before: m[1], w: m[2], after: m[3] }; };
export const posName = (p) => D.posNames[p] || p;
const STEPS = [
  ['v', 'יש לו <b>זמן וגוף</b>? אפשר לומר ״אתמול…״ או ״מחר…״, אני / הוא / הם'],
  ['inf', 'מתחיל ב־<b>ל</b>, ואין לו זמן? אפשר לומר ״צריך ___״'],
  ['a', '<b>מתאר</b> שם עצם? עונה על ״איזה? איזו?״, ומתאים לו בזכר/נקבה ויחיד/רבים'],
  ['act', 'קורא בשם ל<b>פעולה</b>? אפשר ״ה___ של…״, ומשקל כמו כתיבה, שיפור, החלטה, התקדמות'],
  ['n', 'אחרת: שם של <b>אדם, חפץ, מקום, רעיון</b>'],
];
function posTree(p) {
  const at = POS_ORDER.indexOf(p.pos);
  return {
    html: `<div class="h8-big"><span class="h8-chip h8-${p.pos}">${esc(parsePos(p.s).w)}</span></div>
      <ol class="h8-tree">${STEPS.map(([id, text], k) => `<li class="${k < at ? 'no' : k === at ? 'yes' : 'later'}">${text}
        <span class="h8-ans">${k < at ? 'לא' : k === at ? `כן ← ${esc(posName(id))}` : ''}</span></li>`).join('')}</ol>`,
    caption: 'שואלים את השאלות לפי הסדר, ועוצרים בתשובה הראשונה שהיא ״כן״',
  };
}
const norm = (w) => w.replace(/[ךםןףץ]/g, (c) => ({ ך: 'כ', ם: 'מ', ן: 'נ', ף: 'פ', ץ: 'צ' }[c]));
function familyOf(word) {
  const bare = word.replace(/^ה(?=..)/, '');
  const eq = D.families.find((f) => ['inf', 'act', 'n', 'a', 'v'].some((k) => f[k] && (f[k] === word || f[k] === bare)));
  if (eq) return eq;
  const w = norm(word);
  return D.families.find((f) => {
    let i = 0;
    for (const ch of norm(f.root.replace(/־/g, ''))) { i = w.indexOf(ch, i); if (i < 0) return false; i++; }
    return true;
  });
}
export { familyOf };
function posFamily(p) {
  const w = parsePos(p.s).w, f = familyOf(w) || D.families[0];
  return {
    html: `<p class="h8-root">השורש: <b>${esc(f.root)}</b></p>
      <div class="h8-fam">${POS_ORDER.map((k) => `<div class="h8-fcell h8-${k} ${k === p.pos ? 'on' : ''}"><small>${esc(posName(k))}</small><b>${esc(f[k] || '—')}</b></div>`).join('')}</div>`,
    caption: `מאותו שורש יוצאים חלקי דיבר שונים. ״${esc(w)}״ הוא <b>${esc(posName(p.pos))}</b>`,
  };
}
function posTests(p) {
  const w = parsePos(p.s).w;
  const rows = [
    ['אפשר לשים לפניו ״אתמול״ או ״מחר״, ולשנות גוף', ['v']],
    ['מתחיל ב־ל, ואין לו זמן ולא גוף', ['inf']],
    ['עונה על ״איזה?״ ומתאים לשם עצם', ['a']],
    ['אפשר להוסיף ה׳ ולספור: ״שתי ___״', ['n', 'act']],
    ['שם של פעולה: ״ה___ של…״', ['act']],
  ];
  return {
    html: `<table class="hb-table"><thead><tr><th>הבדיקה</th><th><span class="h8-chip h8-${p.pos}">${esc(w)}</span></th></tr></thead>
      <tbody>${rows.map(([t, ok]) => `<tr class="${ok.includes(p.pos) ? 'on' : ''}"><td>${t}</td><td>${ok.includes(p.pos) ? '✔' : '✘'}</td></tr>`).join('')}</tbody></table>`,
    caption: `הבדיקות שעובדות על ״${esc(w)}״ מראות שהוא <b>${esc(posName(p.pos))}</b>`,
  };
}
function patternOf(w) {
  const s = w.replace(/^ה(?=.{4})/, '');
  if (/^הת.*ות$/.test(s)) return 3;
  if (/^ה..[יו]?.ה$/.test(s) || /^ה.{3}ה$/.test(s)) return 2;
  if (/^.{2}י.ה$/.test(s) || /^.{2}יי.ה$/.test(s) || /ייה$/.test(s)) return 0;
  if (/^.י?.ו.$/.test(s)) return 1;
  return -1;
}
function posPatterns(p) {
  const w = parsePos(p.s).w, k = p.pos === 'act' ? patternOf(w) : -1;
  return {
    html: `<table class="hb-table"><thead><tr><th>משקל</th><th>הבניין של הפועל</th><th>דוגמאות</th></tr></thead>
      <tbody>${D.actPatterns.map((x, j) => `<tr class="${j === k ? 'on' : ''}"><td><b>${esc(x.p)}</b></td><td>${esc(x.binyan)}</td><td>${esc(x.ex)}</td></tr>`).join('')}</tbody></table>`,
    caption: p.pos === 'act' ? `״${esc(w)}״ הוא שם פעולה: הוא קורא בשם לפעולה, ולרוב בנוי באחד מהמשקלים האלה`
      : `שמות פעולה בנויים במשקלים האלה. ״${esc(w)}״ הוא ${esc(posName(p.pos))}, ולא שם פעולה`,
  };
}
function posSentence(p) {
  const { before, w, after } = parsePos(p.s);
  const role = { v: 'מספר מה עושים ומתי', inf: 'שם הפעולה ״הכללי״, בלי זמן: בא אחרי ״קשה, צריך, אפשר, ביקש…״', a: 'מתאר שם עצם שלידו', act: 'קורא בשם לפעולה, כמו שם עצם', n: 'שם של מישהו או משהו' }[p.pos];
  return {
    html: `<p class="h8-line">${esc(before)}<span class="h8-chip h8-${p.pos}">${esc(w)}</span>${esc(after)}</p>
      ${p.note ? `<p class="hb-note">💡 ${esc(p.note)}</p>` : ''}`,
    caption: `במשפט הזה ״${esc(w)}״ ${role}. לכן הוא <b>${esc(posName(p.pos))}</b>`,
  };
}

// ---------- noun phrases ----------
const two = (s) => { const k = s.indexOf(' '); return [s.slice(0, k), s.slice(k + 1)]; };
const hMark = (w) => (w.startsWith('ה') ? `<b class="h8-h">ה</b>${esc(w.slice(1))}` : esc(w));
export const npKindName = (k) => (k === 's' ? 'צירוף סמיכות' : 'צירוף שם ותואר');
function npHe(x) {
  const [h, t] = two(x.def);
  const s = x.k === 's';
  return {
    html: `<div class="h8-flow"><div class="h8-box ${s ? '' : 'on'}"><small>${s ? 'נסמך' : 'שם עצם'}</small><span>${hMark(h)}</span></div>
      <div class="h8-box on"><small>${s ? 'סומך' : 'שם תואר'}</small><span>${hMark(t)}</span></div></div>
      <p class="h8-line">✘ <s>${esc(s ? `ה${x.p}` : `${h} ${t.replace(/^ה/, '')}`)}</s></p>`,
    caption: s ? 'בסמיכות ה׳ הידיעה נכנסת <b>רק לשם השני</b>: בית הספר, לא ״הבית ספר״'
      : 'בשם ותואר ה׳ הידיעה נכנסת <b>לשני החלקים</b>: הילד החכם. ״הילד חכם״ הוא כבר משפט!',
  };
}
function npTest(x) {
  const [h, t] = two(x.p);
  return {
    html: x.k === 's'
      ? `<p class="h8-line">${esc(x.p)} = ${esc(h)} <b class="h8-h">של</b> ${esc(t)}?</p><p class="h8-line">איזה ${esc(h)}? <s>${esc(t)}</s> ✘ (״${esc(t)}״ לא מתאר, הוא שם עצם בפני עצמו)</p>`
      : `<p class="h8-line">איזה ${esc(h)}? <b class="h8-h">${esc(t)}</b> ✔</p><p class="h8-line">${esc(h)} <s>של ${esc(t)}</s> ✘</p>`,
    caption: x.k === 's' ? 'בסמיכות השם השני הוא <b>שם עצם</b>, ואפשר לפתוח עם ״של״ (או ״בשביל, עשוי מ…״)'
      : 'בשם ותואר השני <b>מתאר</b> את הראשון: עונה על ״איזה?״ ומתאים לו בזכר/נקבה ויחיד/רבים',
  };
}
function npPlural(x) {
  const [a1, a2] = two(x.p), [b1, b2] = two(x.pl);
  const ch = (u, v) => (u === v ? esc(v) : `<b class="h8-h">${esc(v)}</b>`);
  return {
    html: `<table class="hb-table"><tbody>
      <tr><td>יחיד</td><td>${esc(x.p)}</td><td>${hMark(two(x.def)[0])} ${hMark(two(x.def)[1])}</td></tr>
      <tr class="on"><td>רבים</td><td>${ch(a1, b1)} ${ch(a2, b2)}</td><td>${hMark(two(x.dpl)[0])} ${hMark(two(x.dpl)[1])}</td></tr></tbody></table>
      ${x.tip ? `<p class="hb-note">💡 ${esc(x.tip)}</p>` : ''}`,
    caption: x.k === 's' ? 'בסמיכות <b>רק השם הראשון</b> עובר לרבים (בית ← בתי). השם השני נשאר כמו שהוא'
      : 'בשם ותואר <b>שני החלקים</b> עוברים לרבים יחד, והתואר הולך לפי המין של שם העצם',
  };
}
const NISMACH = [
  ['־ה ← ־ת', 'שמלה ← שמלת, עוגה ← עוגת', (h) => /ת$/.test(h)],
  ['־ים ← ־י', 'ספרים ← ספרי, חומרים ← חומרי', (h, pl) => /י$/.test(pl)],
  ['־ות ← ־ות', 'תחנות ← תחנות, שעות ← שעות', (h, pl) => /ות$/.test(pl)],
  ['מיוחדים', 'בית ← בית (רבים: בתי), יום ← יום (רבים: ימי)', () => false],
  ['בלי שינוי', 'ספר ← ספר, חדר ← חדר', (h) => !/ת$/.test(h)],
];
function npForms(x) {
  if (x.k !== 's') {
    return {
      html: `<div class="h8-flow">${box('שם עצם', two(x.p)[0])}<span class="h8-sym">+</span>${box('שם תואר', two(x.p)[1], 'on')}</div>`,
      caption: 'בצירוף שם ותואר אין ״צורת נסמך״: שני החלקים בצורה הרגילה, ומתאימים זה לזה',
    };
  }
  const h = two(x.p)[0], pl = two(x.pl)[0];
  const irregular = /^(בית|יום)$/.test(h);
  const row = irregular ? 3 : NISMACH.findIndex(([, , f]) => f(h, pl));
  return {
    html: `<table class="hb-table"><thead><tr><th>השינוי</th><th>דוגמאות</th></tr></thead><tbody>${NISMACH.map(([a, b], j) =>
      `<tr class="${j === row ? 'on' : ''}"><td><b>${a}</b></td><td>${esc(b)}</td></tr>`).join('')}</tbody></table>`,
    caption: `הנסמך (השם הראשון) משנה לפעמים צורה: ${esc(h)} · ${esc(pl)}`,
  };
}

// ---------- question words and levels ----------
export function qwordIn(q) {
  return D.qwords.find((x) => [x.w, x.alt].filter(Boolean).some((w) => q.includes(w)));
}
function qFloors(s) {
  return {
    html: `<div class="h8-floors">${[...D.levels].reverse().map((L) => `<div class="h8-floor ${L.id === s.level ? 'on' : ''}">
      <b>${L.icon} ${esc(L.name)}</b><small>${esc(L.where)}: ${esc(L.desc)}</small></div>`).join('')}</div>`,
    caption: `שלוש קומות של הבנה. השאלה הזאת בקומה של <b>${esc(levelOf(s.level).name)}</b>`,
  };
}
function qWhere(s) {
  const rows = { find: '📄 התשובה כתובה במשפט אחד. מוצאים אותו', interpret: '🧩 מחברים שני משפטים או יותר, ומבינים מה הם אומרים יחד', evaluate: '🧠 הטקסט + מה שאני יודע וחושב' };
  return {
    html: `<div class="h8-lines">${D.levels.map((L) => `<div class="h8-lrow ${L.id === s.level ? 'on' : ''}"><b>${esc(L.where)}</b><span>${rows[L.id]}</span></div>`).join('')}</div>
      <p class="hb-note">מילים שמסמנות את הרמה: ${esc(levelOf(s.level).words)}</p>`,
    caption: 'איפה מחפשים את התשובה: על השורות, בין השורות, או מעבר לשורות',
  };
}
function qDecode(s) {
  const W = s.qw || qwordIn(s.q);
  if (!W) {
    return { html: `<p class="h8-line">${esc(s.q)}</p><p class="hb-note">מילות הרמה: ${esc(levelOf(s.level).words)}</p>`, caption: 'מסמנים את מילת השאלה, ושואלים: מה בדיוק מבקשים ממני?' };
  }
  const word = [W.w, W.alt].filter(Boolean).find((w) => s.q.includes(w)) || W.w;
  const k = s.q.indexOf(word);
  return {
    html: `<p class="h8-line">${k >= 0 ? `${esc(s.q.slice(0, k))}<span class="h8-qw">${esc(word)}</span>${esc(s.q.slice(k + word.length))}` : `<span class="h8-qw">${esc(word)}</span>`}</p>
      <div class="h8-card"><b>${esc(W.w)}${W.alt ? ` / ${esc(W.alt)}` : ''}</b> = ${esc(W.means)}<br><span class="muted">תבנית לתשובה:</span> ${esc(W.tpl)}</div>`,
    caption: 'מסמנים את מילת השאלה, ומפענחים מה היא מבקשת לפני שכותבים',
  };
}
function qSteps(s) {
  const steps = ['קוראים את השאלה ומסמנים את מילת השאלה', `מחליטים באיזו רמה היא: <b>${esc(levelOf(s.level).name)}</b>`,
    'מוצאים בטקסט את הפסקה או המשפטים הנכונים (לפי מספר הפסקה, מילים מהשאלה)', 'עונים במשפט שלם, ובמילים שלכם (חוץ מ״העתיקו״)',
    'בודקים: עניתי על מה ששאלו? אם ביקשו שניים, יש שניים?'];
  return { html: `<ol class="h8-steps">${steps.map((x) => `<li>${x}</li>`).join('')}</ol>`, caption: 'חמישה צעדים לכל שאלה' };
}

export const METHODS = {
  q: [
    { id: 'floors', name: 'שלוש קומות', icon: '🏢', render: qFloors },
    { id: 'where', name: 'איפה התשובה?', icon: '📍', render: qWhere },
    { id: 'decode', name: 'מפענחים את המילה', icon: '🔑', render: qDecode },
    { id: 'steps', name: 'צעד אחר צעד', icon: '👣', render: qSteps },
  ],
  conn: [
    { id: 'ask', name: 'איזו שאלה?', icon: '❓', render: connAsk },
    { id: 'arrow', name: 'שני החלקים', icon: '➡️', render: connArrow },
    { id: 'table', name: 'כל הקבוצות', icon: '📋', render: connTable },
    { id: 'swap', name: 'מחליפים', icon: '🔁', render: connSwap },
  ],
  ref: [
    { id: 'arrow', name: 'חץ אחורה', icon: '↩️', render: refArrow },
    { id: 'swap', name: 'מחליפים', icon: '🔁', render: refSwap },
    { id: 'match', name: 'מה מתאים?', icon: '⚖️', render: refMatch },
    { id: 'kinds', name: 'סוגי מאזכרים', icon: '📋', render: refKinds },
  ],
  pos: [
    { id: 'tree', name: 'שאלות לפי הסדר', icon: '🪜', render: posTree },
    { id: 'family', name: 'משפחת השורש', icon: '🌳', render: posFamily },
    { id: 'tests', name: 'בדיקות', icon: '✅', render: posTests },
    { id: 'patterns', name: 'משקלי שם הפעולה', icon: '🧪', render: posPatterns },
    { id: 'sentence', name: 'במשפט', icon: '📝', render: posSentence },
  ],
  np: [
    { id: 'he', name: 'איפה ה׳ הידיעה?', icon: '🔤', render: npHe },
    { id: 'test', name: 'של או איזה?', icon: '❓', render: npTest },
    { id: 'plural', name: 'יחיד ורבים', icon: '👥', render: npPlural },
    { id: 'forms', name: 'צורת הנסמך', icon: '🔧', render: npForms },
  ],
};
export const vizStart = (topic, id) => Math.max(0, METHODS[topic].findIndex((m) => m.id === id));

export function vizPanel(container, topic, spec, startIndex = 0) {
  const list = METHODS[topic];
  let idx = startIndex % list.length;
  const draw = () => {
    const { html, caption } = list[idx].render(spec);
    container.innerHTML = `
      <div class="viz-tabs">${list.map((m, i) => `<button class="viz-tab ${i === idx ? 'active' : ''}" data-i="${i}">${m.icon} ${m.name}</button>`).join('')}</div>
      <div class="viz-box h8-viz">${html}</div>
      <p class="viz-caption">${caption}</p>
      <button class="btn btn-soft viz-next">🔄 תראו לי בדרך אחרת</button>`;
  };
  container.addEventListener('click', (e) => {
    const tab = e.target.closest('.viz-tab');
    if (tab) { idx = +tab.dataset.i; draw(); } else if (e.target.closest('.viz-next')) { idx = (idx + 1) % list.length; draw(); }
  });
  draw();
  return { set(s) { spec = s; draw(); } };
}
