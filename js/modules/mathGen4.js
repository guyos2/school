// Question generators for Hillel's grade-4 math test (unit 2026-12-30-math.json): the 15 subjects of the teachers' list.
// Merged into GEN by mathGen.js; same question shape, plus `ex`: the exercise itself, shown big under the text.
// A part of kind 'order' = tap the numbers in order ({ options, ans, desc }).
import { fmt } from '../viz/math.js';
import { shuffle, pick } from '../ui.js';
import { words, numberWords, PLACES, thePlace, missingFits, composeValue, composeText, digitsAnswer } from '../viz/numbers.js';
import { reduce, joinTok, whyStep, ltrValue, zeroRule, ROUND_NAME, POLY, VERT, SHAPES, relation, pairs, sideNm, allDiags, diagFrom } from '../viz/math4.js';

const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const num = (label, q, ans, unit = '', o = {}) => ({ label, q, kind: 'num', ans, unit, ...o });
const choice = (q, options, ans = options[0], o = {}) => ({ q, kind: 'choice', options: shuffle([...new Set(options)]), ans, ...o });
const NIS = 'ש"ח';
const digs = (n) => String(n).split('').reverse().map(Number);
// a number with `len` digits, sometimes with zeros inside
const big = (len = pick([5, 6, 6])) => { let n = String(rnd(1, 9)); for (let i = 1; i < len; i++) n += Math.random() < 0.25 ? 0 : rnd(1, 9); return +n; };
// a number whose digits are all different (so "the digit 7" is one digit)
const distinct = (len = pick([5, 6])) => { const d = shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]); if (d[0] === 0) [d[0], d[1]] = [d[1], d[0]]; return +d.slice(0, len).join(''); };
const until = (make, ok) => { for (let i = 0; i < 5000; i++) { const x = make(); if (ok(x)) return x; } throw new Error('no numbers fit'); };
const terms = (n) => digs(n).map((d, p) => d * 10 ** p).filter(Boolean).reverse();
const plus = (list) => list.map((x) => fmt(x)).join(' + ');
const rel = (a, b) => (a < b ? '<' : a > b ? '>' : '=');
const SIGNS = ['>', '<', '='];
const sign = (a, b, q = 'איזה סימן מתאים במקום ה-□?') => ({ q, kind: 'choice', options: SIGNS, ans: rel(a, b) });
const isTens = (n) => n >= 10 && n % 10 === 0;

export const TOPICS4 = {
  rep4: { title: 'ייצוגים שונים של מספרים', icon: '🔢' },
  pv4: { title: 'ערך הספרה במספר', icon: '🏠' },
  cmp4: { title: 'השוואה בין מספרים', icon: '⚖️' },
  ord4: { title: 'סדר עולה ויורד', icon: '📶' },
  round4: { title: 'עיגול מספרים', icon: '🎯' },
  addsub4: { title: 'חיבור וחיסור עם המרה', icon: '🧮' },
  ops4: { title: 'סדר פעולות החשבון', icon: '🚦' },
  word4: { title: 'בעיות מילוליות', icon: '📝' },
  chart4: { title: 'דיאגרמות', icon: '📊' },
  table4: { title: 'כפל וחילוק: לוח הכפל', icon: '✖️' },
  tens4: { title: 'כפל וחילוק בעשרות שלמות', icon: '🔟' },
  zero4: { title: 'תכונות האפס והאחד', icon: '0️⃣' },
  mdword4: { title: 'בעיות בכפל וחילוק', icon: '🍪' },
  diag4: { title: 'אלכסונים במצולעים', icon: '🔷' },
  sides4: { title: 'צלעות מקבילות ומאונכות', icon: '📐' },
};

// ---------- helpers per topic ----------
const placeOf = (n, d) => digs(n).indexOf(d);
function addSteps(a, b) {
  const A = digs(a), B = digs(b), out = [`כותבים זה מתחת לזה: אחדות מתחת לאחדות, ומתחילים מימין.`]; let c = 0;
  for (let p = 0; p < Math.max(A.length, B.length); p++) {
    const t = [A[p] ?? 0, B[p] ?? 0].concat(c ? [c] : []), s = t.reduce((x, y) => x + y, 0);
    out.push(`${PLACES[p]}: $${t.join(' + ')} = ${s}$${s > 9 ? `. כותבים ${s % 10} ומעבירים 1.` : ''}`); c = s > 9 ? 1 : 0;
  }
  return [...out, `$${fmt(a)} + ${fmt(b)} = ${fmt(a + b)}$`];
}
function subSteps(a, b) {
  const A = digs(a), B = digs(b), out = [`כותבים את המספר הגדול למעלה, אחדות מתחת לאחדות, ומתחילים מימין.`];
  for (let p = 0; p < A.length; p++) {
    let note = ''; const d = B[p] ?? 0;
    if (A[p] < d) { let j = p + 1; while (A[j] === 0) { A[j] = 9; j++; } A[j]--; A[p] += 10; note = `${j > p + 1 ? 'יש 0 בדרך, ולכן ' : ''}פורטים 1 מ${thePlace(j)}: `; }
    if (d || p < B.length) out.push(`${PLACES[p]}: ${note}$${A[p]} − ${d} = ${A[p] - d}$`);
  }
  const rest = A.slice(B.length).reverse().join('').replace(/^0+/, '');
  if (rest) out.push(`משמאל אין מה לחסר, אז מורידים למטה: $${rest}$`);
  return [...out, `$${fmt(a)} − ${fmt(b)} = ${fmt(a - b)}$`, `בודקים בחיבור: $${fmt(a - b)} + ${fmt(b)} = ${fmt(a)}$ ✓`];
}
const column = (op, a, b, text = 'פתרו במאונך (כדאי על דף):') => ({ text, ex: `${fmt(a)} ${op === 'add' ? '+' : '−'} ${fmt(b)} = □`, fig: { t: 'ncolq', op, a, b },
  parts: [num('', '', op === 'add' ? a + b : a - b)], steps: op === 'add' ? addSteps(a, b) : subSteps(a, b), viz: { t: 'ncol', op, a, b } });
const carries = (a, b) => { const A = digs(a), B = digs(b); let c = 0, k = 0; for (let p = 0; p < Math.max(A.length, B.length); p++) { c = (A[p] ?? 0) + (B[p] ?? 0) + c > 9 ? 1 : 0; k += c; } return k; };
const borrows = (a, b) => { const A = digs(a), B = digs(b); let c = 0, k = 0; for (let p = 0; p < A.length; p++) { c = A[p] - c < (B[p] ?? 0) ? 1 : 0; k += c; } return k; };

const opsSteps = (e) => { const { steps, value } = reduce(e); return [...steps.map((s, i) => `${whyStep(s)}: $${fmt(s.a)} ${s.op} ${fmt(s.b)} = ${fmt(s.val)}$${steps[i + 1] ? `. נשאר $${joinTok(steps[i + 1].tokens)}$` : ''}`), `התשובה: $${fmt(value)}$`]; };
const okEx = (e) => { const { steps, value } = reduce(e); return steps.every((s) => Number.isInteger(s.val) && s.val >= 0 && !(s.op === ':' && s.b === 0)) && value <= 1000; };
const calcQ = (e, text = 'חשבו לפי סדר פעולות החשבון:') => ({ text, ex: `${e} = □`, parts: [num('', '', reduce(e).value)], steps: opsSteps(e), viz: { t: 'ops4', e } });
const fromT = (list, ok = () => true) => until(() => pick(list)(), (e) => okEx(e) && ok(e));
const T9 = () => rnd(2, 9);
const divEx = () => { const d = T9(), q = T9(); return `${d * q} : ${d}`; };

const story = (s, q) => ({ text: s.text, parts: q || [num('', '', s.ans, s.unit)], steps: s.steps, viz: { t: 'story4', ...s.viz } });

