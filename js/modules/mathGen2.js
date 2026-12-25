// Question generators for Itamar's second math unit (grade 8, test 29.12): congruent triangles (SAS, ASA),
// percent change, reading charts and frequency tables. Merged into GEN by mathGen.js; same question shape:
// { text, parts: [{ label, q, kind: num|frac|choice, ans, unit, options }], steps, viz, vstart, fig? }.
// `fig` is a viz spec drawn with the question (the triangles, the chart or the table the question is about).
import { fmt, gcd } from '../viz/math.js';
import { sideName, angName, elName } from '../viz/math2.js';
import { shuffle, pick } from '../ui.js';

const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const R2 = (n) => Math.round(n * 100) / 100;
const num = (label, q, ans, unit = '', o = {}) => ({ label, q, kind: 'num', ans, unit, ...o });
const choice = (label, q, options, ans) => ({ label, q, kind: 'choice', options: shuffle([...new Set(options)]), ans });
const frac = (a, b) => { const g = gcd(a, b) || 1; return [a / g, b / g]; };
const fracTxt = (a, b) => { const [x, y] = frac(a, b); return y === 1 ? `${x}` : `${x}/${y}`; };
const sum = (a) => a.reduce((x, y) => x + y, 0);

export const TOPICS2 = {
  cong: { title: 'חפיפת משולשים', icon: '🔺' },
  pchange: { title: 'שינוי באחוזים', icon: '📈' },
  graphs: { title: 'תרשימים: קריאה והצגת נתונים', icon: '📊' },
  freq: { title: 'שכיחות ושכיחות יחסית', icon: '🧮' },
};

// ---------------- congruent triangles: geometry ----------------
const THM = { SAS: 'צ.ז.צ', ASA: 'ז.צ.ז' };
const THM_OPTS = ['צ.ז.צ', 'ז.צ.ז', 'אי אפשר לקבוע לפי הנתונים'];
const LETTERS = 'ABCDEFGHKLMNPRSTUVWXYZ'.split('');
const deg = (r) => (r * 180) / Math.PI, rad = (d) => (d * Math.PI) / 180;
function randAngles() {
  for (;;) {
    const a = rnd(35, 85), b = rnd(35, 85), c = 180 - a - b;
    if (c >= 30 && Math.abs(a - b) >= 8 && Math.abs(a - c) >= 8 && Math.abs(b - c) >= 8) return [a, b, c];
  }
}
// unit triangle with angles A[0..2] at vertices 0..2, side 0→1 of length 1 (y up)
function shape(A) {
  const r = Math.sin(rad(A[1])) / Math.sin(rad(A[2]));
  return [[0, 0], [1, 0], [r * Math.cos(rad(A[0])), r * Math.sin(rad(A[0]))]];
}
const sideLens = (P) => [0, 1, 2].map((i) => Math.hypot(P[(i + 1) % 3][0] - P[i][0], P[(i + 1) % 3][1] - P[i][1]));
// two congruent triangles, t1[i] ↔ t2[i]. A shared vertex at the same index → the second is the point reflection (a bow tie).
function twoTris(t1, t2, A, o = {}) {
  const U = shape(A), k = 170 / Math.max(...sideLens(U));
  const p1 = U.map(([x, y]) => [x * k, -y * k]);
  const sh = t1.findIndex((n, i) => n === t2[i]);
  let p2;
  if (sh >= 0) p2 = p1.map(([x, y]) => [2 * p1[sh][0] - x, 2 * p1[sh][1] - y]);
  else {
    const th = rad(o.rot ?? pick([60, 90, 120, 150, 180, 210, 240, 270])), mir = o.mirror ?? Math.random() < 0.5;
    const q = p1.map(([x, y]) => [mir ? -x : x, y]).map(([x, y]) => [x * Math.cos(th) - y * Math.sin(th), x * Math.sin(th) + y * Math.cos(th)]);
    const bx = Math.max(...p1.map((p) => p[0])) + 70 - Math.min(...q.map((p) => p[0]));
    const cy1 = (Math.max(...p1.map((p) => p[1])) + Math.min(...p1.map((p) => p[1]))) / 2, cy2 = (Math.max(...q.map((p) => p[1])) + Math.min(...q.map((p) => p[1]))) / 2;
    p2 = q.map(([x, y]) => [x + bx, y + cy1 - cy2]);
  }
  const all = [...p1, ...p2], mx = Math.min(...all.map((p) => p[0])) - 34, my = Math.min(...all.map((p) => p[1])) - 34;
  const pts = {};
  t1.forEach((n, i) => { pts[n] = p1[i].map((v, j) => Math.round(v - (j ? my : mx))); });
  t2.forEach((n, i) => { pts[n] = p2[i].map((v, j) => Math.round(v - (j ? my : mx))); });
  const W = Math.max(...Object.values(pts).map((p) => p[0])) + 34, H = Math.max(...Object.values(pts).map((p) => p[1])) + 34;
  return { pts, W, H, sep: sh < 0, U };
}
const letters6 = () => { const L = shuffle(LETTERS).slice(0, 6); return [L.slice(0, 3).sort(), shuffle(L.slice(3))]; };
const PAT = {
  SAS: (i) => [{ k: 's', i: (i + 2) % 3 }, { k: 'a', i }, { k: 's', i }],
  ASA: (i) => [{ k: 'a', i }, { k: 's', i }, { k: 'a', i: (i + 1) % 3 }],
  SSA: (i) => [{ k: 's', i: (i + 2) % 3 }, { k: 's', i }, { k: 'a', i: (i + 1) % 3 }],
  AAA: () => [{ k: 'a', i: 0 }, { k: 'a', i: 1 }, { k: 'a', i: 2 }],
};
function thmOf(g) {
  const S = g.filter((e) => e.k === 's').map((e) => e.i), A = g.filter((e) => e.k === 'a').map((e) => e.i);
  if (S.length === 2 && A.length === 1) return S.includes(A[0]) && S.includes((A[0] + 2) % 3) ? 'SAS' : null;
  if (S.length === 1 && A.length === 2) return A.includes(S[0]) && A.includes((S[0] + 1) % 3) ? 'ASA' : null;
  return null;
}
const eqOf = (t1, t2, e, three) => `${elName(t1, e, three)} = ${elName(t2, e, three)}`;
const stmt = (t1, t2) => `Δ${t1.join('')} ≅ Δ${t2.join('')}`;
// wrong orders of t2 for "which statement is right"
const wrongOrders = (t2, n) => shuffle([[0, 2, 1], [1, 0, 2], [2, 1, 0], [1, 2, 0], [2, 0, 1]]).slice(0, n).map((p) => p.map((i) => t2[i]));
// real measures of the drawn triangle (sides rounded to whole units, angles to degrees)
const measures = (A, base) => { const L = sideLens(shape(A)); return { s: L.map((x) => Math.round((x / L[0]) * base)), a: A }; };
const valsFor = (g, M) => g.flatMap((e) => [0, 1].map((t) => ({ t, k: e.k, i: e.i, txt: e.k === 's' ? `${M.s[e.i]}` : `${M.a[e.i]}°` })));
function whyNot(g, t1) {
  if (g.every((e) => e.k === 'a')) return 'שלוש זוויות שוות לא מספיקות: גם משולש קטן ומשולש גדול יכולים להיות עם אותן זוויות.';
  const a = g.find((e) => e.k === 'a');
  return `${angName(t1, a.i)} לא נמצאת בין שתי הצלעות הנתונות, ואין משפט חפיפה "צ.צ.ז". לכן אי אפשר לקבוע.`;
}
function thmSteps(g, t1, t2, thm, three) {
  const lines = g.map((e) => `$${eqOf(t1, t2, e, three)}$${e.why ? ` (${e.why})` : ''}`);
  if (!thm) return [`הנתונים: ${lines.join(', ')}.`, whyNot(g, t1)];
  const mid = thm === 'SAS' ? g.find((e) => e.k === 'a') : g.find((e) => e.k === 's');
  return [`הנתונים: ${lines.join(', ')}.`,
    thm === 'SAS' ? `הזווית $${elName(t1, mid, three)}$ נמצאת בין שתי הצלעות $${sideName(t1, (mid.i + 2) % 3)}$ ו-$${sideName(t1, mid.i)}$.` : `הצלע $${sideName(t1, mid.i)}$ נמצאת בין שתי הזוויות, בקודקודים $${t1[mid.i]}$ ו-$${t1[(mid.i + 1) % 3]}$.`,
    `לכן $${stmt(t1, t2)}$ לפי משפט ${THM[thm]}.`];
}

