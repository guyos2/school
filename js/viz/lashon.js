// Hebrew language quiz (Niri): number words, nouns, adjectives, singular/plural, possessive suffixes, gender.
// Language tables and helpers first, then the visualizations. Specs per topic:
//   num  { noun, k, ord? } · pl { noun } · gen { noun } or { pair } · poss { noun, p, many? }
//   adj  { noun, pl, forms } or { toks, i } · noun { word } or { toks, i }
import { esc } from '../ui.js';

// ---------- language ----------
export const G = {
  m: { name: 'זכר', one: 'אחד', cls: 'ls-m' },
  f: { name: 'נקבה', one: 'אחת', cls: 'ls-f' },
};
const UNITS = {
  m: ['', 'אחד', 'שניים', 'שלושה', 'ארבעה', 'חמישה', 'שישה', 'שבעה', 'שמונה', 'תשעה', 'עשרה'],
  f: ['', 'אחת', 'שתיים', 'שלוש', 'ארבע', 'חמש', 'שש', 'שבע', 'שמונה', 'תשע', 'עשר'],
};
const ORD = {
  m: ['', 'ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שביעי', 'שמיני', 'תשיעי', 'עשירי'],
  f: ['', 'ראשונה', 'שנייה', 'שלישית', 'רביעית', 'חמישית', 'שישית', 'שביעית', 'שמינית', 'תשיעית', 'עשירית'],
};
export const SHORT = ['', '', '', 'שלושת', 'ארבעת', 'חמשת', 'ששת', 'שבעת', 'שמונת', 'תשעת', 'עשרת'];

// The number word next to a noun (1 to 19): שני ילדים, שלוש עשרה ילדות.
export function card(k, g) {
  if (k === 2) return g === 'm' ? 'שני' : 'שתי';
  if (k <= 10) return UNITS[g][k];
  const unit = k === 12 ? (g === 'm' ? 'שנים' : 'שתים') : UNITS[g][k - 10];
  return `${unit} ${g === 'm' ? 'עשר' : 'עשרה'}`;
}
export const ordinal = (k, g) => ORD[g][k];
export const counted = (k, n) => (k === 1 ? `${n.w} ${card(1, n.g)}` : `${card(k, n.g)} ${n.pl}`);
export const other = (g) => (g === 'm' ? 'f' : 'm');

// The ten owners: of = the separate word, one / many = endings on a single thing and on several things.
export const PERSONS = [
  { id: 'i', he: 'אני', of: 'שלי', one: 'י', many: 'יי', e: '🙋' },
  { id: 'you', he: 'אתה', of: 'שלך', one: 'ך', many: 'יך', e: '👦' },
  { id: 'youf1', he: 'את', of: 'שלך', one: 'ך', many: 'ייך', e: '👧' },
  { id: 'he', he: 'הוא', of: 'שלו', one: 'ו', many: 'יו', e: '👨' },
  { id: 'she', he: 'היא', of: 'שלה', one: 'ה', many: 'יה', e: '👩' },
  { id: 'we', he: 'אנחנו', of: 'שלנו', one: 'נו', many: 'ינו', e: '👨‍👩‍👧' },
  { id: 'youm', he: 'אתם', of: 'שלכם', one: 'כם', many: 'יכם', e: '👦👦' },
  { id: 'youf', he: 'אתן', of: 'שלכן', one: 'כן', many: 'יכן', e: '👧👧' },
  { id: 'they', he: 'הם', of: 'שלהם', one: 'ם', many: 'יהם', e: '👨👨' },
  { id: 'theyf', he: 'הן', of: 'שלהן', one: 'ן', many: 'יהן', e: '👩👩' },
];
export const person = (id) => PERSONS.find((p) => p.id === id);
export const joined = (n, p, many) => (many ? n.pstem + p.many : n.stem + p.one);
export const apart = (n, p, many) => `ה${many ? n.pl : n.w} ${p.of}`;