// ---------- charts ----------
const BARS = [
  { title: 'ספרים שנקראו בכל כיתה', unit: 'ספרים', cats: ["ד'1", "ד'2", "ד'3", "ד'4"], step: 10, most: 'באיזו כיתה קראו הכי הרבה ספרים?', least: 'באיזו כיתה קראו הכי מעט ספרים?', how: (c) => `כמה ספרים קראו בכיתה ${c}?`, diff: (a, b) => `בכמה ספרים קראו יותר בכיתה ${a} מאשר בכיתה ${b}?`, all: 'כמה ספרים קראו בכל הכיתות יחד?', per: 10, sym: '📘' },
  { title: 'מבקרים בגן החיות', unit: 'מבקרים', cats: ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי'], step: 100, most: 'באיזה יום היו הכי הרבה מבקרים?', least: 'באיזה יום היו הכי מעט מבקרים?', how: (c) => `כמה מבקרים היו ביום ${c}?`, diff: (a, b) => `בכמה מבקרים היו יותר ביום ${a} מאשר ביום ${b}?`, all: 'כמה מבקרים היו בכל הימים יחד?', per: 100, sym: '🙂' },
  { title: 'חיות המחמד של תלמידי השכבה', unit: 'תלמידים', cats: ['כלב', 'חתול', 'דג', 'ארנב'], step: 4, most: 'איזו חיה יש להכי הרבה תלמידים?', least: 'איזו חיה יש להכי מעט תלמידים?', how: (c) => `לכמה תלמידים יש ${c}?`, diff: (a, b) => `בכמה גדול מספר התלמידים שיש להם ${a} ממספר התלמידים שיש להם ${b}?`, all: 'כמה תלמידים מופיעים בתרשים בסך הכול? (לכל אחד חיה אחת)', per: 4, sym: '🐾' },
  { title: 'פירות שנמכרו בשוק (ק"ג)', unit: 'ק"ג', cats: ['תפוחים', 'בננות', 'תפוזים', 'ענבים'], step: 20, most: 'איזה פרי נמכר הכי הרבה?', least: 'איזה פרי נמכר הכי מעט?', how: (c) => `כמה ק"ג ${c} נמכרו?`, diff: (a, b) => `בכמה ק"ג נמכרו יותר ${a} מאשר ${b}?`, all: 'כמה ק"ג פירות נמכרו בסך הכול?', per: 20, sym: '🧺' },
];
function chartData(o, kind = 'bar') {
  const C = BARS[o.c ?? rnd(0, BARS.length - 1)];
  const vals = o.v || until(() => C.cats.map(() => rnd(2, 14)), (v) => new Set(v).size === v.length && v.some((x) => x % 2)).map((x) => (x * C.step) / 2);
  const top = Math.max(...vals), max = Math.ceil(top / C.step + 0.01) * C.step;
  return { C, vals, spec: { kind, title: C.title, unit: C.unit, step: C.step, max, per: C.per, sym: C.sym, cats: C.cats.map((n, i) => ({ n, v: vals[i] })) } };
}
const chartQ = (spec, hl, rest) => ({ fig: { t: 'chart4q', ...spec }, viz: { t: 'chart4', ...spec, hl }, ...rest });
const twoOf = (vals) => until(() => [rnd(0, vals.length - 1), rnd(0, vals.length - 1)], ([i, j]) => vals[i] > vals[j]);

export const GEN4 = {
  // ================= 1. representations =================
  'g4-words': { topic: 'rep4', name: 'ממילים לספרות', make: (o = {}) => {
    const n = o.n ?? (Math.random() < 0.08 ? 1000000 : big()), g = numberWords(n).groups;
    return { text: `כתבו בספרות את המספר: ${words(n)}`, parts: [num('', '', n)],
      steps: n === 1e6 ? ['מיליון הוא 1 ואחריו שישה אפסים.', `$${fmt(n)}$`] : [`המילה "אלף" (או "אלפים") היא הפסיק. לפניה: ${g.find((x) => x.cls === 1).text}, כלומר $${Math.floor(n / 1000)}$ אלפים.`, `אחרי הפסיק חייבות להיות בדיוק 3 ספרות: $${String(n % 1000).padStart(3, '0')}$${n % 1000 < 100 ? ' (משלימים באפסים)' : ''}`, `$${fmt(n)}$`],
      viz: { t: 'nnum', n }, vstart: 2 };
  } },
  'g4-read': { topic: 'rep4', name: 'מספרות למילים', make: (o = {}) => {
    const n = o.n ?? until(() => big(), (x) => x % 1000 >= 10 && x % 1000 % 10 && Math.floor(x / 1000) % 10);
    const k = Math.floor(n / 1000), u = n % 1000, sw = (x) => +String(x).split('').reverse().join('');
    const opts = [n, k * 100 + (u % 100), sw(k) * 1000 + u, k * 1000 + sw(u), k * 1000 + ((u + 100) % 1000), (k + 10) * 1000 + u].filter((x, i, a) => x >= 1000 && x <= 1e6 && a.indexOf(x) === i).slice(0, 4);
    return { text: 'איך קוראים את המספר?', ex: fmt(n), parts: [choice('', opts.map(words))],
      steps: [`קוראים קודם את מה שלפני הפסיק, עם המילה "אלף": $${k}$ אלף.`, `ואחר כך את שלוש הספרות שאחרי הפסיק: $${String(u).padStart(3, '0')}$`, words(n)], viz: { t: 'nnum', n }, vstart: 2 };
  } },
  'g4-exp': { topic: 'rep4', name: 'מפירוק למספר', make: (o = {}) => {
    const n = o.n ?? until(() => big(), (x) => terms(x).length >= 3), t = o.mix === false ? terms(n) : shuffle(terms(n));
    return { text: 'איזה מספר מתקבל?', ex: `${plus(t)} = □`, parts: [num('', '', n)],
      steps: [`מסדרים מהגדול לקטן: $${plus(terms(n))}$`, `כל חלק נכנס לעמודה שלו.${digs(n).includes(0) ? ' בעמודה שאין בה כלום כותבים 0.' : ''}`, `$${fmt(n)}$`], viz: { t: 'nnum', n }, vstart: 1 };
  } },
  'g4-exgap': { topic: 'rep4', name: 'החלק החסר בפירוק', make: (o = {}) => {
    const n = o.n ?? until(() => big(), (x) => terms(x).length >= 3), t = terms(n), i = o.i ?? rnd(0, t.length - 1), ans = t[i], p = String(ans).length - 1;
    return { text: 'מה חסר בפירוק?', ex: `${fmt(n)} = ${t.map((x, k) => (k === i ? '□' : fmt(x))).join(' + ')}`, parts: [num('', '', ans)],
      steps: ['עוברים ספרה אחרי ספרה ובודקים איזה חלק כבר כתוב.', `חסרה ספרת ${thePlace(p)}: $${digs(n)[p]}$`, `הערך שלה הוא $${fmt(ans)}$`], viz: { t: 'nnum', n, hl: p }, vstart: 1 };
  } },
  'g4-units': { topic: 'rep4', name: 'כמה אלפים, מאות ועשרות', make: (o = {}) => {
    const parts = o.parts || pick([() => [[rnd(11, 98), 3], [rnd(2, 9), 2]], () => [[rnd(11, 98), 3], [rnd(11, 99), 0]], () => [[rnd(12, 98), 2], [rnd(2, 9), 1]], () => [[rnd(101, 980), 3], [rnd(2, 9), 1]], () => [[rnd(21, 99), 3], [rnd(2, 9), 2], [rnd(2, 9), 0]]])();
    const v = composeValue(parts);
    return { text: `איזה מספר זה: ${composeText(parts)}?`, parts: [num('', '', v)],
      steps: [...parts.map(([c, p]) => `$${c}$ ${PLACES[p]}: $${c} × ${fmt(10 ** p)} = ${fmt(c * 10 ** p)}$`), `מחברים: $${plus(parts.map(([c, p]) => c * 10 ** p))} = ${fmt(v)}$`], viz: { t: 'ncomp', parts }, vstart: 1 };
  } },
  'g4-line': { topic: 'rep4', name: 'מספר על ציר המספרים', make: (o = {}) => {
    const parts = o.parts ?? pick([4, 5, 10]), step = o.step ?? pick([50, 100, 500, 1000, 2000, 10000].filter((s) => parts !== 4 || s !== 2000)), lo = o.lo ?? step * parts * rnd(1, Math.min(9, Math.floor(1e6 / (step * parts)) - 1)), k = o.k ?? rnd(1, parts - 1), v = lo + k * step;
    const s = { lo, step, parts, v };
    return { text: 'איזה מספר מסומן בנקודה האדומה על הציר?', fig: { t: 'nlineq', ...s }, parts: [num('', '', v)],
      steps: [`מקצה לקצה: $${fmt(lo + step * parts)} − ${fmt(lo)} = ${fmt(step * parts)}$`, `יש $${parts}$ רווחים, ולכן כל רווח הוא $${fmt(step * parts)} : ${parts} = ${fmt(step)}$`, `קופצים ${k === 1 ? 'רווח אחד' : `$${k}$ רווחים`} מ-$${fmt(lo)}$ ומגיעים ל-$${fmt(v)}$`], viz: { t: 'nline', ...s }, vstart: 1 };
  } },
  'g4-same': { topic: 'rep4', name: 'איזה ייצוג לא מתאים', make: (o = {}) => {
    const h = o.h ?? until(() => rnd(112, 989), (x) => x % 10 && Math.floor(x / 10) % 10), n = h * 100, k = Math.floor(h / 10), r = h % 10, bad = pick([`$${h}$ עשרות`, `$${k}$ אלפים ו-$${r}$ עשרות`, `$${fmt(k * 1000)} + ${r}$`]);
    return { text: `שלושה מהייצוגים שווים ל-$${fmt(n)}$. איזה ייצוג לא שווה לו?`, parts: [choice('', [bad, `$${h}$ מאות`, `$${k}$ אלפים ו-$${r}$ מאות`, `$${plus(terms(n))}$`])],
      steps: [`$${h}$ מאות הן $${h} × 100 = ${fmt(n)}$ ✓`, `$${k}$ אלפים ו-$${r}$ מאות הם $${fmt(k * 1000)} + ${r * 100} = ${fmt(n)}$ ✓`, `הייצוג שלא מתאים: ${bad}`], viz: { t: 'ncomp', parts: [[k, 3], [r, 2]] }, vstart: 1 };
  } },

  // ================= 2. value of a digit =================
  'g4-val': { topic: 'pv4', name: 'ערך הספרה', make: (o = {}) => {
    const n = o.n ?? distinct(), d = o.d ?? pick(digs(n).filter(Boolean)), p = placeOf(n, d);
    return { text: `מה הערך של הספרה $${d}$ במספר?`, ex: fmt(n), parts: [num('', '', d * 10 ** p)],
      steps: ['סופרים עמודות מימין: אחדות, עשרות, מאות, אלפים, עשרות אלפים, מאות אלפים.', `הספרה $${d}$ נמצאת בעמודת ${thePlace(p)}.`, `הערך שלה: $${d} × ${fmt(10 ** p)} = ${fmt(d * 10 ** p)}$`], viz: { t: 'nnum', n, hl: p } };
  } },
  'g4-digit': { topic: 'pv4', name: 'איזו ספרה נמצאת בעמודה', make: (o = {}) => {
    const n = o.n ?? distinct(6), p = o.p ?? rnd(0, 5);
    return { text: `איזו ספרה היא ספרת ${thePlace(p)}?`, ex: fmt(n), parts: [num('', '', digs(n)[p])],
      steps: ['סופרים עמודות מימין: אחדות, עשרות, מאות (פסיק), אלפים, עשרות אלפים, מאות אלפים.', `ספרת ${thePlace(p)} היא $${digs(n)[p]}$`], viz: { t: 'nnum', n, hl: p } };
  } },
  'g4-which': { topic: 'pv4', name: 'באיזה מספר הערך הוא…', make: (o = {}) => {
    const d = o.d ?? rnd(2, 9), p = o.p ?? rnd(2, 5);
    const mk = (pl) => until(() => distinct(6), (x) => placeOf(x, d) === pl), ps = [p, ...shuffle([1, 2, 3, 4, 5].filter((x) => x !== p)).slice(0, 3)], ns = ps.map(mk);
    return { text: `באיזה מספר הערך של הספרה $${d}$ הוא $${fmt(d * 10 ** p)}$?`, parts: [choice('', ns.map((x) => `$${fmt(x)}$`))],
      steps: [`$${fmt(d * 10 ** p)}$ פירושו שהספרה $${d}$ בעמודת ${thePlace(p)}.`, `זה קורה במספר $${fmt(ns[0])}$`], viz: { t: 'nnum', n: ns[0], hl: p } };
  } },
  'g4-change': { topic: 'pv4', name: 'מחליפים ספרה', make: (o = {}) => {
    const n = o.n ?? distinct(), p = o.p ?? until(() => rnd(1, digs(n).length - 1), (x) => digs(n)[x] >= 1 && digs(n)[x] <= 7), d = digs(n)[p], e = o.e ?? rnd(d + 1, 9), diff = (e - d) * 10 ** p;
    return { text: `במספר $${fmt(n)}$ מחליפים את הספרה $${d}$ בספרה $${e}$. בכמה גדל המספר?`, parts: [num('', '', diff)],
      steps: [`הספרה $${d}$ בעמודת ${thePlace(p)}, והערך שלה $${fmt(d * 10 ** p)}$`, `אחרי ההחלפה הערך הוא $${fmt(e * 10 ** p)}$`, `ההפרש: $${fmt(e * 10 ** p)} − ${fmt(d * 10 ** p)} = ${fmt(diff)}$`], viz: { t: 'nnum', n, hl: p }, vstart: 1 };
  } },
  'g4-more': { topic: 'pv4', name: 'גדול ב-1,000, קטן ב-10,000', make: (o = {}) => {
    const s = o.s ?? pick([1, -1]), k = o.k ?? 10 ** rnd(2, 4), n = o.n ?? until(() => big(), (x) => x + s * k > 1000 && x + s * k < 1e6 && (Math.random() < 0.5 || (s > 0 ? digs(x)[String(k).length - 1] === 9 : digs(x)[String(k).length - 1] === 0)));
    const r = n + s * k, p = String(k).length - 1, d = digs(n)[p], edge = s > 0 ? d === 9 : d === 0;
    return { text: `איזה מספר ${s > 0 ? 'גדול' : 'קטן'} ב-$${fmt(k)}$ מהמספר $${fmt(n)}$?`, parts: [num('', '', r)],
      steps: [`$${fmt(k)}$ משנה את ספרת ${thePlace(p)}, שהיא $${d}$.`, edge ? `$${d}$ ${s > 0 ? 'ועוד 1 זה 10, ולכן כותבים 0 ומעבירים 1 שמאלה' : 'פחות 1 אי אפשר, ולכן פורטים מהעמודה שמשמאל'}.` : `$${d}$ ${s > 0 ? 'ועוד 1 זה' : 'פחות 1 זה'} $${d + s}$, וכל השאר לא משתנה.`, `$${fmt(n)} ${s > 0 ? '+' : '−'} ${fmt(k)} = ${fmt(r)}$`], viz: { t: 'ncol', op: s > 0 ? 'add' : 'sub', a: n, b: k } };
  } },
  'g4-times': { topic: 'pv4', name: 'אותה ספרה, פי כמה?', make: (o = {}) => {
    const d = o.d ?? rnd(2, 9), hi = o.hi ?? rnd(3, 5), gap = o.gap ?? rnd(1, 2), n = o.n ?? (() => { const r = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9].filter((x) => x !== d)).slice(0, 6); r[5 - hi] = d; r[5 - hi + gap] = d; return +r.join(''); })();
    const lo = hi - gap;
    return { text: `במספר $${fmt(n)}$ הספרה $${d}$ מופיעה פעמיים. פי כמה גדול הערך של ה-$${d}$ השמאלית מהערך של ה-$${d}$ הימנית?`, parts: [num('', 'פי', 10 ** gap)],
      steps: [`ה-$${d}$ השמאלית שווה $${fmt(d * 10 ** hi)}$, והימנית שווה $${fmt(d * 10 ** lo)}$`, 'כל צעד של עמודה אחת שמאלה הוא פי 10.', `${gap === 1 ? 'צעד אחד' : 'שני צעדים'}: פי $${10 ** gap}$`], viz: { t: 'nnum', n, hl: hi }, vstart: 1 };
  } },

  // ================= 3. comparing =================
  'g4-cmp': { topic: 'cmp4', name: 'גדול, קטן או שווה', make: (o = {}) => {
    let { a, b } = o;
    if (a == null) { a = big(); b = pick([() => { const d = digs(a), i = rnd(0, d.length - 2); [d[i], d[i + 1]] = [d[i + 1], d[i]]; return +d.reverse().join(''); }, () => a + pick([-1, 1]) * 10 ** rnd(0, 4), () => Math.floor(a / 10)])(); if (String(b).length < 4 || b < 1000) b = a + 100; if (Math.random() < 0.5) [a, b] = [b, a]; }
    const A = String(a), B = String(b), i = [...A].findIndex((c, k) => c !== B[k]);
    return { text: 'השוו בין המספרים:', ex: `${fmt(a)} □ ${fmt(b)}`, parts: [sign(a, b)],
      steps: [A.length !== B.length ? `סופרים ספרות: ל-$${fmt(a)}$ יש $${A.length}$ ספרות, ול-$${fmt(b)}$ יש $${B.length}$. יותר ספרות = מספר גדול יותר.` : a === b ? 'כל הספרות שוות.' : `אותו מספר ספרות. עוברים משמאל לימין עד ההבדל הראשון: ספרת ${thePlace(A.length - 1 - i)}, $${A[i]}$ מול $${B[i]}$.`, `$${fmt(a)} ${rel(a, b)} ${fmt(b)}$`], viz: { t: 'ncmp', a, b } };
  } },
  'g4-cmpexp': { topic: 'cmp4', name: 'משווים ייצוגים שונים', make: (o = {}) => {
    let { L, R, a, b } = o;
    if (!L) {
      const k = rnd(12, 98), h = rnd(1, 9);
      [L, a, R, b] = pick([() => [`${k * 10 + h} מאות`, (k * 10 + h) * 100, `$${fmt(k * 1000 + h * 10)}$`, k * 1000 + h * 10], () => [`$${fmt(k * 1000)} + ${h * 100}$`, k * 1000 + h * 100, `${k * 10 + h} מאות`, (k * 10 + h) * 100],
        () => [`${k} אלפים ו-${h} עשרות`, k * 1000 + h * 10, `${k} אלפים ו-${h} מאות`, k * 1000 + h * 100], () => [`${k * 10} עשרות`, k * 100, `$${fmt(k * 1000)}$`, k * 1000], () => [`$${fmt(k * 1000)} − 1$`, k * 1000 - 1, `$${fmt((k - 1) * 1000)} + 999$`, (k - 1) * 1000 + 999]])();
    }
    return { text: 'איזה משפט נכון?', parts: [choice('', ['גדול מ-', 'קטן מ-', 'שווה ל-'].map((w) => `${L} ${w}${R}`), `${L} ${{ '>': 'גדול מ-', '<': 'קטן מ-', '=': 'שווה ל-' }[rel(a, b)]}${R}`)],
      steps: [`קודם כותבים כל ייצוג כמספר רגיל. ${L} זה $${fmt(a)}$`, ...(R === `$${fmt(b)}$` ? [] : [`${R} זה $${fmt(b)}$`]), `$${fmt(a)} ${rel(a, b)} ${fmt(b)}$`], viz: { t: 'ncmp', a, b } };
  } },
  'g4-gap': { topic: 'cmp4', name: 'ספרה חסרה', make: (o = {}) => {
    const s = o.a ? o : until(() => { const b = big(5), d = digs(b).reverse(), i = rnd(0, 3), t = d.slice(); t[i] = '_'; for (let j = i + 1; j < 5; j++) t[j] = rnd(0, 9); return { a: t.join(''), rel: pick(['<', '>']), b: String(b), goal: pick(['max', 'min']) }; }, (x) => { const f = missingFits(x); return f.length >= 2 && f.length <= 8; });
    const f = missingFits(s), ans = s.goal === 'max' ? f.at(-1) : f[0];
    const show = (x) => fmt(+String(x).replace('_', '1')).split('').map((c, i, arr) => { const pos = arr.slice(0, i).filter((y) => y !== ',').length; return c !== ',' && String(x)[pos] === '_' ? '□' : c; }).join('');
    return { text: `מה הספרה ה${s.goal === 'max' ? 'גדולה' : 'קטנה'} ביותר שאפשר לכתוב במקום ה-□?`, ex: `${show(s.a)} ${s.rel} ${show(s.b)}`, parts: [num('', '', ans)],
      steps: ['משווים משמאל לימין, ובודקים מה קורה בעמודה של ה-□.', `מנסים ספרות: מתאימות $${f.join(', ')}$`, `ה${s.goal === 'max' ? 'גדולה' : 'קטנה'} ביותר היא $${ans}$`], viz: { t: 'nmiss', a: s.a, rel: s.rel, b: s.b } };
  } },
  'g4-between': { topic: 'cmp4', name: 'מספר שנמצא בין שניים', make: (o = {}) => {
    const lo = o.lo ?? big(), w = o.w ?? pick([10, 100, 1000]), hi = lo + w, m = o.m ?? lo + rnd(1, w - 1);
    const no = until(() => shuffle([lo - rnd(1, w), hi + rnd(1, w), lo + 10 * w, hi + w * 2, lo - 10 * w]).slice(0, 3), (x) => x.every((y) => y > 0) && new Set(x).size === 3);
    return { text: `איזה מספר נמצא בין $${fmt(lo)}$ ל-$${fmt(hi)}$?`, parts: [choice('', [m, ...no].map((x) => `$${fmt(x)}$`))],
      steps: [`המספר צריך להיות גדול מ-$${fmt(lo)}$ וגם קטן מ-$${fmt(hi)}$`, `$${fmt(lo)} < ${fmt(m)} < ${fmt(hi)}$`], viz: { t: 'nord', list: [lo, m, hi] } };
  } },

  // ================= 4. ordering =================
  'g4-up': { topic: 'ord4', name: 'סדר עולה', make: (o = {}) => orderQ(o.list, false) },
  'g4-down': { topic: 'ord4', name: 'סדר יורד', make: (o = {}) => orderQ(o.list, true) },
  'g4-seq': { topic: 'ord4', name: 'ממשיכים סדרה', make: (o = {}) => {
    const d = o.d ?? pick([10, 100, 250, 500, 1000, 5000, 10000]) * pick([1, -1]), a = o.a ?? (d > 0 ? rnd(5, 400) * 500 : rnd(200, 900) * 500) + (Math.abs(d) < 500 ? 900 : 0), s = [0, 1, 2, 3, 4].map((i) => a + i * d);
    return { text: `הסדרה ממשיכה באותה קפיצה. כתבו את שני המספרים הבאים:`, ex: `${s.slice(0, 3).map(fmt).join(' , ')} , □ , □`, parts: [num('', 'המספר הבא', s[3]), num('', 'ואחריו', s[4])],
      steps: [`מוצאים את הקפיצה: $${fmt(Math.max(s[0], s[1]))} − ${fmt(Math.min(s[0], s[1]))} = ${fmt(Math.abs(d))}$. הסדרה ${d > 0 ? 'עולה' : 'יורדת'}.`, `$${fmt(s[2])} ${d > 0 ? '+' : '−'} ${fmt(Math.abs(d))} = ${fmt(s[3])}$`, `$${fmt(s[3])} ${d > 0 ? '+' : '−'} ${fmt(Math.abs(d))} = ${fmt(s[4])}$`], viz: { t: 'nord', list: s, desc: d < 0 } };
  } },
  'g4-nb': { topic: 'ord4', name: 'המספר הקודם והמספר העוקב', make: (o = {}) => {
    const n = o.n ?? pick([() => rnd(11, 99) * 1000, () => rnd(101, 999) * 1000 - 1, () => rnd(101, 9999) * 100, () => big()])();
    return { text: `מה המספר הקודם ומה המספר העוקב של $${fmt(n)}$?`, parts: [num('', 'הקודם (קטן ב-1)', n - 1), num('', 'העוקב (גדול ב-1)', n + 1)],
      steps: ['קודם = פחות 1. עוקב = ועוד 1.', `$${fmt(n)} − 1 = ${fmt(n - 1)}$`, `$${fmt(n)} + 1 = ${fmt(n + 1)}$`], viz: { t: 'nord', list: [n - 1, n, n + 1] }, vstart: 1 };
  } },
  'g4-build': { topic: 'ord4', name: 'הגדול והקטן ביותר מספרות', make: (o = {}) => {
    const ds = o.digits || shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 5), mx = digitsAnswer(ds, 'max'), mn = digitsAnswer(ds, 'min');
    return { text: `נתונות הספרות $${ds.join(' , ')}$. בנו מספרים בני $${ds.length}$ ספרות, כשכל ספרה מופיעה פעם אחת:`, parts: [num('', 'המספר הגדול ביותר', mx), num('', 'המספר הקטן ביותר', mn)],
      steps: [`לגדול ביותר: מסדרים את הספרות מהגדולה לקטנה, $${fmt(mx)}$`, `לקטן ביותר: מהקטנה לגדולה${ds.includes(0) ? '. מספר לא מתחיל ב-0, ולכן קודם הספרה הקטנה ביותר שאינה 0, ואחריה ה-0' : ''}`, `$${fmt(mn)}$`], viz: { t: 'ndigits', digits: ds, goal: ds.includes(0) ? 'min' : 'max' } };
  } },

  // ================= 5. rounding =================
  'g4-r10': { topic: 'round4', name: 'עיגול לעשרות', make: (o = {}) => roundQ(o, 10) },
  'g4-r100': { topic: 'round4', name: 'עיגול למאות', make: (o = {}) => roundQ(o, 100) },
  'g4-r1000': { topic: 'round4', name: 'עיגול לאלפים', make: (o = {}) => roundQ(o, 1000) },
  'g4-r10000': { topic: 'round4', name: 'עיגול לעשרות אלפים', make: (o = {}) => roundQ(o, 10000) },
  'g4-rwhich': { topic: 'round4', name: 'מי מתעגל אליו?', make: (o = {}) => {
    const to = o.to ?? pick([1000, 10000]), r = o.r ?? rnd(3, 9) * to * pick([1, to === 1000 ? 10 : 1]), h = to / 2, u = to / 100;
    const good = o.good ?? r + pick([-1, 1]) * rnd(5, 48) * u, no = [r + h + rnd(2, 40) * u, r - h - rnd(2, 40) * u, r + to + rnd(1, 40) * u];
    return { text: `איזה מספר מתעגל ל-$${fmt(r)}$, כשמעגלים ל${ROUND_NAME[to]}?`, parts: [choice('', [good, ...no].map((x) => `$${fmt(x)}$`))],
      steps: [`למספר $${fmt(r)}$ מתעגלים כל המספרים מ-$${fmt(r - h)}$ ועד $${fmt(r + h - 1)}$`, `$${fmt(good)}$ נמצא ביניהם.`], viz: { t: 'round4', n: good, to } };
  } },
  'g4-est': { topic: 'round4', name: 'אומדן: בערך כמה?', make: (o = {}) => {
    const s = o.s ?? pick([1, -1]), ka = rnd(4, 9) * 10, kb = rnd(1, 3) * 10, near = (k) => k * 1000 + pick([-1, 1]) * rnd(11, 480), a = o.a ?? near(ka), b = o.b ?? near(kb), ra = Math.round(a / 1000) * 1000, rb = Math.round(b / 1000) * 1000, e = ra + s * rb;
    return { text: 'עגלו כל מספר לאלפים, ובחרו את האומדן המתאים:', ex: `${fmt(a)} ${s > 0 ? '+' : '−'} ${fmt(b)} ≈ □`, parts: [choice('', [e, e + 10000, e - 10000, e * 10].map((x) => `$${fmt(x)}$`))],
      steps: [`$${fmt(a)} ≈ ${fmt(ra)}$`, `$${fmt(b)} ≈ ${fmt(rb)}$`, `$${fmt(ra)} ${s > 0 ? '+' : '−'} ${fmt(rb)} = ${fmt(e)}$`], viz: { t: 'round4', n: a, to: 1000 } };
  } },

  // ================= 6. adding and subtracting =================
  'g4-add': { topic: 'addsub4', name: 'חיבור במאונך עם המרה', make: (o = {}) => { const [a, b] = o.a ? [o.a, o.b] : until(() => [big(pick([5, 6])), big(pick([4, 5, 6]))], ([x, y]) => x + y <= 1e6 && x >= y && carries(x, y) >= 2); return column('add', a, b); } },
  'g4-sub': { topic: 'addsub4', name: 'חיסור במאונך עם פריטה', make: (o = {}) => { const [a, b] = o.a ? [o.a, o.b] : until(() => [big(pick([5, 6])), big(pick([4, 5, 6]))], ([x, y]) => x > y + 1000 && borrows(x, y) >= 2); return column('sub', a, b); } },
  'g4-sub0': { topic: 'addsub4', name: 'חיסור כשיש אפסים', make: (o = {}) => { const [a, b] = o.a ? [o.a, o.b] : until(() => [pick([() => rnd(1, 10) * 100000, () => rnd(2, 9) * 10000, () => rnd(2, 9) * 100000 + rnd(1, 9), () => rnd(20, 90) * 1000 + rnd(1, 9)])(), big(pick([4, 5]))], ([x, y]) => x > y + 1000 && borrows(x, y) >= 3); return column('sub', a, b); } },
  'g4-miss': { topic: 'addsub4', name: 'המספר החסר', make: (o = {}) => {
    const k = o.k ?? rnd(0, 3), [x, y] = o.x ? [o.x, o.y] : [rnd(12, 480) * 100, rnd(12, 480) * 100], c = x + y;
    const Q = [[`□ + ${fmt(y)} = ${fmt(c)}`, x, c, y, 'sub', 'מחפשים מחובר: מחסרים מהסכום את המחובר שיודעים.'], [`${fmt(x)} + □ = ${fmt(c)}`, y, c, x, 'sub', 'מחפשים מחובר: מחסרים מהסכום את המחובר שיודעים.'], [`□ − ${fmt(y)} = ${fmt(x)}`, c, x, y, 'add', 'מחפשים את המספר שממנו מורידים: מחברים בחזרה את מה שהורדנו.'], [`${fmt(c)} − □ = ${fmt(x)}`, y, c, x, 'sub', 'מחפשים כמה הורדנו: מחסרים מהמספר הגדול את מה שנשאר.']][k];
    return { text: 'איזה מספר חסר?', ex: Q[0], parts: [num('', '', Q[1])], steps: [Q[5], `$${fmt(Q[2])} ${Q[4] === 'sub' ? '−' : '+'} ${fmt(Q[3])} = ${fmt(Q[1])}$`, `בודקים: $${Q[0].replace('□', fmt(Q[1]))}$ ✓`], viz: { t: 'ncol', op: Q[4], a: Math.max(Q[2], Q[3]), b: Math.min(Q[2], Q[3]) } };
  } },
  'g4-mental': { topic: 'addsub4', name: 'חישוב בראש באלפים שלמים', make: (o = {}) => {
    const op = o.op ?? pick(['add', 'sub']), u = o.u ?? pick([1000, 10000]), [x, y] = o.x ? [o.x, o.y] : until(() => [rnd(12, 95), rnd(5, 60)], ([p, q]) => p > q && (op === 'add' ? p % 10 + q % 10 > 9 && p + q <= 100 : p % 10 < q % 10)), a = x * u, b = y * u, r = op === 'add' ? x + y : x - y, s = op === 'add' ? '+' : '−';
    const nm = u === 1000 ? 'אלפים' : 'עשרות אלפים';
    return { text: 'חשבו (אפשר בראש):', ex: `${fmt(a)} ${s} ${fmt(b)} = □`, parts: [num('', '', r * u)], steps: [`חושבים ב${nm}: $${x}$ ${nm} ${op === 'add' ? 'ועוד' : 'פחות'} $${y}$ ${nm}.`, `$${x} ${s} ${y} = ${r}$`, `$${r}$ ${nm} הם $${fmt(r * u)}$`], viz: { t: 'ncol', op, a, b }, vstart: 2 };
  } },

  // ================= 7. order of operations =================
  'g4-op1': { topic: 'ops4', name: 'כפל וחילוק לפני חיבור וחיסור', make: (o = {}) => calcQ(o.e ?? fromT([() => `${rnd(3, 40)} + ${T9()} × ${T9()}`, () => `${rnd(30, 90)} − ${T9()} × ${T9()}`, () => `${rnd(5, 40)} + ${divEx()}`, () => `${rnd(10, 40)} − ${divEx()}`, () => `${T9()} × ${T9()} + ${rnd(4, 30)}`])) },
  'g4-op2': { topic: 'ops4', name: 'משמאל לימין', make: (o = {}) => calcQ(o.e ?? fromT([() => `${rnd(20, 90)} − ${rnd(5, 19)} + ${rnd(3, 15)}`, () => `${divEx()} × ${T9()}`, () => `${rnd(40, 90)} − ${rnd(5, 19)} − ${rnd(3, 15)}`, () => { const a = T9(), b = pick([2, 4, 6, 8]), c = 2; return `${a} × ${b} : ${c}`; }])) },
  'g4-op3': { topic: 'ops4', name: 'קודם סוגריים', make: (o = {}) => calcQ(o.e ?? fromT([() => `(${rnd(2, 6)} + ${rnd(1, 4)}) × ${T9()}`, () => `${T9()} × (${rnd(9, 18)} − ${rnd(3, 9)})`, () => `${rnd(30, 90)} − (${rnd(8, 20)} + ${rnd(3, 9)})`, () => { const s = T9(), a = rnd(1, s - 1); return `${s * T9()} : (${a} + ${s - a})`; }, () => { const d = T9(), t = d * rnd(3, 9), a = rnd(2, t - 2); return `(${a} + ${t - a}) : ${d}`; }], (e) => ltrValue(e) !== reduce(e).value || e[0] === '(')) },
  'g4-op4': { topic: 'ops4', name: 'תרגיל עם כמה פעולות', make: (o = {}) => calcQ(o.e ?? fromT([() => `${T9()} × ${T9()} + ${T9()} × ${T9()}`, () => `${rnd(60, 99)} − (${rnd(2, 6)} + ${rnd(1, 4)}) × ${T9()}`, () => `${divEx()} + ${T9()} × ${T9()}`, () => `(${rnd(2, 5)} + ${rnd(1, 5)}) × ${T9()} − ${rnd(4, 20)}`, () => `${rnd(10, 40)} + ${T9()} × ${T9()} − ${rnd(3, 20)}`, () => `${T9()} × (${rnd(2, 6)} + ${rnd(1, 4)}) − ${divEx()}`])) },
  'g4-op-first': { topic: 'ops4', name: 'איזו פעולה ראשונה?', make: (o = {}) => {
    const e = o.e ?? until(() => fromT([() => `${rnd(10, 30)} + ${T9()} × ${T9()} − ${rnd(2, 9)}`, () => `${rnd(60, 90)} − ${T9()} × (${rnd(2, 5)} + ${rnd(1, 4)})`, () => `${rnd(40, 60)} − ${rnd(5, 15)} + ${rnd(2, 9)}`, () => `${divEx()} × ${rnd(2, 5)}`, () => `${rnd(12, 30)} + ${divEx()}`]), (x) => new Set(pieces(x)).size === pieces(x).length);
    const s = reduce(e).steps[0], ans = `$${s.a} ${s.op} ${s.b}$`;
    return { text: 'איזו פעולה פותרים ראשונה?', ex: e, parts: [choice('', [ans, ...pieces(e).map((x) => `$${x}$`)])], steps: [`${whyStep(s)}.`, `לכן מתחילים ב-${ans}`], viz: { t: 'ops4', e }, vstart: 1 };
  } },
  'g4-op-par': { topic: 'ops4', name: 'איפה הסוגריים?', make: (o = {}) => {
    const mk = () => { const a = rnd(2, 9), b = rnd(2, 6), c = rnd(3, 6), d = rnd(1, 2); return [`(${a} + ${b}) × ${c} − ${d}`, `${a} + ${b} × (${c} − ${d})`, `${a} + ${b} × ${c} − ${d}`, `(${a} + ${b}) × (${c} − ${d})`]; };
    const opts = o.opts || until(mk, (x) => new Set(x.map((e) => reduce(e).value)).size === 4), e = opts[o.i ?? rnd(0, 3)], v = reduce(e).value;
    return { text: `באיזה תרגיל התוצאה היא $${v}$?`, parts: [choice('', opts.map((x) => `$${x}$`), `$${e}$`)], steps: [...opts.filter((x) => x !== e).map((x) => `$${x} = ${reduce(x).value}$ ✗`), `$${e} = ${v}$ ✓`], viz: { t: 'ops4', e } };
  } },

  // ================= 8. word problems (adding and subtracting) =================
  'g4-w-sum': { topic: 'word4', name: 'כמה ביחד?', make: (o = {}) => {
    const a = o.a ?? rnd(120, 480) * 50, b = o.b ?? rnd(60, 400) * 50, k = o.k ?? rnd(0, 2), t = [
      ['ספרים לילדים', 'ספרים למבוגרים', `בספרייה העירונית יש $${fmt(a)}$ ספרים לילדים ו-$${fmt(b)}$ ספרים למבוגרים. כמה ספרים יש בספרייה בסך הכול?`, 'ספרים'],
      ['יום שישי', 'שבת', `ביום שישי ביקרו בפסטיבל $${fmt(a)}$ אנשים, ובשבת ביקרו בו $${fmt(b)}$ אנשים. כמה אנשים ביקרו בפסטיבל בשני הימים יחד?`, 'אנשים'],
      ['יישוב א', 'יישוב ב', `ביישוב אחד גרים $${fmt(a)}$ תושבים, וביישוב השכן גרים $${fmt(b)}$ תושבים. כמה תושבים גרים בשני היישובים יחד?`, 'תושבים']][k], c = a + b;
    return story({ text: t[2], ans: c, unit: t[3], steps: ['שואלים כמה יש ביחד, ולכן מחברים.', `$${fmt(a)} + ${fmt(b)} = ${fmt(c)}$`], viz: { rows: [{ label: '', segs: [{ v: a }, { v: b }] }], total: { v: c, q: true }, flow: [a, ['+', b, c]], know: [`${t[0]}: $${fmt(a)}$`, `${t[1]}: $${fmt(b)}$`], ask: 'כמה יש ביחד?', eqs: [`${fmt(a)} + ${fmt(b)} = ${fmt(c)}`], check: `${fmt(c)} − ${fmt(b)} = ${fmt(a)}` } });
  } },
  'g4-w-diff': { topic: 'word4', name: 'בכמה יותר?', make: (o = {}) => {
    const b = o.b ?? rnd(30, 300) * 50, d = o.d ?? rnd(15, 200) * 50, a = o.a ?? b + d, k = o.k ?? rnd(0, 2), D = a - b, t = [
      ['העיר הראשונה', 'העיר השנייה', `בעיר אחת גרים $${fmt(a)}$ תושבים, ובעיר שנייה גרים $${fmt(b)}$ תושבים. בכמה תושבים יש יותר בעיר הראשונה?`, 'תושבים'],
      ['המפעל הגדול', 'המפעל הקטן', `מפעל גדול ייצר החודש $${fmt(a)}$ בקבוקים, ומפעל קטן ייצר $${fmt(b)}$ בקבוקים. בכמה בקבוקים ייצר המפעל הקטן פחות?`, 'בקבוקים'],
      ['המכונית', 'האופנוע', `מכונית משומשת עולה $${fmt(a)}$ ש"ח, ואופנוע עולה $${fmt(b)}$ ש"ח. בכמה המכונית יקרה יותר?`, NIS]][k];
    return story({ text: t[2], ans: D, unit: t[3], steps: ['"בכמה יותר" או "בכמה פחות" = מה ההפרש. מחסרים את הקטן מהגדול.', `$${fmt(a)} − ${fmt(b)} = ${fmt(D)}$`], viz: { rows: [{ label: t[0], segs: [{ v: a }] }, { label: t[1], segs: [{ v: b }, { v: D, q: true }] }], flow: [a, ['−', b, D]], know: [`${t[0]}: $${fmt(a)}$`, `${t[1]}: $${fmt(b)}$`], ask: 'מה ההפרש ביניהם?', eqs: [`${fmt(a)} − ${fmt(b)} = ${fmt(D)}`], check: `${fmt(b)} + ${fmt(D)} = ${fmt(a)}` } });
  } },
  'g4-w-left': { topic: 'word4', name: 'כמה נשאר?', make: (o = {}) => {
    const a = o.a ?? rnd(20, 90) * 1000, b = o.b ?? rnd(41, 180) * 100 + rnd(0, 9) * 10, k = o.k ?? rnd(0, 2), c = a - b, t = [
      [`במחסן היו $${fmt(a)}$ מחברות. נשלחו לבתי הספר $${fmt(b)}$ מחברות. כמה מחברות נשארו במחסן?`, 'מחברות', 'היו במחסן', 'נשלחו'],
      [`משפחה חסכה $${fmt(a)}$ ש"ח, ושילמה מהחיסכון $${fmt(b)}$ ש"ח על טיול. כמה כסף נשאר בחיסכון?`, NIS, 'היו בחיסכון', 'שולמו על הטיול'],
      [`באצטדיון יש $${fmt(a)}$ מקומות. למשחק נמכרו $${fmt(b)}$ כרטיסים. כמה מקומות נשארו פנויים?`, 'מקומות', 'מקומות באצטדיון', 'כרטיסים שנמכרו']][k];
    return story({ text: t[0], ans: c, unit: t[1], steps: ['היה מספר גדול, והורידו ממנו חלק: מחסרים.', `$${fmt(a)} − ${fmt(b)} = ${fmt(c)}$`], viz: { rows: [{ label: '', segs: [{ v: b }, { v: c, q: true }] }], total: { v: a }, flow: [a, ['−', b, c]], know: [`${t[2]}: $${fmt(a)}$`, `${t[3]}: $${fmt(b)}$`], ask: 'כמה נשאר?', eqs: [`${fmt(a)} − ${fmt(b)} = ${fmt(c)}`], check: `${fmt(c)} + ${fmt(b)} = ${fmt(a)}` } });
  } },
  'g4-w-start': { topic: 'word4', name: 'כמה היה בהתחלה?', make: (o = {}) => {
    const c = o.c ?? rnd(30, 400) * 100, b = o.b ?? rnd(15, 200) * 100 + 50, k = o.k ?? rnd(0, 1), a = c + b, t = [
      [`הוציאו ממחסן $${fmt(b)}$ ארגזים, ונשארו בו $${fmt(c)}$ ארגזים. כמה ארגזים היו במחסן בהתחלה?`, 'ארגזים', 'הוציאו'],
      [`במיכל היו מים. השתמשו ב-$${fmt(b)}$ ליטר, ונשארו במיכל $${fmt(c)}$ ליטר. כמה ליטר מים היו במיכל בהתחלה?`, 'ליטר', 'השתמשו']][k];
    return story({ text: t[0], ans: a, unit: t[1], steps: ['לא יודעים כמה היה בהתחלה. מחזירים את מה שיצא: מחברים.', `$${fmt(c)} + ${fmt(b)} = ${fmt(a)}$`], viz: { rows: [{ label: '', segs: [{ v: b }, { v: c }] }], total: { v: a, q: true }, flow: [c, ['+', b, a]], know: [`${t[2]}: $${fmt(b)}$`, `נשארו: $${fmt(c)}$`], ask: 'כמה היה בהתחלה?', eqs: [`${fmt(c)} + ${fmt(b)} = ${fmt(a)}`], check: `${fmt(a)} − ${fmt(b)} = ${fmt(c)}` } });
  } },
  'g4-w-more': { topic: 'word4', name: 'גדול ב… ואז ביחד', make: (o = {}) => {
    const a = o.a ?? rnd(25, 300) * 50, d = o.d ?? rnd(10, 100) * 50, s = o.s ?? pick([1, -1]), D = s < 0 ? Math.min(d, a - 500) : d, b = a + s * D, c = a + b;
    return { ...story({ text: `בבית ספר "ארז" אספו $${fmt(a)}$ בקבוקים למחזור. בבית ספר "אלון" אספו $${fmt(D)}$ בקבוקים ${s > 0 ? 'יותר' : 'פחות'} מאשר ב"ארז".`, steps: [`ב"אלון" אספו ${s > 0 ? 'יותר, ולכן מחברים' : 'פחות, ולכן מחסרים'}: $${fmt(a)} ${s > 0 ? '+' : '−'} ${fmt(D)} = ${fmt(b)}$`, `שני בתי הספר יחד: $${fmt(a)} + ${fmt(b)} = ${fmt(c)}$`],
      viz: { rows: [{ label: 'ארז', segs: [{ v: a }] }, { label: 'אלון', segs: s > 0 ? [{ v: a }, { v: D }] : [{ v: b }] }], total: { v: c, q: true }, flow: [a, [s > 0 ? '+' : '−', D, b], ['+', a, c]], know: [`ארז: $${fmt(a)}$`, `אלון: $${fmt(D)}$ ${s > 0 ? 'יותר' : 'פחות'}`], ask: 'כמה ב"אלון", וכמה ביחד?', eqs: [`${fmt(a)} ${s > 0 ? '+' : '−'} ${fmt(D)} = ${fmt(b)}`, `${fmt(a)} + ${fmt(b)} = ${fmt(c)}`], check: `${fmt(c)} − ${fmt(a)} = ${fmt(b)}` } },
    [num('א', 'כמה בקבוקים אספו ב"אלון"?', b), num('ב', 'כמה בקבוקים אספו בשני בתי הספר יחד?', c)]) };
  } },
  'g4-w-two': { topic: 'word4', name: 'בעיה דו-שלבית', make: (o = {}) => {
    const a = o.a ?? rnd(20, 80) * 500, b = o.b ?? rnd(12, 90) * 100, c = o.c ?? rnd(12, 90) * 100, k = o.k ?? rnd(0, 1), m = a + b, r = m - c;
    const t = k ? [`בחשבון הבנק היו $${fmt(a)}$ ש"ח. הפקידו בו $${fmt(b)}$ ש"ח, ואחר כך משכו ממנו $${fmt(c)}$ ש"ח. כמה כסף יש עכשיו בחשבון?`, NIS, 'הפקידו', 'משכו'] : [`בחנות ספרים היו $${fmt(a)}$ ספרים. הגיע משלוח של $${fmt(b)}$ ספרים, ואחר כך נמכרו $${fmt(c)}$ ספרים. כמה ספרים יש עכשיו בחנות?`, 'ספרים', 'הגיעו', 'נמכרו'];
    return story({ text: t[0], ans: r, unit: t[1], steps: [`קודם נוספו: $${fmt(a)} + ${fmt(b)} = ${fmt(m)}$`, `אחר כך ירדו: $${fmt(m)} − ${fmt(c)} = ${fmt(r)}$`], viz: { rows: [{ label: 'לפני', segs: [{ v: a }, { v: b }] }, { label: 'אחרי', segs: [{ v: r, q: true }, { v: c }] }], flow: [a, ['+', b, m], ['−', c, r]], know: [`היו: $${fmt(a)}$`, `${t[2]}: $${fmt(b)}$`, `${t[3]}: $${fmt(c)}$`], ask: 'כמה יש עכשיו?', eqs: [`${fmt(a)} + ${fmt(b)} = ${fmt(m)}`, `${fmt(m)} − ${fmt(c)} = ${fmt(r)}`], check: `${fmt(r)} + ${fmt(c)} − ${fmt(b)} = ${fmt(a)}` } });
  } },

  // ================= 9. charts =================
  'g4-ch-read': { topic: 'chart4', name: 'קוראים ערך מהתרשים', make: (o = {}) => {
    const { C, vals, spec } = chartData(o), i = o.i ?? vals.findIndex((v) => (v / C.step) % 1), mx = vals.indexOf(Math.max(...vals));
    return chartQ(spec, [i], { text: 'התבוננו בדיאגרמה וענו:', parts: [num('א', C.how(C.cats[i]), vals[i], C.unit), choice(C.most, C.cats, C.cats[mx], { label: 'ב' })],
      steps: [`בודקים את הציר: כל קפיצה היא $${C.step}$.`, `קצה העמודה של "${C.cats[i]}" ${(vals[i] / C.step) % 1 ? `באמצע בין $${vals[i] - C.step / 2}$ ל-$${vals[i] + C.step / 2}$, כלומר` : 'מגיע ל-'} $${vals[i]}$`, `העמודה הגבוהה ביותר: ${C.cats[mx]}, $${vals[mx]}$`] });
  } },
  'g4-ch-diff': { topic: 'chart4', name: 'בכמה יותר? כמה ביחד?', make: (o = {}) => {
    const { C, vals, spec } = chartData(o), [i, j] = o.ij || twoOf(vals), tot = vals.reduce((x, y) => x + y, 0);
    return chartQ(spec, [i, j], { text: 'התבוננו בדיאגרמה וענו:', parts: [num('א', C.diff(C.cats[i], C.cats[j]), vals[i] - vals[j], C.unit), num('ב', C.all, tot, C.unit)],
      steps: [`קוראים: ${C.cats[i]} $${vals[i]}$, ${C.cats[j]} $${vals[j]}$`, `"בכמה יותר" = הפרש: $${vals[i]} − ${vals[j]} = ${vals[i] - vals[j]}$`, `ביחד: $${vals.join(' + ')} = ${fmt(tot)}$`] });
  } },
  'g4-ch-picto': { topic: 'chart4', name: 'דיאגרמת ציורים', make: (o = {}) => {
    const { C, vals, spec } = chartData({ c: pick([0, 2]), ...o, v: o.v }, 'picto'), i = o.i ?? rnd(0, vals.length - 1), [p, q] = twoOf(vals);
    return chartQ(spec, [i], { text: `התבוננו בדיאגרמה וענו. שימו לב כמה שווה כל ציור:`, parts: [num('א', C.how(C.cats[i]), vals[i], C.unit), num('ב', C.diff(C.cats[p], C.cats[q]), vals[p] - vals[q], C.unit)],
      steps: [`כל ציור שווה $${spec.per}$, וחצי ציור שווה $${spec.per / 2}$`, `${C.cats[i]}: $${vals[i]}$`, `${C.cats[p]}: $${vals[p]}$, ${C.cats[q]}: $${vals[q]}$. ההפרש: $${vals[p]} − ${vals[q]} = ${vals[p] - vals[q]}$`] });
  } },
  'g4-ch-two': { topic: 'chart4', name: 'דיאגרמה עם שתי עמודות', make: (o = {}) => {
    const cats = ['כדורגל', 'כדורסל', 'שחייה', 'ריקוד'], v = o.v || until(() => cats.map(() => rnd(3, 12) * 5), (x) => new Set(x).size === 4), w = o.w || until(() => cats.map(() => rnd(3, 12) * 5), (x) => x.every((y, i) => y !== v[i]) && new Set(x.map((y, i) => y + v[i])).size === 4);
    const i = o.i ?? rnd(0, 3), sums = v.map((x, k) => x + w[k]), g = until(() => rnd(0, 3), (k) => k !== i), hi = v[g] > w[g] ? "ד'" : "ה'", lo = v[g] > w[g] ? "ה'" : "ד'";
    const spec = { kind: 'bar2', title: 'חוגים אחר הצהריים', unit: 'ילדים', step: 10, max: 70, series: ["כיתות ד'", "כיתות ה'"], cats: cats.map((n, k) => ({ n, v: v[k], w: w[k] })) };
    return chartQ(spec, [i, g], { text: 'בדיאגרמה מספר הילדים בכל חוג, בכיתות ד\' ובכיתות ה\'. ענו:', parts: [num('א', `כמה ילדים משתי השכבות יחד בחוג ${cats[i]}?`, sums[i], 'ילדים'), num('ב', `בחוג ${cats[g]}, בכמה ילדים יש יותר מכיתות ${hi} מאשר מכיתות ${lo}?`, Math.abs(v[g] - w[g]), 'ילדים')],
      steps: ['מסתכלים במקרא: איזה צבע שייך לאיזו שכבה.', `${cats[i]}: $${v[i]} + ${w[i]} = ${sums[i]}$`, `${cats[g]}: $${Math.max(v[g], w[g])} − ${Math.min(v[g], w[g])} = ${Math.abs(v[g] - w[g])}$`] });
  } },
  'g4-ch-true': { topic: 'chart4', name: 'איזה משפט נכון לפי התרשים', make: (o = {}) => {
    const { C, vals, spec } = chartData(o), s = vals.map((v, i) => [v, i]).sort((a, b) => b[0] - a[0]).map((x) => x[1]), n = (i) => C.cats[i], d = vals[s[0]] - vals[s[1]], last = s.at(-1);
    const good = `ההפרש בין "${n(s[0])}" ל"${n(s[1])}" הוא $${d}$`;
    return chartQ(spec, [s[0], s[1]], { text: 'איזה משפט נכון לפי הדיאגרמה?', parts: [choice('', [good, `העמודה הגבוהה ביותר היא "${n(s[1])}"`, `העמודה "${n(last)}" גבוהה מהעמודה "${n(s[1])}"`, `העמודות "${n(s[0])}" ו"${n(last)}" שוות`])],
      steps: ['קוראים את הערך של כל עמודה ורושמים לידה.', ...C.cats.map((c, i) => `${c}: $${vals[i]}$`), good] });
  } },

  // ================= 10. times table =================
  'g4-mul': { topic: 'table4', name: 'כפל', make: (o = {}) => { const a = o.a ?? T9(), b = o.b ?? rnd(3, 9); return { text: 'חשבו:', ex: `${a} × ${b} = □`, parts: [num('', '', a * b)], steps: [b > 5 ? `אפשר לפרק: $${a} × 5 = ${a * 5}$ ועוד $${a} × ${b - 5} = ${a * (b - 5)}$` : `אפשר לקפוץ בקפיצות של $${b}$: $${Array.from({ length: a }, (_, i) => b * (i + 1)).join(', ')}$`, `$${a} × ${b} = ${a * b}$`], viz: { t: 'table4', op: 'mul', a, b } }; } },
  'g4-div': { topic: 'table4', name: 'חילוק', make: (o = {}) => { const a = o.a ?? rnd(3, 9), b = o.b ?? T9(); return { text: 'חשבו:', ex: `${a * b} : ${a} = □`, parts: [num('', '', b)], steps: [`שואלים: כמה כפול $${a}$ נותן $${a * b}$?`, `$${b} × ${a} = ${a * b}$, ולכן $${a * b} : ${a} = ${b}$`], viz: { t: 'table4', op: 'div', a, b }, vstart: 3 }; } },
  'g4-mgap': { topic: 'table4', name: 'המספר החסר בכפל וחילוק', make: (o = {}) => {
    const a = o.a ?? rnd(3, 9), b = o.b ?? T9(), n = a * b, k = o.k ?? rnd(0, 3), Q = [[`□ × ${a} = ${n}`, b, `מחלקים: $${n} : ${a} = ${b}$`], [`${a} × □ = ${n}`, b, `מחלקים: $${n} : ${a} = ${b}$`], [`□ : ${a} = ${b}`, n, `כופלים בחזרה: $${b} × ${a} = ${n}$`], [`${n} : □ = ${b}`, a, `שואלים כמה פעמים $${b}$ נכנס ב-$${n}$, כלומר $${n} : ${b} = ${a}$`]][k];
    return { text: 'איזה מספר חסר?', ex: Q[0], parts: [num('', '', Q[1])], steps: [Q[2], `בודקים: $${Q[0].replace('□', Q[1])}$ ✓`], viz: { t: 'table4', op: 'div', a, b }, vstart: 3 };
  } },
  'g4-mcmp': { topic: 'table4', name: 'משווים בין תרגילים', make: (o = {}) => {
    const [a, b, c, d] = o.v || until(() => [T9(), T9(), T9(), T9()], ([w, x, y, z]) => Math.abs(w * x - y * z) <= 6 && new Set([w, x, y, z]).size > 2 && w !== y && w !== z);
    return { text: 'השוו:', ex: `${a} × ${b} □ ${c} × ${d}`, parts: [sign(a * b, c * d)], steps: [`$${a} × ${b} = ${a * b}$`, `$${c} × ${d} = ${c * d}$`, `$${a * b} ${rel(a * b, c * d)} ${c * d}$`], viz: { t: 'table4', op: 'mul', a, b } };
  } },
  'g4-fam': { topic: 'table4', name: 'איזה תרגיל לא במשפחה', make: (o = {}) => {
    const [a, b] = o.a ? [o.a, o.b] : until(() => [T9(), T9()], ([x, y]) => x !== y), n = a * b, bad = `$${a} : ${b} = ${n}$`;
    return { text: `איזה תרגיל לא נכון, ולא שייך למשפחה של $${a} × ${b} = ${n}$?`, parts: [choice('', [bad, `$${b} × ${a} = ${n}$`, `$${n} : ${a} = ${b}$`, `$${n} : ${b} = ${a}$`])], steps: ['בחילוק מתחילים מהמספר הגדול (המכפלה).', `${bad} לא נכון. $${n} : ${b} = ${a}$ נכון.`], viz: { t: 'table4', op: 'mul', a, b }, vstart: 3 };
  } },

  // ================= 11. whole tens =================
  'g4-t1': { topic: 'tens4', name: 'מספר כפול עשרות', make: (o = {}) => { const a = o.a ?? T9(), b = o.b ?? T9() * 10; return tensMul(a, b); } },
  'g4-t2': { topic: 'tens4', name: 'עשרות כפול עשרות', make: (o = {}) => { const a = o.a ?? T9() * 10, b = o.b ?? T9() * 10; return tensMul(a, b); } },
  'g4-t3': { topic: 'tens4', name: 'דו-ספרתי כפול עשרות', make: (o = {}) => { const [a, b] = o.a ? [o.a, o.b] : until(() => [rnd(11, 45), rnd(2, 5) * 10], ([x]) => x % 10); return tensMul(a, b); } },
  'g4-t4': { topic: 'tens4', name: 'עשרות לחלק למספר', make: (o = {}) => { const b = o.b ?? rnd(3, 9), q = o.q ?? T9(); return tensDiv(b * q * 10, b); } },
  'g4-t5': { topic: 'tens4', name: 'עשרות לחלק לעשרות', make: (o = {}) => { const b = (o.b ?? rnd(3, 9)) * 10, q = o.q ?? T9(); return tensDiv(b * q, b); } },
  'g4-t6': { topic: 'tens4', name: 'המספר החסר עם עשרות', make: (o = {}) => {
    const a = o.a ?? rnd(3, 9), b = (o.b ?? T9()) * 10, n = a * b, k = o.k ?? rnd(0, 2), Q = [[`□ × ${b} = ${fmt(n)}`, a, [n, b]], [`${a} × □ = ${fmt(n)}`, b, [n, a]], [`${fmt(n)} : □ = ${b}`, a, [n, b]]][k];
    return { text: 'איזה מספר חסר?', ex: Q[0], parts: [num('', '', Q[1])], steps: [`מחלקים: $${fmt(Q[2][0])} : ${Q[2][1]}$`, Q[2][1] % 10 ? `$${n / 10} : ${Q[2][1]} = ${n / 10 / Q[2][1]}$, ומחזירים את האפס` : `מורידים 0 מכל מספר: $${n / 10} : ${Q[2][1] / 10} = ${Q[1]}$`, `בודקים: $${Q[0].replace('□', Q[1])}$ ✓`], viz: { t: 'tens4', op: 'div', a: Q[2][0], b: Q[2][1] } };
  } },

  // ================= 12. zero and one =================
  'g4-z0': { topic: 'zero4', name: 'חישובים עם 0', make: (o = {}) => { const n = o.n ?? pick([T9(), rnd(11, 99), rnd(101, 999)]), k = o.k ?? rnd(0, 4); return zeroQ(...[[n, '×', 0], [0, '×', n], [0, ':', n], [n, '+', 0], [n, '−', 0]][k]); } },
  'g4-z1': { topic: 'zero4', name: 'חישובים עם 1', make: (o = {}) => { const n = o.n ?? pick([T9(), rnd(11, 99), rnd(101, 999)]), k = o.k ?? rnd(0, 3); return zeroQ(...[[n, '×', 1], [1, '×', n], [n, ':', 1], [n, ':', n]][k]); } },
  'g4-zdiv': { topic: 'zero4', name: 'אפשר לחלק ב-0?', make: (o = {}) => {
    const n = o.n ?? rnd(3, 60), k = o.k ?? rnd(0, 1), NO = 'אי אפשר לחשב', [a, b, ans] = k ? [0, n, '$0$'] : [n, 0, NO];
    return { text: 'מה התוצאה?', ex: `${a} : ${b}`, parts: [choice('', [ans, NO, '$0$', '$1$', `$${n}$`])], steps: [k ? 'מחלקים 0 דברים: כל אחד מקבל 0.' : 'חילוק ב-0 פירושו לחלק לאף אחד. אי אפשר!', k ? `בודקים: $0 × ${n} = 0$ ✓` : `בודקים: אין מספר שכפול 0 נותן $${n}$`], viz: { t: 'zero4', op: ':', a, b }, vstart: k ? 0 : 2 };
  } },
  'g4-zgap': { topic: 'zero4', name: 'המספר החסר עם 0 ו-1', make: (o = {}) => {
    const n = o.n ?? rnd(12, 980), k = o.k ?? rnd(0, 5), Q = [[`□ × ${n} = ${n}`, 1, [1, '×', n]], [`${n} × □ = 0`, 0, [n, '×', 0]], [`${n} : □ = 1`, n, [n, ':', n]], [`${n} : □ = ${n}`, 1, [n, ':', 1]], [`□ : ${n} = 0`, 0, [0, ':', n]], [`${n} − □ = 0`, n, [n, '−', n]]][k], s = { a: Q[2][0], op: Q[2][1], b: Q[2][2] };
    return { text: 'איזה מספר חסר?', ex: Q[0], parts: [num('', '', Q[1])], steps: [`הכלל: ${zeroRule(s)}.`, `$${Q[0].replace('□', Q[1])}$ ✓`], viz: { t: 'zero4', ...s }, vstart: 1 };
  } },
  'g4-zmix': { topic: 'zero4', name: 'תרגיל ארוך עם 0 ו-1', make: (o = {}) => {
    const e = o.e ?? pick([() => `${rnd(12, 99)} × 0 + ${rnd(3, 40)}`, () => { const n = rnd(3, 9); return `(${n} − ${n}) × ${rnd(20, 99)}`; }, () => `${T9()} × ${T9()} × 0`, () => { const n = rnd(12, 60); return `${n} : ${n} + ${rnd(4, 30)}`; }, () => `${rnd(12, 60)} × 1 − 0`, () => `0 : ${T9()} + ${rnd(12, 60)} × 1`])();
    return calcQ(e, 'חשבו. חפשו קודם איפה ה-0 וה-1 מקלים עליכם:');
  } },
  'g4-ztrue': { topic: 'zero4', name: 'איזה משפט נכון', make: (o = {}) => {
    const n = o.n ?? rnd(12, 99), k = o.k ?? rnd(0, 3), good = [`$${n} × 0 = 0$`, `$${n} × 1 = ${n}$`, `$${n} : 1 = ${n}$`, `$${n} : ${n} = 1$`][k], s = [[n, '×', 0], [n, '×', 1], [n, ':', 1], [n, ':', n]][k], S = { a: s[0], op: s[1], b: s[2] };
    return { text: 'איזה תרגיל נכון?', parts: [choice('', [good, ...shuffle([`$${n} × 0 = ${n}$`, `$${n} × 1 = 1$`, `$${n} : ${n} = 0$`, `$${n} + 0 = 0$`, `$${n} : 1 = 1$`]).slice(0, 3)])], steps: [`הכלל: ${zeroRule(S)}.`, good], viz: { t: 'zero4', ...S }, vstart: 1 };
  } },

  // ================= 13. word problems (times and division) =================
  'g4-m-groups': { topic: 'mdword4', name: 'קבוצות שוות', make: (o = {}) => {
    const a = o.a ?? rnd(3, 9), b = o.b ?? pick([T9(), rnd(2, 9) * 10]), k = o.k ?? rnd(0, 2), n = a * b, t = [[`ב-$${a}$ קופסאות יש עפרונות, ובכל קופסה $${b}$ עפרונות. כמה עפרונות יש בסך הכול?`, 'עפרונות', 'קופסאות', 'עפרונות בקופסה'], [`באולם יש $${a}$ שורות, ובכל שורה $${b}$ כיסאות. כמה כיסאות יש באולם?`, 'כיסאות', 'שורות', 'כיסאות בשורה'], [`כרטיס להצגה עולה $${b}$ ש"ח. כמה עולים $${a}$ כרטיסים?`, NIS, 'כרטיסים', 'מחיר כרטיס']][k];
    return story({ text: t[0], ans: n, unit: t[1], steps: ['קבוצות שוות, ושואלים כמה בסך הכול: כופלים.', `$${a} × ${b} = ${fmt(n)}$`], viz: { rows: [{ label: '', same: true, segs: Array.from({ length: a }, () => ({ v: b })) }], total: { v: n, q: true }, flow: [b, ['×', a, n]], know: [`${t[2]}: $${a}$`, `${t[3]}: $${b}$`], ask: 'כמה בסך הכול?', eqs: [`${a} × ${b} = ${fmt(n)}`], check: `${fmt(n)} : ${a} = ${b}` } });
  } },
  'g4-m-share': { topic: 'mdword4', name: 'מחלקים שווה בשווה', make: (o = {}) => {
    const a = o.a ?? rnd(3, 9), b = o.b ?? pick([T9(), rnd(2, 9) * 10]), k = o.k ?? rnd(0, 1), n = a * b, t = [[`מחלקים $${fmt(n)}$ מדבקות שווה בשווה בין $${a}$ ילדים. כמה מדבקות יקבל כל ילד?`, 'מדבקות', 'מדבקות', 'ילדים'], [`$${a}$ חברים קנו יחד מתנה ב-$${fmt(n)}$ ש"ח, והתחלקו שווה בשווה. כמה שילם כל אחד?`, NIS, 'מחיר המתנה', 'חברים']][k];
    return story({ text: t[0], ans: b, unit: t[1], steps: ['יודעים כמה יש בסך הכול, ומחלקים שווה בשווה: פעולת חילוק.', `$${fmt(n)} : ${a} = ${b}$`], viz: { rows: [{ label: '', same: true, segs: Array.from({ length: a }, (_, i) => ({ v: b, q: i === 0 })) }], total: { v: n }, flow: [n, [':', a, b]], know: [`${t[2]}: $${fmt(n)}$`, `${t[3]}: $${a}$`], ask: 'כמה לכל אחד?', eqs: [`${fmt(n)} : ${a} = ${b}`], check: `${a} × ${b} = ${fmt(n)}` } });
  } },
  'g4-m-pack': { topic: 'mdword4', name: 'כמה קבוצות צריך?', make: (o = {}) => {
    const a = o.a ?? rnd(3, 9), b = o.b ?? pick([rnd(3, 9), rnd(2, 6) * 10]), k = o.k ?? rnd(0, 1), n = a * b, t = [[`אורזים $${fmt(n)}$ ביצים במגשים. בכל מגש $${b}$ ביצים. כמה מגשים צריך?`, 'מגשים', 'ביצים', 'ביצים במגש'], [`$${fmt(n)}$ תלמידים נוסעים לטיול. בכל אוטובוס יושבים $${b}$ תלמידים. כמה אוטובוסים צריך?`, 'אוטובוסים', 'תלמידים', 'תלמידים באוטובוס']][k];
    return story({ text: t[0], ans: a, unit: t[1], steps: [`שואלים כמה פעמים $${b}$ נכנס ב-$${fmt(n)}$: מחלקים.`, `$${fmt(n)} : ${b} = ${a}$`], viz: { rows: [{ label: '', same: true, segs: Array.from({ length: a }, () => ({ v: b })) }], total: { v: n }, flow: [n, [':', b, a]], know: [`${t[2]}: $${fmt(n)}$`, `${t[3]}: $${b}$`], ask: `כמה ${t[1]}?`, eqs: [`${fmt(n)} : ${b} = ${a}`], check: `${a} × ${b} = ${fmt(n)}` } });
  } },
  'g4-m-times': { topic: 'mdword4', name: 'פי כמה', make: (o = {}) => {
    const a = o.a ?? rnd(3, 8), b = o.b ?? pick([rnd(3, 9), rnd(2, 9) * 10]), n = a * b, k = o.k ?? rnd(0, 2);
    const V = { rows: [{ label: 'נועה', same: true, segs: [{ v: b, q: k === 1 }] }, { label: 'איתי', same: true, segs: Array.from({ length: a }, () => ({ v: b })) }] };
    const Q = [[`לנועה יש $${b}$ קלפים. לאיתי יש פי $${a}$ יותר קלפים מאשר לנועה. כמה קלפים יש לאיתי?`, n, 'קלפים', '"פי" = כפול.', `${b} × ${a} = ${fmt(n)}`, `${fmt(n)} : ${a} = ${b}`, [b, ['×', a, n]], [`נועה: $${b}$`, `איתי: פי $${a}$ יותר`], 'כמה קלפים לאיתי?'],
      [`לאיתי יש $${fmt(n)}$ קלפים, פי $${a}$ יותר מאשר לנועה. כמה קלפים יש לנועה?`, b, 'קלפים', 'לאיתי יש יותר, אז לנועה פחות: מחלקים.', `${fmt(n)} : ${a} = ${b}`, `${b} × ${a} = ${fmt(n)}`, [n, [':', a, b]], [`איתי: $${fmt(n)}$`, `זה פי $${a}$ יותר מנועה`], 'כמה קלפים לנועה?'],
      [`לאיתי יש $${fmt(n)}$ קלפים, ולנועה יש $${b}$ קלפים. פי כמה יותר קלפים יש לאיתי?`, a, '', '"פי כמה" = כמה פעמים הקטן נכנס בגדול: מחלקים.', `${fmt(n)} : ${b} = ${a}`, `${b} × ${a} = ${fmt(n)}`, [n, [':', b, a]], [`איתי: $${fmt(n)}$`, `נועה: $${b}$`], 'פי כמה?']][k];
    return story({ text: Q[0], ans: Q[1], unit: Q[2], steps: [Q[3], `$${Q[4]}$`], viz: { ...V, flow: Q[6], know: Q[7], ask: Q[8], eqs: [Q[4]], check: Q[5] } });
  } },
  'g4-m-two': { topic: 'mdword4', name: 'בעיה דו-שלבית עם כפל', make: (o = {}) => {
    const k = o.k ?? rnd(0, 2);
    if (k === 2) {
      const a = o.a ?? rnd(3, 6), b = o.b ?? rnd(4, 9) * 5, n = a * b, bill = o.c ?? (Math.floor(n / 100) + 1) * 100;
      return story({ text: `קנו $${a}$ ספרים, כל ספר ב-$${b}$ ש"ח, ושילמו ב-$${bill}$ ש"ח. כמה עודף קיבלו?`, ans: bill - n, unit: NIS, steps: [`מחיר כל הספרים: $${a} × ${b} = ${n}$`, `העודף: $${bill} − ${n} = ${bill - n}$`], viz: { rows: [{ label: '', segs: [...Array.from({ length: a }, () => ({ v: b })), { v: bill - n, q: true }] }], total: { v: bill }, flow: [b, ['×', a, n], [`${bill} −`, n, bill - n]], know: [`$${a}$ ספרים`, `מחיר ספר: $${b}$`, `שילמו: $${bill}$`], ask: 'כמה עודף?', eqs: [`${a} × ${b} = ${n}`, `${bill} − ${n} = ${bill - n}`], check: `${bill - n} + ${n} = ${bill}` } });
    }
    const a = o.a ?? rnd(3, 9), b = o.b ?? rnd(4, 9), n = a * b, c = o.c ?? rnd(3, k ? Math.min(15, n - 3) : 15), r = k ? n - c : n + c;
    const t = k ? `קנו $${a}$ חבילות בלונים, ובכל חבילה $${b}$ בלונים. $${c}$ בלונים התפוצצו. כמה בלונים נשארו?` : `באולם $${a}$ שולחנות, וליד כל שולחן $${b}$ כיסאות. ליד הקיר יש עוד $${c}$ כיסאות. כמה כיסאות יש בסך הכול?`, s = k ? '−' : '+';
    return story({ text: t, ans: r, unit: k ? 'בלונים' : 'כיסאות', steps: [`קודם כופלים: $${a} × ${b} = ${n}$`, `אחר כך ${k ? 'מחסרים' : 'מוסיפים'}: $${n} ${s} ${c} = ${r}$`, `בתרגיל אחד: $${a} × ${b} ${s} ${c} = ${r}$`], viz: { rows: k ? [{ label: 'קנו', same: true, segs: Array.from({ length: a }, () => ({ v: b })) }, { label: '', segs: [{ v: r, q: true }, { v: c }] }] : [{ label: '', segs: [{ v: n }, { v: c }] }], total: k ? undefined : { v: r, q: true }, flow: [b, ['×', a, n], [s, c, r]], know: [`$${a}$ קבוצות של $${b}$`, `${k ? 'התפוצצו' : 'עוד'}: $${c}$`], ask: k ? 'כמה נשארו?' : 'כמה בסך הכול?', eqs: [`${a} × ${b} = ${n}`, `${n} ${s} ${c} = ${r}`], check: `${r} ${k ? '+' : '−'} ${c} = ${n}` } });
  } },

  // ================= 14. diagonals =================
  'g4-d-is': { topic: 'diag4', name: 'האם זה אלכסון?', make: (o = {}) => {
    const n = o.n ?? rnd(4, 6), k = o.k ?? pick(['diag', 'diag', 'side', 'mid']), i = rnd(0, n - 1);
    const seg = o.seg || (k === 'diag' ? pick(diagFrom(n, i)) : k === 'side' ? [i, (i + 1) % n] : [i, 'm', pick(Array.from({ length: n }, (_, j) => j).filter((j) => j !== i && j !== (i + n - 1) % n))]), yes = seg.length === 2 && allDiags(n).some(([a, b]) => (a === seg[0] && b === seg[1]) || (a === seg[1] && b === seg[0]));
    const opts = ['כן, זה אלכסון', 'לא, זו צלע של המצולע', 'לא, הקטע לא מגיע לקודקוד'], ans = yes ? opts[0] : seg.length === 2 ? opts[1] : opts[2];
    return { text: `במצולע שבסרטוט מסומן קטע באדום. האם הוא אלכסון?`, fig: { t: 'poly4q', n, seg }, parts: [choice('', opts, ans)], steps: ['אלכסון מחבר שני קודקודים שאינם שכנים (לא על אותה צלע).', ans + '.'], viz: { t: 'poly4', n, seg } };
  } },
  'g4-d-name': { topic: 'diag4', name: 'איזה קטע הוא אלכסון?', make: (o = {}) => {
    const n = o.n ?? rnd(4, 6), [i, j] = o.d || pick(allDiags(n)), good = VERT[i] + VERT[j], sides = shuffle(Array.from({ length: n }, (_, a) => VERT[a] + VERT[(a + 1) % n])).slice(0, 3);
    return { text: `איזה מהקטעים הוא אלכסון של ה${POLY[n]}?`, fig: { t: 'poly4q', n }, parts: [choice('', [good, ...sides].map((x) => `$${x}$`))], steps: ['מחפשים שני קודקודים שאינם שכנים.', `$${sides.join(', ')}$ הם צלעות.`, `$${good}$ הוא אלכסון.`], viz: { t: 'poly4', n, seg: [i, j] } };
  } },
  'g4-d-from': { topic: 'diag4', name: 'כמה אלכסונים מקודקוד אחד', make: (o = {}) => {
    const n = o.n ?? rnd(4, 7);
    return { text: `כמה אלכסונים אפשר למתוח מהקודקוד $A$ ב${POLY[n]}?`, fig: { t: 'poly4q', n }, parts: [num('', '', n - 3)], steps: [`ל${POLY[n]} יש $${n}$ קודקודים.`, 'אי אפשר למתוח אלכסון מ-A לעצמו, ולא לשני השכנים שלו.', `$${n} − 3 = ${n - 3}$`], viz: { t: 'poly4', n }, vstart: 1 };
  } },
  'g4-d-all': { topic: 'diag4', name: 'כמה אלכסונים בסך הכול', make: (o = {}) => {
    const n = o.n ?? pick([3, 4, 4, 5, 5, 6]), a = allDiags(n);
    return { text: `כמה אלכסונים יש ל${POLY[n]} בסך הכול? (כדאי לסרטט על דף)`, fig: { t: 'poly4q', n }, parts: [num('', '', a.length)], steps: n === 3 ? ['במשולש כל שני קודקודים הם שכנים.', 'לכן אין לו אלכסונים: $0$'] : [`מכל קודקוד יוצאים $${n - 3}$ אלכסונים.`, `סופרים בלי לספור פעמיים: $${a.map(([i, j]) => VERT[i] + VERT[j]).join(', ')}$`, `בסך הכול $${a.length}$`], viz: { t: 'poly4', n }, vstart: 2 };
  } },
  'g4-d-poly': { topic: 'diag4', name: 'שמות המצולעים', make: (o = {}) => {
    const n = o.n ?? rnd(4, 8);
    return { text: 'מה שם המצולע שבסרטוט?', fig: { t: 'poly4q', n }, parts: [choice('', [POLY[n], ...shuffle(Object.keys(POLY).map(Number).filter((x) => x !== n)).slice(0, 3).map((x) => POLY[x])])], steps: [`סופרים צלעות: $${n}$`, `מצולע עם $${n}$ צלעות נקרא ${POLY[n]}.`], viz: { t: 'poly4', n }, vstart: 3 };
  } },

  // ================= 15. parallel and perpendicular sides =================
  'g4-s-rel': { topic: 'sides4', name: 'מקבילות או מאונכות?', make: (o = {}) => {
    const shape = o.shape ?? pick(['rect', 'square', 'tilt', 'para', 'rhomb', 'trap', 'rtrap', 'kite', 'rtri', 'house', 'hex']), n = SHAPES[shape].pts.length;
    const want = pick(['par', 'perp', 'none']), all = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) all.push([i, j]);
    const hl = o.hl || pick(all.filter(([i, j]) => relation(shape, i, j) === want && (want === 'par' || j - i === 1 || j - i === n - 1)).concat(want === 'par' && pairs(shape, 'par').length ? [] : [[0, 1]])), r = relation(shape, ...hl), opts = ['מקבילות', 'מאונכות', 'לא מקבילות ולא מאונכות'], ans = opts[['par', 'perp', 'none'].indexOf(r)];
    return { text: 'מה הקשר בין הצלע האדומה לצלע הכחולה?', fig: { t: 'sides4q', shape, hl }, parts: [choice('', opts, ans)], steps: ['שואלים: האם הן ייפגשו אם נמשיך אותן? ואם כן, האם בזווית ישרה?', r === 'par' ? 'הן לא ייפגשו אף פעם, המרחק ביניהן קבוע.' : r === 'perp' ? 'הן נפגשות בזווית ישרה, כמו פינה של דף.' : 'הן נפגשות, אבל לא בזווית ישרה.', `הצלעות ${ans}.`], viz: { t: 'sides4', shape, hl } };
  } },
  'g4-s-find': { topic: 'sides4', name: 'איזו צלע מקבילה? איזו מאונכת?', make: (o = {}) => {
    const shape = o.shape ?? pick(['rect', 'square', 'para', 'trap', 'rtrap', 'rhomb', 'rtri', 'house']), n = SHAPES[shape].pts.length, all = Array.from({ length: n }, (_, i) => i);
    const c = ['par', 'perp'].flatMap((r) => all.flatMap((i) => { const m = all.filter((j) => j !== i && relation(shape, i, j) === r); return m.length ? [[i, r, m]] : []; }));
    const [i, r, m] = o.i != null ? c.find((x) => x[0] === o.i && x[1] === o.r) : pick(c), nm = (k) => `$${sideNm(shape, k)}$`, j = m[0], no = all.filter((k) => k !== i && !m.includes(k));
    return { text: `ב${SHAPES[shape].name} שבסרטוט, איזו צלע ${r === 'par' ? 'מקבילה' : 'מאונכת'} לצלע ${nm(i)}?`, fig: { t: 'sides4q', shape }, parts: [choice('', [nm(j), ...no.map(nm), ...(no.length ? [] : ['אין כזו'])])], steps: [r === 'par' ? `מחפשים צלע שלא תיפגש עם ${nm(i)} גם אם נמשיך את שתיהן.` : `מחפשים צלע שנפגשת עם ${nm(i)} בזווית ישרה.`, `זו הצלע ${nm(j)}`], viz: { t: 'sides4', shape, hl: [i, j] } };
  } },
  'g4-s-par': { topic: 'sides4', name: 'כמה זוגות של צלעות מקבילות', make: (o = {}) => countQ(o.shape ?? pick(['rect', 'square', 'tilt', 'para', 'rhomb', 'trap', 'rtrap', 'kite', 'tri', 'hex', 'house']), 'par') },
  'g4-s-perp': { topic: 'sides4', name: 'כמה זוגות של צלעות מאונכות', make: (o = {}) => countQ(o.shape ?? pick(['rect', 'square', 'tilt', 'para', 'trap', 'rtrap', 'rtri', 'tri']), 'perp') },
  'g4-s-who': { topic: 'sides4', name: 'לאיזה מצולע יש…', make: (o = {}) => {
    const Q = [['יש בדיוק זוג אחד של צלעות מקבילות', 'trap', ['rect', 'para', 'tri']], ['יש 2 זוגות של צלעות מקבילות, ואין צלעות מאונכות', 'para', ['rect', 'trap', 'square']], ['אין אף זוג של צלעות מקבילות', 'kite', ['rhomb', 'rect', 'trap']], ['יש 4 זוגות של צלעות מאונכות', 'rect', ['rhomb', 'trap', 'rtri']], ['יש צלעות מאונכות, אבל אין צלעות מקבילות', 'rtri', ['rect', 'para', 'trap']]][o.q ?? rnd(0, 4)];
    const nm = (s) => SHAPES[s].name;
    return { text: `לאיזה מצולע ${Q[0]}?`, parts: [choice('', [nm(Q[1]), ...Q[2].map(nm)])], steps: ['מציירים כל מצולע ובודקים זוג אחרי זוג.', `${nm(Q[1])}: צלעות מקבילות $${pairs(Q[1], 'par').length}$ זוגות, צלעות מאונכות $${pairs(Q[1], 'perp').length}$ זוגות.`], viz: { t: 'sides4', shape: Q[1] }, vstart: 1 };
  } },
};