// figures where the two triangles share a side or a vertex (the book's "צלע משותפת" and the bow tie)
const TPL = {
  kite: { pts: { A: [260, 24], B: [140, 122], C: [260, 222], D: [380, 122] }, tris: [['A', 'B', 'C'], ['A', 'D', 'C']], shared: 2, W: 520, H: 250,
    intro: 'בסרטוט מרובע ABCD והאלכסון AC.',
    v: { SAS: [{ k: 's', i: 0 }, { k: 'a', i: 0 }, { k: 's', i: 2, why: 'צלע משותפת' }], ASA: [{ k: 'a', i: 0 }, { k: 's', i: 2, why: 'צלע משותפת' }, { k: 'a', i: 2 }] } },
  iso: { pts: { A: [260, 24], B: [110, 214], D: [260, 214], C: [410, 214] }, tris: [['A', 'B', 'D'], ['A', 'C', 'D']], shared: 2, W: 520, H: 250,
    intro: 'בסרטוט משולש ABC, והקטע AD יורד מהקודקוד A אל הצלע BC.',
    v: { SAS: [{ k: 's', i: 1 }, { k: 'a', i: 2 }, { k: 's', i: 2, why: 'צלע משותפת' }], ASA: [{ k: 'a', i: 0 }, { k: 's', i: 2, why: 'צלע משותפת' }, { k: 'a', i: 2 }] } },
  bow: { pts: { A: [120, 30], B: [120, 215], E: [260, 122], C: [400, 215], D: [400, 30] }, tris: [['A', 'E', 'B'], ['C', 'E', 'D']], W: 520, H: 245, lab: { E: [0, -26] },
    intro: 'בסרטוט הקטעים AC ו-BD נחתכים בנקודה E.',
    v: { SAS: [{ k: 's', i: 0 }, { k: 'a', i: 1, why: 'זוויות קודקודיות' }, { k: 's', i: 1 }], ASA: [{ k: 'a', i: 0 }, { k: 's', i: 0 }, { k: 'a', i: 1, why: 'זוויות קודקודיות' }] } },
  para: { pts: { A: [170, 30], B: [110, 210], C: [350, 210], D: [410, 30] }, tris: [['A', 'B', 'D'], ['C', 'D', 'B']], shared: 1, W: 520, H: 245,
    intro: 'בסרטוט מרובע ABCD והאלכסון BD.',
    v: { SAS: [{ k: 's', i: 0 }, { k: 'a', i: 1 }, { k: 's', i: 1, why: 'צלע משותפת' }], ASA: [{ k: 'a', i: 1 }, { k: 's', i: 1, why: 'צלע משותפת' }, { k: 'a', i: 2 }] } },
};
const tplSpec = (T, g, thm) => ({ t: 'cong', pts: T.pts, tris: T.tris, shared: T.shared, W: T.W, H: T.H, lab: T.lab, three: true, given: g, thm });
const givenText = (T, g) => g.filter((e) => !e.why).map((e) => `$${eqOf(T.tris[0], T.tris[1], e, true)}$`).join(', ');


// Quantities a percent change can happen to (not only prices). s = the quantity's name in the sentence, f = feminine,
// up/down = past verbs, u = unit after a number in the text and the answer, int = whole numbers only, Ns = start values.
const CTX = {
  price: { icon: '🏷️', s: 'המחיר', start: (N) => `מחירו של מוצר היה ${fmt(N)} ש"ח.`, up: 'עלה', down: 'ירד', upN: 'התייקר', downN: 'הוזל', u: 'ש"ח', qNew: 'מה המחיר החדש?', qOrig: 'מה היה המחיר לפני השינוי?', Ns: [40, 60, 80, 120, 150, 200, 240, 260, 300, 500, 800] },
  num: { icon: '🔢', s: 'המספר', start: (N) => `נתון המספר $${fmt(N)}$.`, up: 'גדל', down: 'קטן', u: '', qNew: 'מה המספר שהתקבל?', qOrig: 'מה היה המספר בהתחלה?', Ns: [20, 30, 40, 50, 80, 120, 200] },
  books: { icon: '📚', s: 'מספר הספרים בספרייה', start: (N) => `בספרייה היו ${fmt(N)} ספרים.`, up: 'גדל', down: 'קטן', u: 'ספרים', int: true, qNew: 'כמה ספרים יש עכשיו?', qOrig: 'כמה ספרים היו בספרייה לפני השינוי?', Ns: [200, 240, 400, 500, 600, 800, 1200] },
  pupils: { now: 'השנה', icon: '🧑‍🎓', s: 'מספר התלמידים בבית הספר', start: (N) => `בבית ספר למדו בשנה שעברה ${fmt(N)} תלמידים.`, up: 'גדל', down: 'קטן', u: 'תלמידים', int: true, qNew: 'כמה תלמידים לומדים השנה?', qOrig: 'כמה תלמידים למדו בשנה שעברה?', Ns: [300, 400, 500, 600, 800, 1000] },
  visitors: { now: 'החודש', icon: '🎟️', s: 'מספר המבקרים במוזיאון', start: (N) => `בחודש שעבר ביקרו במוזיאון ${fmt(N)} מבקרים.`, up: 'גדל', down: 'קטן', u: 'מבקרים', int: true, qNew: 'כמה מבקרים היו החודש?', qOrig: 'כמה מבקרים היו בחודש שעבר?', Ns: [1200, 1500, 2000, 2400, 3000, 5000] },
  apples: { now: 'השנה', icon: '🍎', s: 'משקל התפוחים שנקטפו', start: (N) => `בשנה שעברה נקטפו במטע ${fmt(N)} ק"ג תפוחים.`, up: 'גדל', down: 'קטן', u: 'ק"ג', qNew: 'כמה ק"ג תפוחים נקטפו השנה?', qOrig: 'כמה ק"ג נקטפו בשנה שעברה?', Ns: [400, 500, 800, 1000, 1200, 2000] },
  water: { icon: '💧', s: 'כמות המים במיכל', f: true, start: (N) => `במיכל היו ${fmt(N)} ליטר מים.`, up: 'גדלה', down: 'קטנה', u: 'ליטר', qNew: 'כמה ליטר מים יש עכשיו במיכל?', qOrig: 'כמה ליטר מים היו במיכל בהתחלה?', Ns: [40, 60, 80, 120, 200, 500] },
  plant: { icon: '🌱', s: 'גובה הצמח', start: (N) => `גובהו של צמח היה ${fmt(N)} ס"מ.`, up: 'גדל', down: 'קטן', u: 'ס"מ', onlyUp: true, qNew: 'מה גובה הצמח עכשיו?', qOrig: 'מה היה גובה הצמח בהתחלה?', Ns: [20, 30, 40, 50, 60, 80] },
  town: { now: 'היום', icon: '🏘️', s: 'מספר התושבים ביישוב', start: (N) => `ביישוב גרו לפני חמש שנים ${fmt(N)} תושבים.`, up: 'גדל', down: 'קטן', u: 'תושבים', int: true, qNew: 'כמה תושבים גרים ביישוב היום?', qOrig: 'כמה תושבים גרו ביישוב לפני חמש שנים?', Ns: [2000, 2500, 4000, 5000, 8000] },
  salary: { icon: '💼', s: 'המשכורת', f: true, start: (N) => `משכורתה של יעל הייתה ${fmt(N)} ש"ח.`, up: 'עלתה', down: 'ירדה', u: 'ש"ח', onlyUp: true, qNew: 'מה משכורתה עכשיו?', qOrig: 'מה הייתה משכורתה לפני השינוי?', Ns: [6000, 7000, 8000, 9000, 10000] },
  run: { now: 'השבוע', icon: '🏃', s: 'המרחק שרץ נועם', start: (N) => `בשבוע שעבר רץ נועם ${fmt(N)} ק"מ.`, up: 'גדל', down: 'קטן', u: 'ק"מ', qNew: 'כמה ק"מ רץ השבוע?', qOrig: 'כמה ק"מ רץ בשבוע שעבר?', Ns: [10, 20, 30, 40, 50] },
};
const CTX_ST = ['price', 'num', 'books', 'salary']; // the old `st` numbers in sheet args
const ctxOf = (o, skip = []) => CTX[o.c || (o.st != null ? CTX_ST[o.st] : null) || pick(Object.keys(CTX).filter((k) => !skip.includes(k)))];
const isPrice = (C) => C.u === 'ש"ח';
const verb = (C, p) => (p > 0 ? C.up : C.down);
const pctOK = (C, p) => !(C.onlyUp && p < 0);
const wholeOK = (C, ...xs) => (C.int ? xs.every((x) => Math.abs(x - Math.round(x)) < 1e-9) : xs.every((x) => Math.abs(x * 100 - Math.round(x * 100)) < 1e-7));
const isNow = (C) => (C.f ? 'היא' : 'הוא');
const qfig = (C, N, steps, hide, hideP) => ({ t: 'pq', N, steps, unit: C.u, icon: C.icon, hide, hideP });
const pviz = (C, N, steps, find) => ({ t: 'pchange', N, steps, unit: C.u, icon: C.icon, find });
const PS1 = [5, 10, 15, 20, 25, 30, 40, 50, -5, -10, -15, -20, -25, -30, -35, -40, -50];