// ---------- tagged sentences ----------
export const CATS = {
  n: { name: 'שם עצם', plural: 'שמות עצם', icon: '📦', ask: 'מי? מה?' },
  a: { name: 'שם תואר', plural: 'שמות תואר', icon: '🎨', ask: 'איזה? איזו? אילו?' },
  m: { name: 'שם מספר', plural: 'שמות מספר', icon: '🔢', ask: 'כמה? או: איזה בתור?' },
  v: { name: 'פועל', plural: 'פעלים', icon: '🏃', ask: 'מה עשה?' },
};
export const catOf = (tag) => (tag === 'p' ? 'n' : tag);
export function parse(line) {
  return line.trim().split(/\s+/).map((chunk) => {
    const [, w, tag = '', post] = chunk.match(/^(.+?)(?:\/([npamvx]))?([.,!?:;]*)$/);
    return { w, tag, cat: catOf(tag), post };
  });
}
// The noun an adjective or a number word goes with: before an adjective (or ordinal), after a counting word.
export function nounOf(toks, i) {
  if (toks[i].cat === 'm' && toks[i + 1]?.cat === 'n') return i + 1;
  for (let j = i - 1; j >= 0; j--) if (toks[j].cat === 'n') return j;
  return -1;
}
export const line = (toks, cls = () => '') => `<p class="ls-line">${toks.map((t, i) => {
  const c = cls(t, i);
  return `${c ? `<span class="ls-w ${c}">${esc(t.w)}</span>` : esc(t.w)}${esc(t.post)}`;
}).join(' ')}</p>`;
export const chip = (cls, text) => `<span class="ls-w ${cls}">${esc(text)}</span>`;

// ---------- small pieces ----------
const TABLE = '<svg class="ls-svg" viewBox="0 0 48 40" aria-hidden="true"><rect x="2" y="8" width="44" height="7" rx="2" fill="#b45309"/><path d="M8 15v22M40 15v22" stroke="#92400e" stroke-width="5" stroke-linecap="round"/></svg>';
export const pic = (n) => (n.e === '@table' ? TABLE : n.e);
const pics = (n, k) => `<div class="ls-pics">${Array.from({ length: k }, () => `<span>${pic(n)}</span>`).join('')}</div>`;
const g = (n) => G[n.g];
const steps = (list) => `<ol class="ls-steps">${list.map((s) => `<li>${s}</li>`).join('')}</ol>`;
const table = (head, rows) => `<table class="ls-table"><thead><tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table>`;
const cell = (text, on, cls = '') => `<td class="${cls}${on ? ' on' : ''}">${text}</td>`;
const oneTest = (n) => `<b>${esc(n.w)} ${g(n).one}</b>`;
const hasTrap = (n) => !n.dual && n.pl.endsWith('ות') !== (n.g === 'f');
const adjOf = (n, pl) => (pl ? { m: 'גדולים', f: 'גדולות' } : { m: 'גדול', f: 'גדולה' })[n.g];

// ---------- visualizations ----------
const oneTestViz = {
  name: 'מבחן אחד / אחת', icon: '☝️',
  render: ({ noun: n }) => ({
    html: `<div class="ls-pic-big">${pic(n)}</div><div class="ls-two">
      ${['m', 'f'].map((x) => `<div class="ls-try ${x === n.g ? 'yes' : 'no'}">${esc(n.w)} ${G[x].one}<b>${x === n.g ? '✓' : '✗'}</b></div>`).join('')}</div>`,
    caption: `אומרים ״${oneTest(n)}״, ולכן המין הוא ${chip(g(n).cls, g(n).name)}.`,
  }),
};