// ---------- shared makers ----------
function orderQ(list, desc) {
  const l = list || until(() => { const a = big(5), d = digs(a).reverse(), sw = (i, j) => { const x = d.slice(); [x[i], x[j]] = [x[j], x[i]]; return +x.join(''); }; return shuffle([a, sw(1, 2), sw(3, 4), pick([sw(0, 1), a * 10, a + 100]), Math.floor(a / 10)]); }, (x) => new Set(x).size === x.length && x.every((y) => y >= 1000 && y <= 1e6));
  const s = [...l].sort((a, b) => (desc ? b - a : a - b)), S = desc ? '>' : '<';
  return { text: `סדרו את המספרים בסדר ${desc ? 'יורד (מהגדול לקטן)' : 'עולה (מהקטן לגדול)'}. לוחצים על המספרים לפי הסדר:`, parts: [{ kind: 'order', options: list ? l : shuffle(l), ans: s, desc }],
    steps: ['קודם בודקים כמה ספרות יש בכל מספר: פחות ספרות = מספר קטן יותר.', `באותו מספר ספרות משווים משמאל לימין. מתחילים מה${desc ? 'גדול' : 'קטן'} ביותר: $${fmt(s[0])}$`, `$${s.map(fmt).join(` ${S} `)}$`], viz: { t: 'nord', list: l, desc }, vstart: 1 };
}
function roundQ(o, to) {
  const n = o.n ?? until(() => (to === 10 ? pick([rnd(101, 999), rnd(1001, 9999)]) : to === 100 ? rnd(1001, 99999) : big()), (x) => x % to && x > to && (x % to) / to !== 0.5 || Math.random() < 0.02), lo = Math.floor(n / to) * to, hi = lo + to, k = String(to).length - 1, j = digs(n)[k - 1], r = j >= 5 ? hi : lo;
  return { text: `עגלו ל${ROUND_NAME[to]}:`, ex: `${fmt(n)} ≈ □`, parts: [num('', '', r)], steps: [`המספר נמצא בין $${fmt(lo)}$ ל-$${fmt(hi)}$`, `הספרה השופטת (מימין לספרת ${thePlace(k)}) היא $${j}$: ${j >= 5 ? '5 או יותר, מעגלים למעלה' : 'פחות מ-5, מעגלים למטה'}.`, `$${fmt(n)} ≈ ${fmt(r)}$`], viz: { t: 'round4', n, to } };
}
const pieces = (e) => { const t = e.replace(/[()]/g, '').split(' '), out = []; for (let i = 1; i < t.length; i += 2) out.push(`${t[i - 1]} ${t[i]} ${t[i + 1]}`); return out; };
function tensMul(a, b) {
  const x = isTens(a) ? a / 10 : a, y = b / 10, two = isTens(a);
  return { text: 'חשבו:', ex: `${a} × ${b} = □`, parts: [num('', '', a * b)], steps: [`בלי האפסים: $${x} × ${y} = ${x * y}$`, two ? 'מחזירים שני אפסים: אחד מכל מספר.' : 'מחזירים את האפס.', `$${a} × ${b} = ${fmt(a * b)}$`], viz: { t: 'tens4', op: 'mul', a, b } };
}
function tensDiv(a, b) {
  const both = isTens(b);
  return { text: 'חשבו:', ex: `${fmt(a)} : ${b} = □`, parts: [num('', '', a / b)], steps: [both ? `מורידים 0 אחד מכל מספר: $${a / 10} : ${b / 10}$` : `בלי האפס: $${a / 10} : ${b} = ${a / 10 / b}$`, both ? `$${a / 10} : ${b / 10} = ${a / b}$` : 'מחזירים את האפס לתוצאה.', `$${fmt(a)} : ${b} = ${a / b}$, כי $${b} × ${a / b} = ${fmt(a)}$`], viz: { t: 'tens4', op: 'div', a, b } };
}
function zeroQ(a, op, b) {
  const s = { a, op, b }, v = op === '×' ? a * b : op === ':' ? a / b : op === '+' ? a + b : a - b;
  return { text: 'חשבו:', ex: `${fmt(a)} ${op} ${fmt(b)} = □`, parts: [num('', '', v)], steps: [`הכלל: ${zeroRule(s)}.`, `$${fmt(a)} ${op} ${fmt(b)} = ${fmt(v)}$`], viz: { t: 'zero4', ...s } };
}
function countQ(shape, r) {
  const p = pairs(shape, r), w = r === 'par' ? 'מקבילות' : 'מאונכות';
  return { text: `כמה זוגות של צלעות ${w} יש למצולע שבסרטוט?`, fig: { t: 'sides4q', shape }, parts: [num('', '', p.length)], steps: [r === 'par' ? 'בודקים כל צלע מול הצלעות שלא נוגעות בה: האם המרחק ביניהן קבוע?' : 'מחפשים פינות עם זווית ישרה. כל פינה כזו היא זוג צלעות מאונכות.', p.length ? `הזוגות: $${p.map(([i, j]) => `${sideNm(shape, i)} ${r === 'par' ? '∥' : '⊥'} ${sideNm(shape, j)}`).join(' , ')}$` : `אין כאן צלעות ${w}.`, `התשובה: $${p.length}$`], viz: { t: 'sides4', shape }, vstart: r === 'par' ? 1 : 2 };
}