export const GEN2 = {
  // ---------------- congruent triangles ----------------
  'g-corr': { topic: 'cong', name: 'התאמה בין צלעות וזוויות', make: (o = {}) => {
    let t1 = o.n1?.split(''), t2 = o.n2?.split('');
    if (!t1) { [t1, t2] = letters6(); const p = shuffle([0, 1, 2]); t1 = p.map((i) => t1[i]); t2 = p.map((i) => t2[i]); }
    const sides = shuffle([[0, 1], [1, 2], [0, 2]]).slice(0, 2), a = o.a ?? rnd(0, 2);
    const sn = (t, [p, q]) => `${t[p]}${t[q]}`;
    const parts = [
      ...sides.map((s, k) => choice(['א', 'ב'][k], `$${sn(t1, s)} = ?$`, [[0, 1], [1, 2], [0, 2]].map((x) => sn(t2, x)), sn(t2, s))),
      choice('ג', `$∢${t1[a]} = ?$`, t2.map((n) => `∢${n}`), `∢${t2[a]}`),
    ];
    const P = twoTris(t1, t2, randAngles());
    return { text: `נתון: $${stmt(t1, t2)}$ (החפיפה רשומה בהתאמה). השלימו:`, parts,
      steps: ['הסדר של האותיות קובע את ההתאמה: הראשונה מתאימה לראשונה, השנייה לשנייה, השלישית לשלישית.', `${t1.map((n, i) => `$${n} ↔ ${t2[i]}$`).join(' · ')}`,
        ...sides.map((s) => `הצלע $${sn(t1, s)}$ (האותיות במקומות ${s[0] + 1} ו-${s[1] + 1}) מתאימה ל-$${sn(t2, s)}$.`), `$∢${t1[a]}$ במקום ${a + 1}, ולכן $∢${t1[a]} = ∢${t2[a]}$.`],
      viz: { t: 'cong', ...P, tris: [t1, t2], given: [], thm: 'stmt' }, vstart: 1 };
  } },
  'g-notation': { topic: 'cong', name: 'רישום החפיפה בהתאמה', make: (o = {}) => {
    const [t1, t2] = letters6(), thm = o.thm || pick(['SAS', 'ASA']), g = PAT[thm](rnd(0, 2)), A = randAngles();
    const P = twoTris(t1, t2, A), fig = { t: 'cong', ...P, tris: [t1, t2], given: g, thm };
    const sorted = [...t2].sort();
    return { text: 'שני המשולשים בסרטוט חופפים. הסימונים מראים אילו צלעות ואילו זוויות שוות.', fig,
      parts: [choice('א', 'איזה רישום של החפיפה נכון (בהתאמה)?', [stmt(t1, t2), ...wrongOrders(t2, 2).map((w) => stmt(t1, w)), stmt(t1, sorted)], stmt(t1, t2)),
        choice('ב', 'לפי איזה משפט חפיפה?', THM_OPTS.slice(0, 2), THM[thm])],
      steps: ['מתחילים מהסימונים: צלע עם קו אחד מתאימה לצלע עם קו אחד, זווית עם קשת אחת לזווית עם קשת אחת.',
        `לכן ${t1.map((n, i) => `$${n} ↔ ${t2[i]}$`).join(', ')}.`, `כותבים את המשולש השני באותו סדר: $${stmt(t1, t2)}$.`, ...thmSteps(g, t1, t2, thm).slice(1, 2), `המשפט: ${THM[thm]}.`],
      viz: fig, vstart: 1 };
  } },
  'g-which': { topic: 'cong', name: 'לפי איזה משפט?', make: (o = {}) => {
    const [t1, t2] = letters6(), pat = o.pat || pick(['SAS', 'SAS', 'ASA', 'ASA', 'SSA', 'AAA']), g = PAT[pat](rnd(0, 2)), thm = thmOf(g), A = randAngles();
    const P = twoTris(t1, t2, A), byVal = o.byVal ?? Math.random() < 0.5;
    const fig = { t: 'cong', ...P, tris: [t1, t2], given: byVal ? [] : g, vals: byVal ? valsFor(g, measures(A, rnd(5, 9))) : [], thm };
    return { text: `${byVal ? 'בסרטוט שני משולשים, והמידות המסומנות עליהם.' : 'בסרטוט שני משולשים. סימונים זהים מראים צלעות שוות וזוויות שוות.'} האם אפשר לקבוע שהמשולשים חופפים? לפי איזה משפט?`, fig,
      parts: [choice('', '', THM_OPTS, thm ? THM[thm] : THM_OPTS[2])],
      steps: thmSteps(g, t1, t2, thm), viz: { ...fig, given: g }, vstart: 3 };
  } },
  'g-add': { topic: 'cong', name: 'מה צריך להוסיף?', make: (o = {}) => {
    const [t1, t2] = letters6(), i = rnd(0, 2), c = o.c ?? rnd(0, 3);
    // c: 0 side+angle→SAS, 1 side+angle→ASA, 2 two sides→SAS, 3 two angles→ASA
    const cases = [
      [[{ k: 's', i }, { k: 'a', i }], { k: 's', i: (i + 2) % 3 }, 'SAS'],
      [[{ k: 's', i }, { k: 'a', i }], { k: 'a', i: (i + 1) % 3 }, 'ASA'],
      [[{ k: 's', i: (i + 2) % 3 }, { k: 's', i }], { k: 'a', i }, 'SAS'],
      [[{ k: 'a', i }, { k: 'a', i: (i + 1) % 3 }], { k: 's', i }, 'ASA'],
    ];
    const [g, add, thm] = cases[c];
    const rest = [0, 1, 2].flatMap((j) => [{ k: 's', i: j }, { k: 'a', i: j }]).filter((e) => !g.some((x) => x.k === e.k && x.i === e.i) && !(e.k === add.k && e.i === add.i));
    const P = twoTris(t1, t2, randAngles());
    const all = [...g, add];
    return { text: `בסרטוט $${stmt(t1, t2)}$ (בהתאמה) מסומנים שני נתונים: ${g.map((e) => `$${eqOf(t1, t2, e)}$`).join(' ו-')}. איזה נתון צריך להוסיף כדי שהמשולשים יהיו חופפים לפי משפט ${THM[thm]}?`,
      fig: { t: 'cong', ...P, tris: [t1, t2], given: g, thm: null },
      parts: [choice('', '', [eqOf(t1, t2, add), ...shuffle(rest).slice(0, 3).map((e) => eqOf(t1, t2, e))], eqOf(t1, t2, add))],
      steps: [thm === 'SAS' ? 'צ.ז.צ: שתי צלעות והזווית שביניהן.' : 'ז.צ.ז: שתי זוויות והצלע שביניהן.',
        add.k === 's' ? `חסרה צלע שיוצאת מהקודקוד ${thm === 'SAS' ? 'של הזווית' : ''}: $${eqOf(t1, t2, add)}$.` : `חסרה ${thm === 'SAS' ? 'הזווית שבין שתי הצלעות' : 'הזווית בקצה השני של הצלע'}: $${eqOf(t1, t2, add)}$.`,
        `עם שלושת הנתונים: ${all.map((e) => `$${eqOf(t1, t2, e)}$`).join(', ')}, המשולשים חופפים לפי ${THM[thm]}.`],
      viz: { t: 'cong', ...P, tris: [t1, t2], given: [...g, add], thm }, vstart: 3 };
  } },
  'g-common': { topic: 'cong', name: 'צלע משותפת וזוויות קודקודיות', make: (o = {}) => {
    const T = TPL[o.tpl || pick(Object.keys(TPL))], thm = o.thm || pick(['SAS', 'ASA']), g = T.v[thm];
    const [t1, t2] = T.tris, c = g.find((e) => e.why);
    const fig = tplSpec(T, g, thm);
    return { text: `${T.intro} נתון: ${givenText(T, g)} (מסומן בסרטוט).`, fig,
      parts: [choice('א', `למה $${eqOf(t1, t2, c, true)}$?`, ['צלע משותפת', 'זוויות קודקודיות', 'זוויות מתאימות', 'זה נתון בשאלה'], c.why),
        choice('ב', 'לפי איזה משפט המשולשים חופפים?', THM_OPTS.slice(0, 2), THM[thm]),
        choice('ג', 'איזה רישום נכון?', [stmt(t1, t2), ...wrongOrders(t2, 2).map((w) => stmt(t1, w))], stmt(t1, t2))],
      steps: [c.why === 'צלע משותפת' ? `הצלע $${elName(t1, c, true)}$ שייכת לשני המשולשים: צלע משותפת, היא שווה לעצמה.` : `$${elName(t1, c, true)}$ ו-$${elName(t2, c, true)}$ נמצאות זו מול זו בנקודת החיתוך: זוויות קודקודיות שוות.`,
        ...thmSteps(g, t1, t2, thm, true).slice(1)],
      viz: fig, vstart: 1 };
  } },
  'g-calc': { topic: 'cong', name: 'חישוב במשולשים חופפים', make: (o = {}) => {
    let t1 = o.n1?.split(''), t2 = o.n2?.split('');
    if (!t1) [t1, t2] = letters6();
    let { i, A1, j, B1, k, s } = o;
    let A;
    if (i == null) { A = randAngles(); i = rnd(0, 2); j = (i + rnd(1, 2)) % 3; A1 = A[i]; B1 = A[j]; k = rnd(0, 2); s = rnd(4, 12); }
    else { A = [0, 0, 0]; A[i] = A1; A[j] = B1; A[3 - i - j] = 180 - A1 - B1; }
    const m = 3 - i - j, third = 180 - A1 - B1;
    const P = twoTris(t1, t2, A);
    const fig = { t: 'cong', ...P, tris: [t1, t2], given: [], thm: 'stmt',
      vals: [{ t: 0, k: 'a', i, txt: `${A1}°` }, { t: 1, k: 'a', i: j, txt: `${B1}°` }, { t: 0, k: 's', i: k, txt: `${s}` }] };
    return { text: `נתון: $${stmt(t1, t2)}$ (בהתאמה). $∢${t1[i]} = ${A1}°$, $∢${t2[j]} = ${B1}°$, $${sideName(t1, k)} = ${s}$ ס"מ (הסרטוט לא בקנה מידה).`, fig,
      parts: [num('א', `$∢${t1[j]}$`, B1, '°'), num('ב', `$∢${t2[m]}$`, third, '°'), num('ג', `$${sideName(t2, k)}$`, s, 'ס"מ')],
      steps: [`לפי ההתאמה: $∢${t1[j]} = ∢${t2[j]} = ${B1}°$ ו-$∢${t2[i]} = ∢${t1[i]} = ${A1}°$.`,
        `סכום הזוויות במשולש $180°$: $∢${t2[m]} = 180 − ${A1} − ${B1} = ${third}°$.`, `$${sideName(t2, k)}$ מתאימה ל-$${sideName(t1, k)}$, ולכן $${sideName(t2, k)} = ${s}$ ס"מ.`],
      viz: fig, vstart: 1 };
  } },
  'g-result': { topic: 'cong', deep: true, name: 'מה נובע מהחפיפה?', make: (o = {}) => {
    const key = o.tpl || pick(Object.keys(TPL)), T = TPL[key], thm = o.thm || pick(['SAS', 'ASA']), g = T.v[thm];
    const [t1, t2] = T.tris;
    const free = [0, 1, 2].flatMap((j) => [{ k: 's', i: j }, { k: 'a', i: j }]).filter((e) => !g.some((x) => x.k === e.k && x.i === e.i));
    const r = pick(free);
    const wrong = [];
    for (const e of shuffle(free)) {
      const others = [0, 1, 2].filter((j) => j !== e.i);
      const w = `${elName(t1, e, true)} = ${elName(t2, { k: e.k, i: pick(others) }, true)}`;
      if (!wrong.includes(w) && w.split(' = ')[0] !== w.split(' = ')[1]) wrong.push(w);
    }
    const fig = tplSpec(T, g, thm);
    return { text: `${T.intro} נתון: ${givenText(T, g)}. המשולשים חופפים לפי ${THM[thm]}. איזה שוויון נובע מהחפיפה?`, fig,
      parts: [choice('', '', [eqOf(t1, t2, r, true), ...wrong.slice(0, 3)], eqOf(t1, t2, r, true))],
      steps: [`רושמים את החפיפה בהתאמה: $${stmt(t1, t2)}$.`, `${t1.map((n, i) => `$${n} ↔ ${t2[i]}$`).join(', ')}.`,
        `${r.k === 's' ? 'הצלע' : 'הזווית'} $${elName(t1, r, true)}$ מתאימה ל-$${elName(t2, r, true)}$ (אותם מקומות ברישום), ולכן הן שוות: זו "תוצאה מחפיפת המשולשים".`],
      viz: fig, vstart: 2 };
  } },

  // ---------------- percent: quantity, percent and the value of the percent ----------------
  'p-row': { topic: 'percent', name: 'כמות, אחוז וערך האחוז', make: (o = {}) => {
    let { N, p, find } = o;
    if (N == null) { p = pick([5, 8, 10, 12, 15, 20, 24, 25, 30, 40, 60, 75, 12.5]); N = pick([40, 50, 80, 120, 150, 180, 200, 250, 300, 400]); find = pick(['part', 'p', 'whole']); }
    const part = R2((p * N) / 100);
    const cell = (v, f) => (find === f ? '?' : v);
    const parts = { part: [num('', 'ערך האחוז', part)], p: [num('', 'האחוז', p, '%')], whole: [num('', 'הכמות הכללית', N)] }[find];
    const steps = { part: [`$${p}% = ${p}/100$`, `$${p}/100 × ${N} = ${fmt(part)}$`, `או דרך 1%: $${N} ÷ 100 = ${fmt(N / 100)}$, ואז $× ${p} = ${fmt(part)}$`],
      p: [`איזה חלק? $${fmt(part)}/${N}$`, `$${fmt(part)} ÷ ${N} × 100 = ${p}%$`],
      whole: [`$${p}% = ${fmt(part)}$`, `$1% = ${fmt(part)} ÷ ${p} = ${fmt(R2(part / p))}$`, `$100% = ${fmt(R2(part / p))} × 100 = ${N}$`] }[find];
    return { text: `השלימו את מה שחסר: כמות כללית $${cell(N, 'whole')}$ · אחוז $${find === 'p' ? '?' : `${p}%`}$ · ערך האחוז $${cell(fmt(part), 'part')}$`,
      parts, steps, viz: { t: 'percent', p, whole: N }, vstart: find === 'whole' ? 2 : 0 };
  } },

  // ---------------- percent change ----------------
  'q-mult': { topic: 'pchange', name: 'גורם הכפל', make: (o = {}) => {
    let { p, m } = o;
    if (p == null && m == null) { if (Math.random() < 0.5) p = pick([5, 10, 12, 15, 20, 25, 30, 40, 60, -5, -10, -12, -15, -20, -25, -30, -35, -40, -75]); else m = pick([1.1, 1.2, 1.25, 1.3, 1.17, 1.05, 0.9, 0.8, 0.75, 0.65, 0.88, 0.95, 0.5]); }
    if (p != null) {
      const mm = R2(1 + p / 100);
      return { text: `${p > 0 ? 'גידול של' : 'הקטנה של'} $${Math.abs(p)}%$ ${p > 0 ? 'שקול' : 'שקולה'} לכפל במספר:`, parts: [num('', '', mm)],
        steps: [`הערך המקורי הוא $100%$. אחרי ${p > 0 ? 'גידול' : 'הקטנה'} של $${Math.abs(p)}%$ נשארים עם $${100 + p}%$.`, `$${100 + p}% = ${100 + p}/100 = ${fmt(mm)}$`, `לכן כופלים ב-$${fmt(mm)}$.`],
        viz: { t: 'pchange', N: 100, steps: [p] }, vstart: 1 };
    }
    const pp = R2((m - 1) * 100);
    return { text: `כפל ב-$${fmt(m)}$ שקול ל...`,
      parts: [choice('', '', ['גידול', 'הקטנה'], pp > 0 ? 'גידול' : 'הקטנה'), num('', 'של כמה אחוזים?', Math.abs(pp), '%')],
      steps: [`$${fmt(m)} = ${fmt(R2(m * 100))}/100 = ${fmt(R2(m * 100))}%$`, `${pp > 0 ? `יותר מ-$100%$ בשיעור של $${fmt(pp)}%$: גידול.` : `פחות מ-$100%$ בשיעור של $${fmt(-pp)}%$: הקטנה.`}`],
      viz: { t: 'pchange', N: 100, steps: [pp] }, vstart: 1 };
  } },
  'q-new': { topic: 'pchange', name: 'הערך אחרי השינוי', make: (o = {}) => {
    let { N, p } = o; const C = ctxOf(o);
    if (o.st === 3) p = Math.abs(p);
    if (N == null) do { p = pick(PS1); N = pick(C.Ns); } while (!pctOK(C, p) || !wholeOK(C, N * (1 + p / 100), (Math.abs(p) * N) / 100));
    const V = R2(N * (1 + p / 100)), up = p > 0, a = Math.abs(p);
    const text = C === CTX.num ? `${up ? 'הגדילו' : 'הקטינו'} את המספר $${fmt(N)}$ ב-$${a}%$. מה התקבל?`
      : C === CTX.salary && up ? `משכורתה של יעל לפני ההעלאה הייתה ${fmt(N)} ש"ח. מנהל החברה החליט לתת לה תוספת של $${a}%$ למשכורת. מה משכורתה אחרי ההעלאה?`
      : `${C.start(N)} ${C.s} ${verb(C, p)} ב-$${a}%$. ${C.qNew}`;
    return { text, parts: [num('', '', V, C.u)], fig: qfig(C, N, [p], [1]),
      steps: [`${up ? 'עלייה' : 'ירידה'} של $${a}%$: כופלים ב-$${fmt(R2(1 + p / 100))}$.`, `$${fmt(N)} × ${fmt(R2(1 + p / 100))} = ${fmt(V)}$`, `דרך אחרת: $${a}%$ מ-$${fmt(N)}$ הם $${fmt(R2((a * N) / 100))}$, ו-$${fmt(N)} ${up ? '+' : '−'} ${fmt(R2((a * N) / 100))} = ${fmt(V)}$`],
      viz: pviz(C, N, [p]), vstart: 1 };
  } },
  'q-orig': { topic: 'pchange', name: 'הערך לפני השינוי', make: (o = {}) => {
    let { V, p } = o; const C = o.V != null && !o.c ? CTX.price : ctxOf(o, ['num']);
    if (V == null) { let N; do { p = pick([10, 20, 25, 50, -10, -20, -25, -30, -40, -50, 15, -15]); N = pick(C.Ns); V = R2(N * (1 + p / 100)); } while (!pctOK(C, p) || !wholeOK(C, V, V / (100 + p))); }
    const N = R2(V / (1 + p / 100)), up = p > 0, a = Math.abs(p);
    const text = isPrice(C) && C === CTX.price ? `מחירו של מוצר אחרי ש${up ? 'התייקר' : 'הוזל'} ב-$${a}%$ הוא ${fmt(V)} ש"ח. מה היה המחיר לפני ${up ? 'ההתייקרות' : 'ההוזלה'}?`
      : `${C.s} ${verb(C, p)} ב-$${a}%$, ו${C.now || 'עכשיו'} ${isNow(C)} ${fmt(V)}${C.u ? ` ${C.u}` : ''}. ${C.qOrig}`;
    return { text, parts: [num('', '', N, C.u)], fig: qfig(C, N, [p], [0]),
      steps: [`הערך החדש הוא $${100 + p}%$ מהערך המקורי (לא $100%$!).`, `$${100 + p}% = ${fmt(V)}$, ולכן $1% = ${fmt(V)} ÷ ${100 + p} = ${fmt(R2(V / (100 + p)))}$`, `$100% = ${fmt(N)}$${C.u ? ` ${C.u}` : ''}`, `או: $${fmt(V)} ÷ ${fmt(R2(1 + p / 100))} = ${fmt(N)}$. בדיקה: $${fmt(N)} × ${fmt(R2(1 + p / 100))} = ${fmt(V)}$ ✓`],
      viz: pviz(C, N, [p], 'orig'), vstart: 2 };
  } },
  'q-pct': { topic: 'pchange', name: 'בכמה אחוזים השתנה?', make: (o = {}) => {
    let { A, B } = o; const C = o.A != null && !o.c ? CTX.price : ctxOf(o, ['num']);
    if (A == null) { let p; do { p = pick([10, 20, 25, 30, 40, 50, 60, 75, -10, -20, -25, -30, -40, -50, 15, -15]); A = pick(C.Ns); B = R2(A * (1 + p / 100)); } while (!pctOK(C, p) || !wholeOK(C, B)); }
    const p = R2(((B - A) / A) * 100), up = p > 0, U = C.u ? ` ${C.u}` : '';
    const text = C === CTX.price ? `מחירו של מוצר היה ${fmt(A)} ש"ח, ועכשיו הוא ${fmt(B)} ש"ח.` : `${C.start(A)} ${C.now || 'עכשיו'} ${C.s} ${isNow(C)} ${fmt(B)}${U}.`;
    return { text, fig: qfig(C, A, [p], [], [0]),
      parts: [choice('א', `${C.s}...`, [C.up, C.down], up ? C.up : C.down), num('ב', 'בכמה אחוזים?', Math.abs(p), '%')],
      steps: [`השינוי: $${fmt(B)} − ${fmt(A)} = ${fmt(R2(B - A))}$${U}.`, `משווים תמיד לערך המקורי: $${fmt(Math.abs(R2(B - A)))}/${fmt(A)} = ${fmt(Math.abs(p))}/100$`, `${up ? 'עלייה' : 'ירידה'} של $${fmt(Math.abs(p))}%$. (או: $${fmt(B)} ÷ ${fmt(A)} = ${fmt(R2(B / A))}$, כלומר $${fmt(R2((B / A) * 100))}%$ מהמקורי)`],
      viz: pviz(C, A, [p], 'pct'), vstart: 0 };
  } },
  'q-cmp': { topic: 'pchange', name: 'מה גדול יותר?', make: (o = {}) => {
    let { a, b, c, d } = o;
    if (a == null) {
      if (Math.random() < 0.35) { a = pick([10, 20, 30, 40, 25]); b = pick([30, 40, 60, 80, 50]); c = b; d = a; }
      else { a = pick([10, 20, 30, 40, 50, 25, 5]); b = pick([40, 60, 80, 120, 200]); c = pick([10, 20, 30, 40, 50, 15]); d = pick([40, 60, 80, 120, 200, 300]); }
    }
    const L = R2((a * b) / 100), Rr = R2((c * d) / 100);
    const ans = L > Rr ? 'הראשון גדול יותר' : L < Rr ? 'השני גדול יותר' : 'הם שווים';
    return { text: `מה גדול יותר: $${a}%$ של $${b}$ (הראשון), או $${c}%$ של $${d}$ (השני)?`,
      parts: [choice('', '', ['הראשון גדול יותר', 'השני גדול יותר', 'הם שווים'], ans)],
      steps: [`הראשון: $${a}/100 × ${b} = ${fmt(L)}$`, `השני: $${c}/100 × ${d} = ${fmt(Rr)}$`, a === d && b === c ? `טריק: $${a}%$ של $${b}$ תמיד שווה ל-$${b}%$ של $${a}$, כי $${a} × ${b} ÷ 100 = ${b} × ${a} ÷ 100$.` : `${ans}.`],
      viz: { t: 'percent', p: a, whole: b }, vstart: 2 };
  } },
  'q-two': { topic: 'pchange', deep: true, name: 'שני שינויים ברצף', make: (o = {}) => {
    let { N, p1, p2 } = o; const C = o.N != null && !o.c ? CTX.price : ctxOf(o, ['num', 'plant', 'salary']);
    if (N == null) { do { N = pick(C.Ns); p1 = pick([10, 20, 25, 30, 50, -10, -20, -30]); p2 = pick([10, 20, 25, -10, -20, -25, -30, -50].filter((x) => x !== p1)); if (Math.random() < 0.4) p2 = -p1; } while (!wholeOK(C, N * (1 + p1 / 100), N * (1 + p1 / 100) * (1 + p2 / 100))); }
    const v1 = R2(N * (1 + p1 / 100)), v2 = R2(v1 * (1 + p2 / 100)), tot = R2(((v2 - N) / N) * 100), U = C.u ? ` ${C.u}` : '';
    const w = (p) => (p > 0 ? `התייקר ב-$${p}%$` : `הוזל ב-$${-p}%$`);
    const pr = C === CTX.price;
    const text = pr ? `מחירו של מוצר ${fmt(N)} ש"ח. המחיר ${w(p1)}, ולאחר מכן המחיר החדש ${w(p2)}.`
      : `${C.start(N)} ${C.s} ${verb(C, p1)} ב-$${Math.abs(p1)}%$, ולאחר מכן ${verb(C, p2)} ב-$${Math.abs(p2)}%$ נוספים.`.replace(' נוספים.', p1 * p2 > 0 ? ' נוספים.' : '.');
    const what = pr ? 'המחיר' : C.s;
    return { text, fig: qfig(C, N, [p1, p2], [1, 2]),
      parts: [num('א', `מה ${what} בסוף?`, v2, C.u), choice('ב', `בהשוואה להתחלה, ${what} בסוף...`, ['גבוה יותר', 'נמוך יותר', 'שווה'].map((x) => (pr || !C.f ? x : x.replace('גבוה', 'גבוהה').replace('נמוך', 'נמוכה').replace('שווה', 'שווה'))), tot > 0 ? (pr || !C.f ? 'גבוה יותר' : 'גבוהה יותר') : tot < 0 ? (pr || !C.f ? 'נמוך יותר' : 'נמוכה יותר') : 'שווה'),
        num('', 'בכמה אחוזים (מהערך ההתחלתי)?', Math.abs(tot), '%')],
      steps: [`שינוי ראשון: $${fmt(N)} × ${fmt(R2(1 + p1 / 100))} = ${fmt(v1)}$`, `השינוי השני מחושב מהערך החדש: $${fmt(v1)} × ${fmt(R2(1 + p2 / 100))} = ${fmt(v2)}$`,
        `השינוי הכולל: $${fmt(R2(v2 - N))}$${U} מתוך $${fmt(N)}$, כלומר $${fmt(tot)}%$.`, p1 === -p2 ? `שימו לב: $+${Math.abs(p1)}%$ ואז $−${Math.abs(p1)}%$ לא מחזירים לערך ההתחלתי!` : `בבת אחת: $${fmt(R2(1 + p1 / 100))} × ${fmt(R2(1 + p2 / 100))} = ${fmt(R2(v2 / N))}$`],
      viz: pviz(C, N, [p1, p2]), vstart: 1 };
  } },
  'q-rect': { topic: 'pchange', deep: true, name: 'שינוי בצלעות ושינוי בשטח', make: (o = {}) => {
    let { a, p } = o;
    if (a == null) { a = pick([5, 10, 20, 4, 8]); p = pick([10, 20, 30, 50, -10, -20]); }
    const b = R2(a * (1 + p / 100)), S1 = a * a, S2 = R2(b * b), P1 = 4 * a, P2 = R2(4 * b), ch = R2(((S2 - S1) / S1) * 100);
    return { text: `אורך צלע של ריבוע הוא ${a} ס"מ. ${p > 0 ? 'הגדילו' : 'הקטינו'} כל צלע של הריבוע ב-$${Math.abs(p)}%$.`,
      parts: [num('א', 'מה אורך הצלע החדשה?', b, 'ס"מ'), num('ב', 'בכמה אחוזים השתנה היקף הריבוע?', Math.abs(p), '%'), num('ג', 'בכמה אחוזים השתנה שטח הריבוע?', Math.abs(ch), '%')],
      steps: [`צלע חדשה: $${a} × ${fmt(R2(1 + p / 100))} = ${fmt(b)}$`, `היקף: $${P1} → ${fmt(P2)}$, גם הוא $${Math.abs(p)}%$ (כי כל הצלעות השתנו באותו אחוז).`,
        `שטח: $${a}² = ${S1}$ → $${fmt(b)}² = ${fmt(S2)}$`, `$${fmt(S2)} ÷ ${S1} = ${fmt(R2(S2 / S1))}$, כלומר שינוי של $${fmt(Math.abs(ch))}%$ (ולא $${Math.abs(p)}%$! השטח מוכפל ב-$${fmt(R2(1 + p / 100))} × ${fmt(R2(1 + p / 100))}$)`],
      fig: { t: 'pq', N: a, steps: [p], unit: 'ס"מ', icon: '⬛', hide: [1], names: ['צלע לפני', 'צלע אחרי'] },
      viz: { t: 'pchange', N: S1, steps: [ch] }, vstart: 1 };
  } },

  // ---------------- charts ----------------
  'd-picto': { topic: 'graphs', name: 'תרשים בסמלים', make: (o = {}) => {
    let { cats, per, sym, unit, name, hi, ask } = o;
    if (!cats) {
      const S = pick([{ name: 'כיתה', unit: 'תלמידים', sym: '🙂', ns: ['ח1', 'ח2', 'ח3', 'ח4'] }, { name: 'שם', unit: 'מדבקות', sym: '⭐', ns: ['תמיר', 'לימור', 'יערה', 'נועם'] }, { name: 'חודש', unit: 'מכוניות', sym: '🚗', ns: ['אפריל', 'מאי', 'יוני'] }, { name: 'נוסעים', unit: 'נוסעים', sym: '⚫', ns: ['ילדים', 'מבוגרים', 'חיילים'] }]);
      ({ name, unit, sym } = S); per = pick([2, 4, 6, 10, 20, 100]);
      hi = rnd(0, S.ns.length - 1);
      cats = S.ns.map((n, i) => [n, per * rnd(3, 8) + (i === hi ? per / 2 : 0)]);
      ask = per * rnd(4, 9) + per / 2;
    }
    const C = cats.map(([n, v]) => ({ n, v })), tot = sum(C.map((c) => c.v)), h = C[hi];
    const fig = { t: 'data', kind: 'picto', cats: C, per, sym, unit, name, hi: [hi] };
    return { text: `התרשים מציג את מספר ה${unit}.`, fig,
      parts: [num('א', `כמה ${unit} ב"${h.n}"?`, h.v), num('ב', `כמה ${unit} בסך הכול?`, tot), num('ג', `כמה סמלים צריך כדי לייצג ${fmt(ask)} ${unit}?`, ask / per)],
      steps: [`כל ${sym} = $${per}$, חצי סמל = $${per / 2}$.`, `"${h.n}": $${Math.floor(h.v / per)} × ${per}${h.v % per ? ` + ${per / 2}` : ''} = ${h.v}$`, `סך הכול: $${C.map((c) => c.v).join(' + ')} = ${tot}$`, `$${fmt(ask)} ÷ ${per} = ${fmt(ask / per)}$ סמלים`],
      viz: { ...fig }, vstart: 1 };
  } },
  'd-bar': { topic: 'graphs', name: 'דיאגרמת עמודות', make: (o = {}) => {
    let { cats, name = 'ציון', unit = 'תלמידים', g } = o;
    if (!cats) {
      const T = pick([20, 25, 40, 50]), grades = [5, 6, 7, 8, 9, 10];
      const v = grades.map(() => 1); for (let i = 6; i < T; i++) v[rnd(0, 5)]++;
      cats = grades.map((x, i) => [String(x), v[i]]); g = pick([7, 8]);
    }
    const C = cats.map(([n, v]) => ({ n, v })), tot = sum(C.map((c) => c.v));
    const above = sum(C.filter((c) => +c.n > g).map((c) => c.v)), top = C.at(-1), nice = (100 * top.v) % tot === 0 || (1000 * top.v) % tot === 0;
    return { text: 'דיאגרמת העמודות מציגה את התפלגות הציונים במבחן בכיתה.', fig: { t: 'data', kind: 'bar', cats: C, name, unit },
      parts: [num('א', 'כמה תלמידים נבחנו?', tot), num('ב', `כמה תלמידים קיבלו ${name} גבוה מ-${g}?`, above), nice ? num('ג', `מה אחוז התלמידים שקיבלו ${name} ${top.n}?`, R2((100 * top.v) / tot), '%') : { label: 'ג', q: `מה השכיחות היחסית של ${name} ${top.n}? (שבר מצומצם)`, kind: 'frac', ans: frac(top.v, tot) }],
      steps: [`מחברים את גובה כל העמודות: $${C.map((c) => c.v).join(' + ')} = ${tot}$`, `גבוה מ-${g} (בלי ${g} עצמו): $${C.filter((c) => +c.n > g).map((c) => c.v).join(' + ')} = ${above}$`, nice ? `${name} ${top.n}: $${top.v}/${tot} = ${fmt(R2((100 * top.v) / tot))}%$` : `${name} ${top.n}: $${top.v}/${tot} = ${fracTxt(top.v, tot)}$`],
      viz: { t: 'data', kind: 'bar', cats: C, name, unit, hi: [C.length - 1] }, vstart: 1 };
  } },
  'd-pie': { topic: 'graphs', name: 'דיאגרמת עוגה', make: (o = {}) => {
    let { cats, miss, N, known, unit = 'תלמידים', story } = o;
    if (!cats) {
      const S = pick([{ unit: 'תלמידים', story: 'דיאגרמת העוגה מתארת את החוגים שבחרו התלמידים בשכבה.', ns: ['ספורט', 'מחשבים', 'אומנות', 'מוזיקה'] }, { unit: 'מצביעים', story: 'דיאגרמת העוגה מתארת את תוצאות הבחירות.', ns: ['מפלגה א', 'מפלגה ב', 'מפלגה ג', 'מפלגה ד'] }, { unit: 'עוגות', story: 'דיאגרמת העוגה מתארת את סוגי העוגות שנמכרו בקונדיטוריה.', ns: ['שוקולד', 'גבינה', 'פירות', 'שמרים'] }]);
      ({ unit, story } = S);
      let p; do { p = S.ns.map(() => 5 * rnd(2, 9)); } while (sum(p.slice(0, 3)) >= 90 || sum(p.slice(0, 3)) <= 40);
      p[3] = 100 - sum(p.slice(0, 3));
      cats = S.ns.map((n, i) => [n, p[i]]); miss = rnd(0, 3);
      if (Math.random() < 0.5) N = pick([40, 60, 80, 200, 300, 500, 1200]); else known = { i: (miss + rnd(1, 3)) % 4, n: 0 };
      if (known) known.n = cats[known.i][1] * pick([2, 4, 10, 20, 100]);
    }
    const C = cats.map(([n, v]) => ({ n, v })), pm = C[miss].v;
    const lab = C.map((c, i) => (i === miss ? '?' : `${c.v}%`));
    const others = C.filter((_, i) => i !== miss).map((c) => c.v);
    const tot = N ?? (known.n * 100) / C[known.i].v, j = known ? known.i : (miss + 1) % 4, cnt = (C[j].v * tot) / 100;
    const parts = [num('א', `כמה אחוזים "${C[miss].n}"?`, pm, '%')];
    if (N) parts.push(num('ב', `בסך הכול ${fmt(N)} ${unit}. כמה ${unit} "${C[j].n}"?`, cnt), num('ג', `כמה ${unit} "${C[miss].n}"?`, (pm * N) / 100));
    else parts.push(num('ב', `ל"${C[known.i].n}" ${fmt(known.n)} ${unit}. כמה ${unit} בסך הכול?`, tot), num('ג', `כמה ${unit} "${C[miss].n}"?`, (pm * tot) / 100));
    return { text: story, fig: { t: 'data', kind: 'pie', cats: C, lab, unit, name: '' },
      parts,
      steps: [`כל העוגה $100%$: $100 − (${others.join(' + ')}) = ${pm}%$`,
        N ? `"${C[j].n}": $${C[j].v}% × ${fmt(N)} = ${C[j].v}/100 × ${fmt(N)} = ${fmt(cnt)}$` : `$${C[known.i].v}% = ${fmt(known.n)}$, ולכן $1% = ${fmt(known.n / C[known.i].v)}$ ו-$100% = ${fmt(tot)}$`,
        `"${C[miss].n}": $${pm}/100 × ${fmt(tot)} = ${fmt((pm * tot) / 100)}$`],
      viz: { t: 'data', kind: 'pie', cats: C.map((c) => ({ n: c.n, v: (c.v * tot) / 100 })), unit, name: '', hi: [miss] }, vstart: 1 };
  } },

  // ---------------- frequency ----------------
  'f-rel': { topic: 'freq', name: 'שכיחות יחסית מטבלה', make: (o = {}) => {
    let { cats, name = 'ציון', a, b } = o;
    if (!cats) {
      const T = pick([20, 25, 40, 50]), ns = pick([['5', '6', '7', '8', '9', '10'], ['0', '1', '2', '3', '4'], ['אדום', 'כחול', 'ירוק', 'צהוב', 'לבן']]);
      name = ns[0] === '5' ? 'ציון' : ns[0] === '0' ? 'מספר הילדים' : 'צבע';
      const v = ns.map(() => 1); for (let i = ns.length; i < T; i++) v[rnd(0, ns.length - 1)]++;
      cats = ns.map((n, i) => [n, v[i]]); [a, b] = shuffle([...ns.keys()]).slice(0, 2);
    }
    const C = cats.map(([n, v]) => ({ n, v })), tot = sum(C.map((c) => c.v));
    const grid = { head: [name, ...C.map((c) => c.n), 'סך הכול'], rows: [['שכיחות', ...C.map((c) => String(c.v)), '']] };
    return { text: 'לפניכם טבלת שכיחויות.', fig: { t: 'data', kind: 'table', grid, cats: C, name },
      parts: [num('א', 'מהו הסך הכול?', tot), { label: 'ב', q: `השכיחות היחסית של "${C[a].n}" (שבר פשוט מצומצם)`, kind: 'frac', ans: frac(C[a].v, tot) }, num('ג', `השכיחות היחסית של "${C[b].n}" באחוזים`, R2((100 * C[b].v) / tot), '%')],
      steps: [`סך הכול: $${C.map((c) => c.v).join(' + ')} = ${tot}$`, `שכיחות יחסית = שכיחות ÷ סך הכול: $${C[a].v}/${tot} = ${fracTxt(C[a].v, tot)}$`, `באחוזים: $${C[b].v}/${tot} × 100 = ${fmt(R2((100 * C[b].v) / tot))}%$`],
      viz: { t: 'data', kind: 'table', cats: C, name, hi: [a, b], grid }, vstart: 1 };
  } },
  'f-back': { topic: 'freq', name: 'משכיחות יחסית לשכיחות', make: (o = {}) => {
    let { cats, T, name = 'צבע', mode, ask } = o;
    if (!cats) {
      T = pick([20, 30, 40, 50, 60]); mode = pick(['pct', 'frac']);
      const ns = pick([['אדום', 'לבן', 'צהוב', 'סגול'], ['22 ק"ג', '24 ק"ג', '25 ק"ג', '27 ק"ג'], ['3 חדרים', '4 חדרים', '5 חדרים', '6 חדרים']]);
      name = ns[0] === 'אדום' ? 'צבע' : ns[0].includes('ק"ג') ? 'משקל' : 'דירה';
      const step = mode === 'pct' ? T / gcd(T, 100) : T / gcd(T, 10);
      let v; do { v = ns.map(() => step * rnd(1, Math.max(1, Math.floor(T / step / 2)))); v[3] = T - sum(v.slice(0, 3)); } while (v[3] <= 0);
      cats = ns.map((n, i) => [n, v[i]]); ask = shuffle([0, 1, 2, 3]).slice(0, 2);
    }
    const C = cats.map(([n, v]) => ({ n, v }));
    const rel = (v) => (mode === 'pct' ? `${fmt(R2((100 * v) / T))}%` : fracTxt(v, T));
    const grid = { head: [name, ...C.map((c) => c.n), 'סך הכול'], rows: [['שכיחות', ...C.map(() => ''), String(T)], ['שכיחות יחסית', ...C.map((c) => rel(c.v)), mode === 'pct' ? '100%' : '1']] };
    return { text: 'בטבלה נתונות השכיחויות היחסיות והסך הכול. השלימו את השכיחויות.', fig: { t: 'data', kind: 'table', grid, cats: C, name },
      parts: ask.map((i, k) => num(['א', 'ב'][k], `שכיחות "${C[i].n}"`, C[i].v)),
      steps: ['שכיחות = סך הכול × שכיחות יחסית.', ...ask.map((i) => `"${C[i].n}": $${T} × ${rel(C[i].v)} = ${C[i].v}$`), `בדיקה: $${C.map((c) => c.v).join(' + ')} = ${T}$ ✓`],
      viz: { t: 'data', kind: 'table', cats: C, name, hi: ask, grid }, vstart: 1 };
  } },
  'f-missing': { topic: 'freq', name: 'שכיחות חסרה (x)', make: (o = {}) => {
    let { cats, x, name = 'ציון', byPct } = o;
    if (!cats) {
      const T = pick([20, 24, 30, 40]), ns = pick([['4', '5', '6', '7', '8', '9', '10'], ['1', '2', '3', '4', '5']]);
      name = ns[0] === '4' ? 'ציון' : 'מספר הילדים במשפחה';
      const v = ns.map(() => 1); for (let i = ns.length; i < T; i++) v[rnd(0, ns.length - 1)]++;
      cats = ns.map((n, i) => [n, v[i]]); x = rnd(0, ns.length - 1);
      if (Math.random() < 0.4) { const i = cats.findIndex(([, w], j) => j !== x && (100 * w) % T === 0); if (i >= 0) byPct = i; }
    }
    const C = cats.map(([n, v]) => ({ n, v })), T = sum(C.map((c) => c.v)), X = C[x].v;
    const row = ['שכיחות', ...C.map((c, i) => (i === x ? 'x' : String(c.v))), byPct != null ? '' : String(T)];
    const grid = { head: [name, ...C.map((c) => c.n), 'סך הכול'], rows: [row] };
    if (byPct != null) grid.rows.push(['שכיחות יחסית', ...C.map((c, i) => (i === byPct ? `${R2((100 * c.v) / T)}%` : '')), '100%']);
    const parts = byPct != null ? [num('א', 'כמה נבחנו בסך הכול?', T), num('ב', 'x', X)] : [num('א', 'x', X), { label: 'ב', q: `השכיחות היחסית של "${C[x].n}" (שבר מצומצם)`, kind: 'frac', ans: frac(X, T) }];
    const known = C.filter((_, i) => i !== x).map((c) => c.v);
    return { text: byPct != null ? 'בטבלה חסרים הסך הכול ושכיחות אחת (x).' : `בטבלה ${T} ${name === 'ציון' ? 'תלמידים' : 'משפחות'} בסך הכול, ושכיחות אחת חסרה (x).`, fig: { t: 'data', kind: 'table', grid, cats: C, name },
      parts,
      steps: [...(byPct != null ? [`"${C[byPct].n}" שכיחות $${C[byPct].v}$, והיא $${R2((100 * C[byPct].v) / T)}%$ מהסך הכול.`, `$${C[byPct].v} ÷ ${R2((100 * C[byPct].v) / T)}% = ${T}$ (למשל: אם $25%$ הם $6$, אז $100%$ הם $24$)`] : []),
        `$x = ${T} − (${known.join(' + ')}) = ${T} − ${sum(known)} = ${X}$`, ...(byPct == null ? [`שכיחות יחסית: $${X}/${T} = ${fracTxt(X, T)}$`] : [])],
      viz: { t: 'data', kind: 'table', cats: C, name, hi: [x], grid }, vstart: 1 };
  } },
  'f-list': { topic: 'freq', name: 'מרשימת נתונים לטבלה', make: (o = {}) => {
    let { list, v, w } = o;
    if (!list) { const T = pick([20, 25]); list = Array.from({ length: T }, () => pick([5, 6, 6, 7, 7, 8, 8, 8, 9, 9, 10])); v = pick([6, 7, 8, 9]); w = pick([7, 8]); }
    const T = list.length, f = list.filter((x) => x === v).length, ab = list.filter((x) => x > w).length;
    const vals2 = [...new Set(list)].sort((a, b) => a - b);
    const C = vals2.map((x) => ({ n: String(x), v: list.filter((y) => y === x).length }));
    return { text: `ציוני התלמידים בכיתה במבחן: $${list.join(', ')}$`,
      parts: [num('א', `כמה תלמידים קיבלו ${v}?`, f), { label: 'ב', q: `השכיחות היחסית של הציון ${v} (שבר מצומצם)`, kind: 'frac', ans: frac(f, T) }, num('ג', `כמה אחוזים מהתלמידים קיבלו ציון גבוה מ-${w}?`, R2((100 * ab) / T), '%')],
      steps: [`יש $${T}$ ציונים. מסדרים בטבלה: ${C.map((c) => `$${c.n}$: ${c.v}`).join(', ')}`, `הציון ${v} הופיע $${f}$ פעמים: $${f}/${T} = ${fracTxt(f, T)}$`, `גבוה מ-${w}: $${C.filter((c) => +c.n > w).map((c) => c.v).join(' + ') || 0} = ${ab}$, כלומר $${ab}/${T} = ${fmt(R2((100 * ab) / T))}%$`],
      viz: { t: 'data', kind: 'table', cats: C, name: 'ציון', hi: [C.findIndex((c) => +c.n === v)] }, vstart: 1 };
  } },
  'f-add': { topic: 'freq', deep: true, name: 'מוסיפים פריטים: מה משתנה?', make: (o = {}) => {
    let { cats, add, j } = o;
    if (!cats) {
      const ns = ['אדום', 'לבן', 'צהוב', 'ירוק'];
      cats = ns.map((n) => [n, rnd(3, 14)]); add = { i: rnd(0, 3), k: rnd(2, 8) }; j = (add.i + rnd(1, 3)) % 4;
    }
    const C = cats.map(([n, v]) => ({ n, v })), T = sum(C.map((c) => c.v)), T2 = T + add.k;
    return { text: `בקופסה ${T} כדורים: ${C.map((c) => `${c.v} ${c.n}`).join(', ')}. הוסיפו לקופסה ${add.k} כדורים בצבע ${C[add.i].n}.`,
      parts: [choice('א', `השכיחות של הכדורים בצבע ${C[j].n}...`, ['השתנתה', 'לא השתנתה'], 'לא השתנתה'),
        choice('ב', `השכיחות היחסית של הכדורים בצבע ${C[j].n}...`, ['השתנתה', 'לא השתנתה'], 'השתנתה'),
        { label: 'ג', q: `מהי השכיחות היחסית החדשה של ${C[j].n} (שבר מצומצם)?`, kind: 'frac', ans: frac(C[j].v, T2) }],
      steps: [`מספר הכדורים בצבע ${C[j].n} נשאר $${C[j].v}$: השכיחות לא השתנתה.`, `אבל הסך הכול גדל: $${T} + ${add.k} = ${T2}$.`, `השכיחות היחסית: לפני $${fracTxt(C[j].v, T)}$, אחרי $${C[j].v}/${T2} = ${fracTxt(C[j].v, T2)}$. היא השתנתה (קטנה).`],
      viz: { t: 'data', kind: 'table', cats: C.map((c, i) => ({ n: c.n, v: c.v + (i === add.i ? add.k : 0) })), name: 'צבע', hi: [j] }, vstart: 2 };
  } },
  'f-pie-x': { topic: 'freq', deep: true, name: 'עוגה עם x', make: (o = {}) => {
    let { known, xs, N } = o;
    if (!known) {
      for (;;) {
        const cs = shuffle([1, 1.5, 2, 2, 3, 1.5]).slice(0, 4), xv = pick([5, 10, 15]); const kp = 100 - sum(cs) * xv;
        if (kp >= 15 && kp <= 60) { known = [['ציון 7', kp]]; xs = cs.map((c, i) => [`ציון ${[6, 8, 9, 10][i]}`, c]); N = pick([20, 40, 60, 80].filter((n) => (n * xv) % 100 === 0 && (n * xv * 1.5) % 100 === 0)) || 20; break; }
      }
    }
    const kp = sum(known.map((k) => k[1])), cs = sum(xs.map((c) => c[1])), x = R2((100 - kp) / cs);
    const C = [...known.map(([n, p]) => ({ n, v: (p * N) / 100 })), ...xs.map(([n, c]) => ({ n, v: R2((c * x * N) / 100) }))];
    const lab = [...known.map((k) => `${k[1]}%`), ...xs.map(([, c]) => (c === 1 ? 'x' : `${c}x`))];
    const big = xs.reduce((a, b) => (b[1] > a[1] ? b : a));
    return { text: `דיאגרמת העוגה מתארת את הציונים בכיתה (באחוזים). בכיתה ${N} תלמידים.`, fig: { t: 'data', kind: 'pie', cats: C, lab, unit: 'תלמידים', name: '' },
      parts: [num('א', 'מצאו את x (באחוזים)', x, '%'), num('ב', `כמה תלמידים קיבלו "${big[0]}"?`, R2((big[1] * x * N) / 100))],
      steps: [`כל העוגה $100%$: $${kp} + ${xs.map(([, c]) => (c === 1 ? 'x' : `${c}x`)).join(' + ')} = 100$`, `$${cs}x = ${100 - kp}$, ולכן $x = ${fmt(x)}$`, `"${big[0]}": $${big[1]} × ${fmt(x)} = ${fmt(R2(big[1] * x))}%$ מתוך $${N}$, כלומר $${fmt(R2((big[1] * x * N) / 100))}$ תלמידים`],
      viz: { t: 'data', kind: 'pie', cats: C, unit: 'תלמידים', name: '' }, vstart: 1 };
  } },
};