const NUM = [
  { name: 'סופרים בציור', icon: '🖼️', render: ({ noun: n, k, ord }) => (ord
    ? { html: `<div class="ls-queue">${Array.from({ length: Math.max(k, 5) }, (_, i) => `<div class="${i + 1 === k ? 'on' : ''}"><span>${pic(n)}</span><small>${i + 1}</small></div>`).join('')}</div>`,
      caption: `זה המקום בתור: ה${esc(n.w)} ה${chip(g(n).cls, ordinal(k, n.g))}.` }
    : { html: pics(n, k), caption: k === 1 ? `${esc(n.w)} ${chip(g(n).cls, card(1, n.g))}` : `${chip(g(n).cls, card(k, n.g))} ${esc(n.pl)}` }) },
  { name: 'שלב אחרי שלב', icon: '🪜', render: ({ noun: n, k, ord }) => ({
    html: steps([`מוצאים את שם העצם: <b>${esc(n.w)}</b>`, `בודקים ביחיד: ${oneTest(n)} ← ${chip(g(n).cls, g(n).name)}`,
      ord ? `השאלה היא ״איזה בתור?״, ולכן צריך מספר סודר ב${g(n).name}` : `השאלה היא ״כמה?״, ולכן צריך מספר מונה ב${g(n).name}`,
      `התשובה: ${ord ? `ה${esc(n.w)} ה${chip(g(n).cls, ordinal(k, n.g))}` : k === 1 ? `${esc(n.w)} ${chip(g(n).cls, card(1, n.g))}` : `${chip(g(n).cls, card(k, n.g))} ${esc(n.pl)}`}`]),
    caption: 'קודם שם העצם, אחר כך המספר.' }) },
  { name: 'טבלת המספרים', icon: '📋', render: ({ noun: n, k, ord }) => {
    const teen = !ord && k > 10;
    const list = teen ? [11, 12, 13, 14, 15, 16, 17, 18, 19] : [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    const word = ord ? ordinal : card;
    return {
      html: table(['', '<span class="ls-w ls-m">זכר</span>', '<span class="ls-w ls-f">נקבה</span>'],
        list.map((i) => `<tr><th>${i}</th>${['m', 'f'].map((x) => cell(word(i, x), i === k && x === n.g, G[x].cls)).join('')}</tr>`)),
      caption: ord ? 'מספר סודר: בנקבה מוסיפים ת׳ (ורק ״ראשונה״ ו״שנייה״ עם ה׳).'
        : teen ? 'מ־11 עד 19: בזכר ״עשר״, בנקבה ״עשרה״.' : 'מ־3 עד 10 זה הפוך ממה שמצפים: דווקא בזכר יש ה׳ בסוף.',
    };
  } },
  { name: 'זכר מול נקבה', icon: '⚖️', render: ({ noun: n, k, ord }) => {
    const pair = { m: n.g === 'm' ? n : { w: 'ילד', pl: 'ילדים', g: 'm', e: '👦' }, f: n.g === 'f' ? n : { w: 'ילדה', pl: 'ילדות', g: 'f', e: '👧' } };
    const text = (x) => (ord ? `ה${pair[x].w} ה${ordinal(k, x)}` : counted(k, pair[x]));
    return {
      html: `<div class="ls-two">${['m', 'f'].map((x) => `<div class="ls-side ${G[x].cls}${x === n.g ? ' on' : ''}"><small>${G[x].name}</small><span class="ls-pic-mid">${pic(pair[x])}</span><b>${esc(text(x))}</b></div>`).join('')}</div>`,
      caption: 'אותו מספר, ושתי צורות. שם העצם מחליט.' };
  } },
];

const WORDS4 = [ // the same root as four kinds of words
  { n: 'אומץ', a: 'אמיץ', v: 'התאמץ' }, { n: 'גובה', a: 'גבוה', v: 'גבה' }, { n: 'ניקיון', a: 'נקי', v: 'ניקה' }, { n: 'מהירות', a: 'מהיר', v: 'מיהר' },
];
const nounInfo = (s) => (s.toks ? { w: s.toks[s.i].w, toks: s.toks } : { w: s.word });
const NOUN = [
  { name: 'שלוש בדיקות', icon: '🔍', render: (s) => {
    const { w } = nounInfo(s);
    return { html: steps(['זה <b>שם</b> של אדם, חיה, מקום, חפץ, רגש או רעיון?', 'הוא עונה על <b>מי?</b> או <b>מה?</b>',
      'אפשר לומר עליו משהו: ״<b>ה... הזה</b>״, ״<b>ה... שלי</b>״, או שזה שם פרטי?']),
    caption: `המילה ${chip('ls-n', w)} עוברת את הבדיקות, ולכן היא שם עצם.` };
  } },
  { name: 'צובעים את המשפט', icon: '🖍️', render: (s) => {
    const toks = s.toks || parse('הילדה/n הקטנה/a ראתה/v שלושה/m כלבים/n בפארק/n.');
    return { html: `${line(toks, (t, i) => (CATS[t.cat] ? `ls-${t.cat}${i === s.i && s.toks ? ' ring' : ''}` : ''))}${legend()}`,
      caption: 'לכל סוג מילה צבע משלו.' };
  } },
  { name: 'קבוצות', icon: '🗂️', render: () => ({
    html: `<div class="ls-groups">${[['🧑 אדם', 'ילדה, רופא, סבתא'], ['🐾 בעל חיים', 'כלב, נמלה, ציפור'], ['📍 מקום', 'חצר, כיתה, פארק'], ['📦 חפץ', 'שולחן, כדור, כוס'],
      ['💭 רגש ורעיון', 'אהבה, פחד, חלום'], ['🏷️ שם פרטי', 'נועה, ירושלים, פסח']].map(([h, t]) => `<div><b>${h}</b><span>${t}</span></div>`).join('')}</div>`,
    caption: 'גם מה שאי אפשר לגעת בו, כמו פחד או חלום, הוא שם עצם.' }) },
  { name: 'משפחת מילים', icon: '👪', render: () => ({
    html: table([chip('ls-n', 'שם עצם'), chip('ls-a', 'שם תואר'), chip('ls-v', 'פועל')], WORDS4.map((r) => `<tr>${cell(r.n)}${cell(r.a)}${cell(r.v)}</tr>`)),
    caption: 'אותו שורש, סוגים שונים. שם העצם הוא <b>השם</b> של הדבר: האומץ של הילד.' }) },
];
export const legend = (cats = ['n', 'a', 'm', 'v']) => `<div class="ls-legend">${cats.map((c) => chip(`ls-${c}`, `${CATS[c].icon} ${CATS[c].name}`)).join('')}</div>`;

const DEFAULT_ADJ = { noun: { w: 'כדור', pl: 'כדורים', g: 'm', e: '⚽' }, pl: false, forms: ['אדום', 'אדומה', 'אדומים', 'אדומות'] };
const adjSpec = (s) => {
  if (s.forms) {
    const k = (s.pl ? 2 : 0) + (s.noun.g === 'f' ? 1 : 0);
    return { ...s, k, nw: s.pl ? s.noun.pl : s.noun.w, aw: s.forms[k] };
  }
  const j = nounOf(s.toks, s.i);
  return { nw: s.toks[j].w, aw: s.toks[s.i].w };
};
const FORM_NAMES = ['זכר, יחיד', 'נקבה, יחידה', 'זכר, רבים', 'נקבה, רבות'];
const ADJ = [
  { name: 'איזה? איזו? אילו?', icon: '❓', render: (s) => {
    const x = adjSpec(s);
    return { html: `${s.noun ? `<div class="ls-pic-big">${pic(s.noun)}</div>` : line(s.toks, (t, i) => (i === s.i ? 'ls-a' : i === nounOf(s.toks, s.i) ? 'ls-n' : ''))}
      <div class="ls-flow">${chip('ls-n', x.nw)}<span class="ls-ask">איזה? איזו? אילו? ←</span>${chip('ls-a', x.aw)}</div>`,
    caption: `המילה ${chip('ls-a', x.aw)} מתארת את ${chip('ls-n', x.nw)}.` };
  } },
  { name: 'טבלת ההתאמה', icon: '📋', render: (s) => {
    const x = s.forms ? adjSpec(s) : adjSpec(DEFAULT_ADJ);
    const f = x.forms;
    return { html: table(['', chip('ls-m', 'זכר'), chip('ls-f', 'נקבה')], [
      `<tr><th>יחיד</th>${cell(f[0], x.k === 0, 'ls-m')}${cell(f[1], x.k === 1, 'ls-f')}</tr>`,
      `<tr><th>רבים</th>${cell(f[2], x.k === 2, 'ls-m')}${cell(f[3], x.k === 3, 'ls-f')}</tr>`]),
    caption: `${s.forms ? '' : 'למשל: '}${esc(x.nw)} ← ${FORM_NAMES[x.k]} ← <b>${esc(x.nw)} ${esc(x.aw)}</b>` };
  } },
  { name: 'שלב אחרי שלב', icon: '🪜', render: (s) => {
    const x = s.forms ? adjSpec(s) : adjSpec(DEFAULT_ADJ);
    const n = x.noun;
    return { html: steps([`שם העצם: <b>${esc(x.nw)}</b>`, `זכר או נקבה? בודקים ביחיד: ${oneTest(n)} ← ${chip(g(n).cls, g(n).name)}`,
      `אחד או כמה? <b>${x.pl ? 'כמה' : 'אחד'}</b>`, `מתאימים: <b>${esc(x.nw)} ${esc(x.aw)}</b>`]),
    caption: x.pl && hasTrap(n) ? `זהירות: ״${esc(n.pl)}״ נשמע כמו ${G[other(n.g)].name}, אבל אומרים ${oneTest(n)}.` : 'שם התואר תמיד מתאים את עצמו לשם העצם.' };
  } },
  { name: 'עם ה׳ ובלי ה׳', icon: '🔑', render: (s) => {
    const x = s.forms ? adjSpec(s) : adjSpec(DEFAULT_ADJ);
    return { html: `<div class="ls-two"><div class="ls-try yes">${esc(x.nw)} ${esc(x.aw)}<b>✓</b></div><div class="ls-try yes"><u>ה</u>${esc(x.nw)} <u>ה</u>${esc(x.aw)}<b>✓</b></div><div class="ls-try no">${esc(x.nw)} ה${esc(x.aw)}<b>✗</b></div></div>`,
      caption: 'בצירוף, ה׳ הידיעה באה על שניהם או על אף אחד. ״ה' + `${esc(x.nw)} ${esc(x.aw)}״ הוא כבר משפט שלם.` };
  } },
];

const PL = [
  { name: 'אחד מול הרבה', icon: '🖼️', render: ({ noun: n }) => ({
    html: `<div class="ls-two"><div class="ls-side ${g(n).cls}"><small>יחיד</small>${pics(n, 1)}<b>${esc(n.w)}</b></div><div class="ls-side ${g(n).cls} on"><small>רבים</small>${pics(n, n.dual ? 2 : 4)}<b>${esc(n.pl)}</b></div></div>`,
    caption: `${esc(n.w)} ← ${esc(n.pl)}` }) },
  { name: 'הסיומת', icon: '🧩', render: ({ noun: n }) => {
    const end = n.dual ? 'יים' : n.pl.slice(-2);
    return { html: `<div class="ls-build"><span class="ls-stem">${esc(n.pl.slice(0, -end.length))}</span><span class="ls-end">${end}</span></div>
      <div class="ls-groups"><div><b>־ים</b><span>בדרך כלל זכר: ספרים, כדורים</span></div><div><b>־ות</b><span>בדרך כלל נקבה: מחברות, עוגות</span></div><div><b>־יים</b><span>זוגות: ידיים, נעליים</span></div></div>`,
    caption: hasTrap(n) ? `⚠️ יוצא דופן: המילה ״${esc(n.w)}״ ב${g(n).name}, ובכל זאת הסיומת היא ־${end}. זוכרים בעל פה.` : `המילה ״${esc(n.w)}״ ב${g(n).name}, והסיומת היא ־${end}.` };
  } },
  { name: 'המין לא משתנה', icon: '🔒', render: ({ noun: n }) => ({
    html: steps([`ביחיד: ${oneTest(n)}, ${esc(n.w)} ${adjOf(n)} ← ${chip(g(n).cls, g(n).name)}`, `ברבים: <b>${esc(n.pl)}</b>`, `עדיין ${chip(g(n).cls, g(n).name)}: <b>${esc(n.pl)} ${adjOf(n, true)}</b>`]),
    caption: 'הסיומת יכולה להטעות, אבל המין של שם העצם תמיד נשאר כמו ביחיד.' }) },
  { name: 'יוצאי דופן', icon: '⚠️', render: ({ noun: n }) => {
    const box = (cls, h, list) => `<div class="${cls}"><b>${h}</b><span>${list.map((w) => (w === n.pl ? `<mark>${w}</mark>` : w)).join(', ')}</span></div>`;
    return { html: `<div class="ls-groups ls-wide">${box('ls-m', 'זכר, אבל עם ־ות', ['שולחנות', 'כיסאות', 'חלונות', 'רחובות', 'לילות', 'קירות', 'עפרונות', 'חלומות', 'מטבעות', 'ארמונות', 'מפתחות', 'סולמות', 'רעיונות'])}
      ${box('ls-f', 'נקבה, אבל עם ־ים', ['ביצים', 'מילים', 'נשים', 'ערים', 'שנים', 'ציפורים', 'אבנים', 'נמלים', 'דבורים'])}</div>`,
    caption: 'שולחנות גדולים, ביצים לבנות.' };
  } },
];

const POSS = [
  { name: 'מפרקים את המילה', icon: '✂️', render: ({ noun: n, p, many }) => {
    const P = person(p);
    return { html: `<div class="ls-pic-big">${pics(n, many ? 3 : 1)}</div>
      <div class="ls-build"><span class="ls-stem">${esc(many ? n.pstem : n.stem)}</span><span class="ls-end">${many ? P.many : P.one}</span></div>
      <div class="ls-eq">=</div><div class="ls-build"><span class="ls-stem">ה${esc(many ? n.pl : n.w)}</span><span class="ls-end">${P.of}</span></div>`,
    caption: `הסיומת ־${many ? P.many : P.one} אומרת <b>${P.of}</b>${n.w.endsWith('ה') && !many ? ', וה־ה של שם העצם הפכה ל־ת' : ''}.` };
  } },
  { name: 'של מי זה?', icon: '👥', render: ({ noun: n, p, many }) => ({
    html: `<div class="ls-owners">${PERSONS.map((P) => `<div class="${P.id === p ? 'on' : ''}"><span>${P.e}</span><small>${P.he}</small><b>${esc(joined(n, P, many))}</b></div>`).join('')}</div>`,
    caption: `${person(p).he} ← ${chip('ls-end', joined(n, person(p), many))}` }) },
  { name: 'טבלת הסיומות', icon: '📋', render: ({ noun: n, p, many }) => ({
    html: table(['מי', 'בשתי מילים', 'במילה אחת'], PERSONS.map((P) => `<tr class="${P.id === p ? 'on' : ''}"><th>${P.he}</th><td>${esc(apart(n, P, many))}</td><td>${esc(many ? n.pstem : n.stem)}<b class="ls-suf">${many ? P.many : P.one}</b></td></tr>`)),
    caption: many ? 'כשיש כמה דברים, יש י׳ לפני הסיומת.' : 'הסיומת באדום מגלה של מי הדבר.' }) },
  { name: 'אחד או כמה?', icon: '🔢', render: ({ noun: n0, p, many }) => {
    const n = n0.pstem ? n0 : { w: 'ספר', pl: 'ספרים', g: 'm', e: '📕', stem: 'ספר', pstem: 'ספר' };
    const P = person(p);
    return { html: `<div class="ls-two">${[false, true].map((x) => `<div class="ls-side${x === !!many ? ' on' : ''}"><small>${x ? 'כמה' : 'אחד'}</small>${pics(n, x ? 3 : 1)}<b>${esc(joined(n, P, x))}</b><span>${esc(apart(n, P, x))}</span></div>`).join('')}</div>`,
      caption: `כמה דברים ← מופיעה י׳ נוספת: ${esc(joined(n, P, true))}.` };
  } },
];

const GEN = [
  { ...oneTestViz, render: (s) => (s.pair ? {
    html: `<div class="ls-two">${[['m', s.pair.m, s.pair.em], ['f', s.pair.f, s.pair.ef]].map(([x, w, e]) => `<div class="ls-side ${G[x].cls}"><small>${G[x].name}</small><span class="ls-pic-mid">${e}</span><b>${esc(w)} ${G[x].one}</b></div>`).join('')}</div>`,
    caption: `${esc(s.pair.m)} ${G.m.one}, ${esc(s.pair.f)} ${G.f.one}.` } : oneTestViz.render(s)) },
  { name: 'משפט שלם', icon: '💬', render: (s) => {
    const row = (w, x) => `<div class="ls-try ${G[x].cls}">${x === 'm' ? 'זה' : 'זאת'} <b>${esc(w)}</b> ${x === 'm' ? 'גדול' : 'גדולה'}</div>`;
    return { html: `<div class="ls-two">${s.pair ? row(s.pair.m, 'm') + row(s.pair.f, 'f') : row(s.noun.w, s.noun.g)}</div>`,
      caption: 'זה + גדול = זכר. זאת + גדולה = נקבה. מה שנשמע נכון הוא התשובה.' };
  } },
  { name: 'סימני הנקבה', icon: '🏷️', render: (s) => {
    const w = s.pair ? s.pair.f : s.noun.w, x = s.pair ? 'f' : s.noun.g;
    const sign = /[הת]$/.test(w);
    return { html: `<div class="ls-groups"><div class="ls-f"><b>־ה</b><span>ילדה, עוגה, רופאה</span></div><div class="ls-f"><b>־ת, ־ית</b><span>זמרת, מחברת, רקדנית</span></div><div class="ls-f"><b>בלי סימן!</b><span>כוס, כף, עיר, ארץ, אבן, ציפור, יד, עין</span></div><div class="ls-m"><b>זכר עם ה׳!</b><span>לילה, אריה</span></div></div>`,
      caption: x === 'f' ? (sign ? `המילה ״${esc(w)}״ מסתיימת באות של נקבה.` : `ל${esc(w)} אין סימן של נקבה, ובכל זאת אומרים ${esc(w)} אחת.`)
        : (sign ? `המילה ״${esc(w)}״ נראית כמו נקבה, אבל אומרים ${esc(w)} אחד.` : `ל${esc(w)} אין סימן של נקבה, ואומרים ${esc(w)} אחד.`) };
  } },
  { name: 'שני סלים', icon: '🧺', render: (s) => {
    const mine = s.pair ? [s.pair.m, s.pair.f] : [s.noun.w];
    const list = { m: ['ספר', 'שולחן', 'לילה', 'רחוב', 'קיר', 'מטבע'], f: ['כוס', 'עיר', 'אבן', 'ציפור', 'יד', 'מחברת'] };
    if (s.pair) { list.m.unshift(s.pair.m); list.f.unshift(s.pair.f); } else if (!list[s.noun.g].includes(s.noun.w)) list[s.noun.g].unshift(s.noun.w);
    return { html: `<div class="ls-two">${['m', 'f'].map((x) => `<div class="ls-side ${G[x].cls}"><small>${G[x].name} (${G[x].one})</small><p>${list[x].map((w) => (mine.includes(w) ? `<mark>${esc(w)}</mark>` : esc(w))).join(' · ')}</p></div>`).join('')}</div>`,
      caption: 'לכל שם עצם יש סל אחד קבוע.' };
  } },
];

export const METHODS = { num: NUM, noun: NOUN, adj: ADJ, pl: PL, poss: POSS, gen: GEN };

// Mount a panel: tabs for the topic's methods. Returns { set(spec) } so the learn page can change the example and keep the tab.
export function lashonViz(container, topic, spec, start = 0) {
  const list = METHODS[topic];
  let idx = start % list.length, cur = spec;
  const draw = () => {
    const { html, caption } = list[idx].render(cur);
    container.innerHTML = `
      <div class="viz-tabs">${list.map((m, i) => `<button class="viz-tab ${i === idx ? 'active' : ''}" data-i="${i}">${m.icon} ${m.name}</button>`).join('')}</div>
      <div class="viz-box ls-viz">${html}</div>
      <p class="viz-caption">${caption}</p>
      <button class="btn btn-soft viz-next">🔄 תראו לי בדרך אחרת</button>`;
  };
  container.addEventListener('click', (e) => {
    const tab = e.target.closest('.viz-tab');
    if (tab) { idx = +tab.dataset.i; draw(); } else if (e.target.closest('.viz-next')) { idx = (idx + 1) % list.length; draw(); }
  });
  draw();
  return { set(s) { cur = s; draw(); } };
}
