// Visualizations for Hillel's grade-4 math test (unit 2026-12-30-math.json). Same shape as viz/math.js:
// each method { name, icon, ok?(spec), render(spec) → { html, caption } }, registered in METHODS there under spec.t.
// The number pictures (place value, comparing, ordering) and the column pictures are reused from numbers.js and column.js.
// Specs ending with "q" are figures shown with a question, without the answer.
import { esc } from '../ui.js';
import { fmt, eq } from './math.js';
import { METHODS as NUM, thePlace } from './numbers.js';
import { METHODS as COLUMN, plan, board, finalState, emptyState } from './column.js';
import { METHODS as MUL } from './multiply.js';
import { METHODS as BIG } from './multiplyBig.js';

const COL = { a: '#3b82f6', b: '#f97316', c: '#10b981', d: '#8b5cf6', hi: '#ef4444', gold: '#ca8a04' };
const PAL = ['#3b82f6', '#f97316', '#10b981', '#8b5cf6', '#ec4899', '#14b8a6', '#f59e0b', '#6366f1', '#84cc16', '#ef4444'];
const svg = (w, h, body, label = '') => `<svg class="viz-svg m8-svg" style="direction:ltr" viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}">${body}</svg>`;
const T = (x, y, s, o = '') => `<text x="${x}" y="${y}" text-anchor="middle" class="m8-t" ${o}>${s}</text>`;
const line = (x1, y1, x2, y2, c = 'currentColor', w = 3, o = '') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" ${o}/>`;
const byId = (list, id) => list.find((m) => m.id === id);
const wide = (html) => (html.startsWith('<svg') ? `<div class="m4-wide">${html}</div>` : html); // on a phone these scroll instead of shrinking
const wrap = (m, to = (s) => s, more = () => '') => ({ name: m.name, icon: m.icon, render: (s) => { const r = m.render(to(s)); return { html: wide(r.html), caption: r.caption + more(s) }; } });
const linesHtml = (rows) => `<div class="m8-lines">${rows.map((r) => `<div>${r}</div>`).join('')}</div>`;

// ================= adding and subtracting in columns: { op, a, b } =================
const colMethods = [
  { name: 'במאונך', icon: '📝',
    render: (s) => ({ html: board(s, plan(s), finalState(s)),
      caption: s.op === 'add' ? 'מתחילים מימין, מהאחדות. כשיוצא 10 או יותר, מעבירים 1 לעמודה שמשמאל (המספרים הקטנים למעלה).'
        : 'מתחילים מימין, מהאחדות. כשהספרה למעלה קטנה מדי, פורטים 1 מהעמודה שמשמאל. למעלה רואים מה נשאר אחרי הפריטה.' }) },
  ...COLUMN.add.map((m) => wrap(m)),
];

// ================= times table: { op: mul|div, a, b } (a groups of b; div: a·b : a = b) =================
const mulMore = (s) => (s.op === 'div' ? `<br>ובחילוק: ${eq(`${s.a * s.b} : ${s.a} = ${s.b}`)}, כי ${eq(`${s.a} × ${s.b} = ${s.a * s.b}`)}` : `<br>${eq(`${s.a} × ${s.b} = ${s.a * s.b}`)}`);
const viaMul = (id) => wrap({ ...byId(MUL, id), render: (s) => byId(MUL, id).render(s.a, s.b) }, undefined, mulMore);
const tableMethods = [
  viaMul('array'), viaMul('jumps'), viaMul('area'),
  { name: 'משפחת תרגילים', icon: '👨‍👩‍👧', render: ({ a, b }) => {
    const n = a * b;
    return { html: svg(360, 210, `<path d="M180,40 L70,165 L290,165 Z" fill="none" stroke="currentColor" stroke-opacity=".3" stroke-width="4"/>
      ${[[180, 42, n, COL.d], [70, 165, a, COL.a], [290, 165, b, COL.b]].map(([x, y, v, c]) => `<circle cx="${x}" cy="${y}" r="34" fill="${c}"/><text x="${x}" y="${y}" class="viz-in" text-anchor="middle" dominant-baseline="central">${v}</text>`).join('')}
      ${T(180, 170, '×')}${T(112, 100, ':')}${T(248, 100, ':')}`),
    caption: `שלושה מספרים, ארבעה תרגילים: ${eq(`${a} × ${b} = ${n}`)} · ${eq(`${b} × ${a} = ${n}`)} · ${eq(`${n} : ${a} = ${b}`)} · ${eq(`${n} : ${b} = ${a}`)}. מי שיודעים אחד, יודעים את כולם.` };
  } },
];

// ================= whole tens: { op: mul|div, a, b }; mul a × b, div a : b =================
const isT = (n) => n >= 10 && n % 10 === 0;
const chip = (v, c) => `<span class="m4-chip" style="--c:${c}">${v}</span>`;
const zeroSpan = (n, c) => (isT(n) ? `${n / 10}<b style="color:${c}">0</b>` : `${n}`);
const tensMethods = [
  { name: 'בלי האפסים', icon: '🪄', render: ({ op, a, b }) => {
    if (op === 'mul') {
      const x = isT(a) ? a / 10 : a, y = isT(b) ? b / 10 : b, z = (isT(a) ? 1 : 0) + (isT(b) ? 1 : 0);
      return { html: linesHtml([eq(`${zeroSpan(a, COL.hi)} × ${zeroSpan(b, COL.a)}`), `${eq(`${x} × ${y} = ${x * y}`)} <small>קודם בלי האפסים</small>`,
        `<span class="eq">${x * y}${isT(a) ? `<b style="color:${COL.hi}">0</b>` : ''}${isT(b) ? `<b style="color:${COL.a}">0</b>` : ''}</span> <small>מחזירים ${z === 2 ? 'שני אפסים' : 'אפס אחד'}</small>`, eq(`${a} × ${b} = ${fmt(a * b)}`)]),
      caption: `כופלים בלי האפסים, ואז מחזירים ${z === 2 ? 'את שני האפסים: אחד מכל מספר' : 'את האפס'}.${(x * y) % 10 === 0 ? ` שימו לב: ל-${eq(x * y)} יש כבר 0 משלו, והוא נשאר!` : ''}` };
    }
    const both = isT(b);
    return { html: linesHtml([eq(`${fmt(a)} : ${b}`), both ? `${eq(`${a / 10}<s style="color:${COL.hi}">0</s> : ${b / 10}<s style="color:${COL.hi}">0</s>`)} <small>מורידים 0 מכל מספר</small>` : `${eq(`${a / 10}<b style="color:${COL.a}">0</b> : ${b}`)} <small>מניחים את האפס בצד</small>`,
      eq(`${a / 10} : ${both ? b / 10 : b} = ${a / 10 / (both ? b / 10 : b)}`), eq(`${fmt(a)} : ${b} = ${a / b}`)]),
    caption: both ? 'כשבשני המספרים יש 0 בסוף, אפשר להוריד 0 אחד מכל מספר: התוצאה לא משתנה.' : 'מחלקים בלי האפס, ובסוף מחזירים אותו לתוצאה.' };
  } },
  { name: 'סופרים עשרות', icon: '🪙', ok: ({ op, a, b }) => (op === 'mul' ? a < 10 || isT(a) : true), render: ({ op, a, b }) => {
    if (op === 'mul' && isT(a)) {
      const r = a / 10, c = b / 10;
      return { html: `<div class="m4-grid">${Array.from({ length: r }, (_, i) => `<div>${Array.from({ length: c }, () => chip(100, PAL[i % 10])).join('')}</div>`).join('')}</div>`,
        caption: `${eq(`10 × 10 = 100`)}. יש ${r} שורות (עשרות) ובכל שורה ${c} (עשרות): ${eq(`${r} × ${c} = ${r * c}`)} מאות, כלומר ${eq(fmt(a * b))}.` };
    }
    const groups = op === 'mul' ? a : isT(b) ? a / b : b, per = op === 'mul' ? b / 10 : a / groups / 10;
    if (!Number.isInteger(per)) return { html: '', caption: '' };
    const html = `<div class="m4-grid m4-boxed">${Array.from({ length: groups }, (_, i) => `<div style="--c:${PAL[i % 10]}">${Array.from({ length: per }, () => chip(10, PAL[i % 10])).join('')}</div>`).join('')}</div>`;
    return { html, caption: op === 'mul' ? `${a} קבוצות, ובכל קבוצה ${b / 10} עשרות: ${eq(`${a} × ${b / 10} = ${a * b / 10}`)} עשרות, כלומר ${eq(fmt(a * b))}.`
      : isT(b) ? `${eq(a / 10)} עשרות, וכל קבוצה היא ${eq(b / 10)} עשרות. יצאו ${eq(groups)} קבוצות.` : `מחלקים ${eq(a / 10)} עשרות ל-${b} קבוצות: בכל קבוצה ${eq(per)} עשרות, כלומר ${eq(per * 10)}.` };
  } },
  { name: 'קפיצות על ציר', icon: '🐸', ok: ({ op, a, b }) => (op === 'mul' ? a < 10 : a / b <= 10 || b < 10), render: ({ op, a, b }) => {
    const k = op === 'mul' ? a : a / b <= 10 ? a / b : b, size = op === 'mul' ? b : a / k;
    const r = COLUMN.mul[3].render({ op: 'mul', a: size, b: k });
    return { html: wide(r.html), caption: `${k} קפיצות של ${size} מגיעות ל-${eq(fmt(k * size))}.${op === 'div' ? ` לכן ${eq(`${fmt(a)} : ${b} = ${a / b}`)}` : ''}` };
  } },
  { name: 'בודקים הפוך', icon: '🔁', render: ({ op, a, b }) => (op === 'mul'
    ? { html: linesHtml([eq(`${a} × ${b} = ${fmt(a * b)}`), eq(`${b} × ${a} = ${fmt(a * b)}`), eq(`${fmt(a * b)} : ${b} = ${a}`), eq(`${fmt(a * b)} : ${a} = ${b}`)]), caption: 'כפל וחילוק הם פעולות הפוכות. אם החילוק מחזיר אותנו למספר שהתחלנו ממנו, צדקנו.' }
    : { html: linesHtml([eq(`${fmt(a)} : ${b} = ${a / b}`), eq(`${b} × ${a / b} = ${fmt(a)}`)]), caption: `בודקים חילוק בעזרת כפל: התוצאה כפול ${b} צריכה להחזיר ל-${eq(fmt(a))}.` }) },
  { ...byId(BIG, 'box'), ok: ({ op, a }) => op === 'mul' && a > 10 && a % 10 !== 0, render: ({ a, b }) => byId(BIG, 'box').render(a, b) },
];

// ================= rounding: { n, to } =================
const roundParts = ({ n, to }) => { const lo = Math.floor(n / to) * to, hi = lo + to, mid = lo + to / 2; return { lo, hi, mid, res: n >= mid ? hi : lo, f: (n - lo) / to }; };
export const ROUND_NAME = { 10: 'עשרות', 100: 'מאות', 1000: 'אלפים', 10000: 'עשרות אלפים', 100000: 'מאות אלפים' };
const roundMethods = [
  { name: 'ציר המספרים', icon: '📏', render: (s) => {
    const { lo, hi, mid, res, f } = roundParts(s), x0 = 50, W = 320, y = 110, x = (t) => x0 + t * W;
    let b = `<rect x="${x(res === lo ? 0 : 0.5)}" y="${y - 12}" width="${W / 2}" height="24" rx="8" fill="#fde047" fill-opacity=".55"/>` + line(x0 - 20, y, x0 + W + 20, y);
    for (let i = 0; i <= 10; i++) b += line(x(i / 10), y - (i % 5 ? 6 : 12), x(i / 10), y + (i % 5 ? 6 : 12), 'currentColor', i % 5 ? 2 : 3);
    b += T(x(0), y + 36, fmt(lo)) + T(x(1), y + 36, fmt(hi)) + T(x(0.5), y + 36, fmt(mid), 'fill-opacity=".65"') + T(x(0.5), y + 56, 'האמצע', 'style="direction:rtl;font-size:13px"');
    const to = x(res === lo ? 0 : 1), px = x(f);
    if (px !== to) b += `<path d="M${px},${y - 14} Q${(px + to) / 2},${y - 70} ${to},${y - 16}" fill="none" stroke="${COL.hi}" stroke-width="3" stroke-dasharray="6 5"/><path d="M${to - 7},${y - 26} L${to},${y - 14} L${to + 7},${y - 26}" fill="none" stroke="${COL.hi}" stroke-width="3"/>`;
    b += `<circle cx="${px}" cy="${y}" r="9" fill="${COL.hi}"/>` + T(Math.min(370, Math.max(50, px)), 24, fmt(s.n), `fill="${COL.hi}" style="font-weight:800;font-size:19px;fill:${COL.hi}"`);
    return { html: svg(420, 180, b), caption: `${eq(fmt(s.n))} נמצא בין ${eq(fmt(lo))} ל-${eq(fmt(hi))}. ${f === 0.5 ? 'הוא בדיוק באמצע, ואז מעגלים למעלה' : `הוא קרוב יותר ל-${eq(fmt(res))}`}, ולכן ${eq(`${fmt(s.n)} ≈ ${fmt(res)}`)}.` };
  } },
  { name: 'הספרה השופטת', icon: '⚖️', render: (s) => {
    const { res } = roundParts(s), d = String(s.n).split(''), k = String(s.to).length - 1; // k = the target place
    const cards = d.map((c, i) => { const p = d.length - 1 - i; const cls = p === k ? 'tgt' : p === k - 1 ? 'jdg' : p < k - 1 ? 'zero' : ''; return `<span class="m4-dg ${cls}">${c}${p === k ? '<small>מעגלים אותה</small>' : p === k - 1 ? '<small>השופטת</small>' : ''}</span>${p && p % 3 === 0 ? '<i>,</i>' : ''}`; }).join('');
    const j = +(d[d.length - k] ?? 0);
    return { html: `<div class="m4-digits">${cards}</div>`, caption: `מעגלים ל${ROUND_NAME[s.to]}: מסתכלים על הספרה שמימין לספרת ${thePlace(k)}. היא ${eq(j)}, ${j >= 5 ? 'כלומר 5 או יותר: מוסיפים 1 לספרה שמעגלים' : 'כלומר פחות מ-5: הספרה שמעגלים לא משתנה'}, וכל מה שמימינה הופך ל-0. ${eq(`${fmt(s.n)} ≈ ${fmt(res)}`)}` };
  } },
  { name: 'הגבעה', icon: '⛰️', render: (s) => {
    const { lo, hi, mid, res, f } = roundParts(s), x = (t) => 50 + t * 320, y = (t) => 190 - 125 * (1 - Math.cos(2 * Math.PI * t)) / 2;
    const pts = Array.from({ length: 41 }, (_, i) => `${x(i / 40)},${y(i / 40).toFixed(1)}`).join(' ');
    const end = res === lo ? 0 : 1, px = x(f), py = y(f) - 13;
    return { html: svg(420, 240, `<polygon points="${x(0)},205 ${pts} ${x(1)},205" fill="#10b981" fill-opacity=".25" stroke="#10b981" stroke-width="3"/>
      ${line(x(0.5), 65, x(0.5), 205, 'currentColor', 2, 'stroke-dasharray="5 5" stroke-opacity=".5"')}${T(x(0.5), 228, fmt(mid), 'fill-opacity=".65"')}
      ${T(x(0), 228, fmt(lo))}${T(x(1), 228, fmt(hi))}<circle cx="${px}" cy="${py}" r="13" fill="${COL.hi}"/>
      <text x="${end ? px + 34 : px - 34}" y="${py + 6}" font-size="26" text-anchor="middle" fill="${COL.hi}">${end ? '↘' : '↙'}</text>
      ${T(Math.min(380, Math.max(40, end ? px - 6 : px + 6)), py - 22, fmt(s.n), `style="font-weight:800;fill:${COL.hi}"`)}`),
    caption: `הכדור ${eq(fmt(s.n))} עומד על גבעה. לאן הוא מתגלגל? ${f === 0.5 ? 'הוא בדיוק בפסגה, ומהפסגה תמיד ממשיכים קדימה' : f < 0.5 ? 'הוא לפני הפסגה, אז הוא חוזר אחורה' : 'הוא עבר את הפסגה, אז הוא ממשיך קדימה'}: ${eq(fmt(res))}.` };
  } },
  { name: 'מי קרוב יותר?', icon: '📐', render: (s) => {
    const { lo, hi, res } = roundParts(s), dl = s.n - lo, dh = hi - s.n;
    return { html: linesHtml([`<span>המרחק אחורה:</span> ${eq(`${fmt(s.n)} − ${fmt(lo)} = <b style="color:${dl < dh ? COL.c : 'inherit'}">${fmt(dl)}</b>`)}`, `<span>המרחק קדימה:</span> ${eq(`${fmt(hi)} − ${fmt(s.n)} = <b style="color:${dh <= dl ? COL.c : 'inherit'}">${fmt(dh)}</b>`)}`]),
      caption: `${dl === dh ? 'המרחקים שווים, ואז מעגלים למעלה' : 'בוחרים את המרחק הקטן יותר'}: ${eq(fmt(res))}.` };
  } },
];

// ================= a scaled number line: { lo, step, parts, v } =================
function scaleLine({ lo, step, parts, v }, mode) {
  const x = (i) => 42 + (i * 336) / parts, y = 90, k = (v - lo) / step;
  let b = line(26, y, 394, y);
  for (let i = 0; i <= parts; i++) {
    const end = i === 0 || i === parts;
    b += line(x(i), y - (end ? 12 : 8), x(i), y + (end ? 12 : 8), 'currentColor', end ? 3 : 2);
    if (end || (mode === 'all' && (parts <= 5 || i % 2 === 0) && i !== k)) b += T(x(i), y + 36, fmt(lo + i * step), end ? '' : 'fill-opacity=".7" style="font-size:12.5px"');
    if (mode === 'jump' && i < k) b += `<path d="M${x(i)},${y - 10} Q${(x(i) + x(i + 1)) / 2},${y - 46} ${x(i + 1)},${y - 10}" fill="none" stroke="${COL.a}" stroke-width="3"/>`;
  }
  b += `<circle cx="${x(k)}" cy="${y}" r="9" fill="${COL.hi}"/><text x="${x(k)}" y="${mode === 'jump' ? 26 : 62}" text-anchor="middle" style="font:800 20px Rubik,sans-serif;fill:${COL.hi}">${mode === 'q' ? '?' : fmt(v)}</text>`;
  return svg(420, 140, b, 'ציר מספרים');
}
const stepText = (s) => eq(`(${fmt(s.lo + s.step * s.parts)} − ${fmt(s.lo)}) : ${s.parts} = ${fmt(s.step)}`);
const lineMethods = [
  { name: 'כל השנתות', icon: '📏', render: (s) => ({ html: scaleLine(s, 'all'), caption: `כל רווח על הציר שווה ${eq(fmt(s.step))}. הנקודה האדומה: ${eq(fmt(s.v))}.` }) },
  { name: 'קופצים וסופרים', icon: '🐸', render: (s) => ({ html: scaleLine(s, 'jump'), caption: `מתחילים ב-${eq(fmt(s.lo))} וקופצים ${(s.v - s.lo) / s.step === 1 ? 'קפיצה אחת' : `${(s.v - s.lo) / s.step} קפיצות`} של ${eq(fmt(s.step))}: ${eq(`${fmt(s.lo)} + ${(s.v - s.lo) / s.step} × ${fmt(s.step)} = ${fmt(s.v)}`)}` }) },
  { name: 'כמה שווה רווח?', icon: '🔍', render: (s) => ({ html: linesHtml([`<small>כמה יש מקצה לקצה?</small> ${eq(`${fmt(s.lo + s.step * s.parts)} − ${fmt(s.lo)} = ${fmt(s.step * s.parts)}`)}`, `<small>כמה רווחים?</small> ${eq(s.parts)}`, `<small>כל רווח:</small> ${eq(`${fmt(s.step * s.parts)} : ${s.parts} = ${fmt(s.step)}`)}`]), caption: `סופרים רווחים, לא קווים! ${stepText(s)}` }) },
];

// ================= order of operations: { e: '40 − (6 + 2) × 4' } =================
const tokenize = (e) => { let id = 0; return (e.match(/\d+|[+−×:()]/g) || []).map((t) => (/\d/.test(t) ? { n: +t, node: { v: +t, h: 0 } } : '()'.includes(t) ? { p: t } : { op: t, id: id++ })); };
const calc = (a, op, b) => (op === '+' ? a + b : op === '−' ? a - b : op === '×' ? a * b : a / b);
// The solving order: [{ tokens (before), at (index of the operator), val }], the final value and the tree of calculations.
export function reduce(e) {
  let t = tokenize(e);
  const steps = [];
  while (t.length > 1) {
    const close = t.findIndex((x) => x.p === ')');
    let s = 0, end = t.length;
    if (close >= 0) { end = close; s = t.slice(0, close).findLastIndex((x) => x.p === '(') + 1; }
    const inside = t.slice(s, end);
    let k = inside.findIndex((x) => x.op === '×' || x.op === ':');
    if (k < 0) k = inside.findIndex((x) => x.op);
    const at = s + k, L = t[at - 1], R = t[at + 1], val = calc(L.n, t[at].op, R.n);
    steps.push({ tokens: t, at, val, a: L.n, b: R.n, op: t[at].op, id: t[at].id, paren: close >= 0 });
    const res = { n: val, node: { v: val, op: t[at].op, l: L.node, r: R.node, h: Math.max(L.node.h, R.node.h) + 1 } };
    t = [...t.slice(0, at - 1), res, ...t.slice(at + 2)];
    if (close >= 0 && inside.length === 3) { const i = t.indexOf(res); t = [...t.slice(0, i - 1), res, ...t.slice(i + 2)]; }
  }
  return { steps, value: t[0].n, tree: t[0].node };
}
const tokText = (t) => t.map((x) => x.p ?? x.op ?? fmt(x.n));
export const joinTok = (t) => tokText(t).join(' ').replace(/\( /g, '(').replace(/ \)/g, ')');
const RANK = { paren: [COL.d, 'סוגריים'], mul: [COL.b, 'כפל וחילוק'], add: [COL.a, 'חיבור וחיסור'] };
const rankOf = (s) => (s.paren ? 'paren' : '×:'.includes(s.op) ? 'mul' : 'add');
export const whyStep = (s) => (s.paren ? 'קודם מה שבסוגריים' : '×:'.includes(s.op) ? (s.tokens.some((x) => x.op === '+' || x.op === '−') ? 'כפל וחילוק לפני חיבור וחיסור' : 'כפל וחילוק, משמאל לימין') : 'חיבור וחיסור, משמאל לימין');
const opsMethods = [
  { name: 'צעד אחרי צעד', icon: '👣', render: ({ e }) => {
    const { steps, value } = reduce(e);
    return { html: `<div class="m4-ops">${steps.map((s) => { const w = tokText(s.tokens), c = RANK[rankOf(s)][0]; return `<div><span class="eq">${w.map((x, i) => (i >= s.at - 1 && i <= s.at + 1 ? `<u style="--c:${c}">${x}</u>` : x)).join(' ')}</span><small style="color:${c}">${whyStep(s)}</small></div>`; }).join('')}<div><span class="eq m4-final">= ${fmt(value)}</span></div></div>`,
      caption: 'בכל שורה פותרים רק את הפעולה המסומנת, ומעתיקים את כל השאר בדיוק כמו שהוא.' };
  } },
  { name: 'מספרים את הסדר', icon: '🔢', render: ({ e }) => {
    const { steps } = reduce(e), order = Object.fromEntries(steps.map((s, i) => [s.id, i]));
    return { html: `<div class="m4-ord">${tokenize(e).map((x) => (x.op ? `<span class="m4-op" style="--c:${RANK[rankOf(steps[order[x.id]])][0]}"><sup>${order[x.id] + 1}</sup>${x.op}</span>` : `<span>${x.p ?? x.n}</span>`)).join('')}</div>
      <div class="m8-legend">${Object.values(RANK).map(([c, n], i) => `<span><i style="background:${c}"></i>${i + 1}. ${n}</span>`).join('')}</div>`,
    caption: 'לפני שמחשבים, כותבים מעל כל סימן פעולה מספר: מי ראשון, מי שני. קודם סוגריים, אחר כך כפל וחילוק, ובסוף חיבור וחיסור. באותה דרגה הולכים משמאל לימין.' };
  } },
  { name: 'עץ חישוב', icon: '🌳', render: ({ e }) => {
    const { tree } = reduce(e); let i = 0; const nodes = [];
    const place = (n) => { if (n.l) { place(n.l); place(n.r); n.x = (n.l.x + n.r.x) / 2; } else { n.x = 50 + 90 * i++; } n.y = 34 + n.h * 74; nodes.push(n); };
    place(tree);
    let b = '';
    nodes.filter((n) => n.l).forEach((n) => { b += line(n.l.x, n.l.y, n.x, n.y, 'currentColor', 3, 'stroke-opacity=".35"') + line(n.r.x, n.r.y, n.x, n.y, 'currentColor', 3, 'stroke-opacity=".35"'); });
    nodes.forEach((n) => { const c = n.op ? ('×:'.includes(n.op) ? COL.b : COL.a) : '#64748b'; b += `<rect x="${n.x - 27}" y="${n.y - 20}" width="54" height="40" rx="12" fill="${c}"/><text x="${n.x}" y="${n.y + 1}" text-anchor="middle" dominant-baseline="central" style="font:800 20px Rubik,sans-serif;fill:#fff">${fmt(n.v)}</text>${n.op ? T(n.x, n.y - 27, n.op, 'style="font-weight:800;font-size:22px"') : ''}`; });
    return { html: svg(Math.max(300, 90 * i + 10), tree.h * 74 + 64, b), caption: 'כל שני מספרים שמתחברים נותנים תוצאה חדשה, והיא ממשיכה למטה. התשובה מחכה בתחתית העץ.' };
  } },
  { name: 'מה הטעות הנפוצה?', icon: '⚠️', ok: ({ e }) => { const w = ltrValue(e); return w !== reduce(e).value && w >= 0 && Number.isInteger(w); }, render: ({ e }) => {
    const { value } = reduce(e);
    return { html: linesHtml([`${eq(`${esc(e)} = ${fmt(ltrValue(e))}`)} ✘ <small>סתם משמאל לימין</small>`, `${eq(`${esc(e)} = <b style="color:${COL.c}">${fmt(value)}</b>`)} ✔ <small>לפי סדר הפעולות</small>`]), caption: 'אם פותרים סתם משמאל לימין, בלי לשים לב לסדר, יוצאת תשובה אחרת. לכן יש כלל אחד לכולם.' };
  } },
];
export function ltrValue(e) { const t = tokenize(e).filter((x) => !x.p); let v = t[0].n; for (let i = 1; i < t.length; i += 2) v = calc(v, t[i].op, t[i + 1].n); return v; }

// ================= word problems =================
// { rows: [{ label, segs: [{ v, q? }] }], total?: { v, q? }, flow: [start, [op, x, result], …], know: [], ask, eqs: [], check }
const barSeg = (g, i, max) => `<span class="m4-seg ${g.q ? 'q' : ''}" style="flex:${Math.max(g.v, max * 0.16)};--c:${PAL[i % 10]}">${g.q ? '<b>?</b>' : ''}${fmt(g.v)}</span>`;
const storyMethods = [
  { name: 'מודל פסים', icon: '🟦', render: (s) => {
    const sums = s.rows.map((r) => r.segs.reduce((a, g) => a + g.v, 0)), max = Math.max(...sums);
    return { html: `<div class="m4-bars">${s.rows.map((r, k) => `<div class="m4-row"><b>${esc(r.label || '')}</b><div class="m4-track"><div class="m4-bar" style="width:${Math.max(18, (100 * sums[k]) / max)}%">${r.segs.map((g, i) => barSeg(g, r.same ? k : i + k, sums[k])).join('')}</div></div></div>`).join('')}
      ${s.total ? `<div class="m4-row"><b>ביחד</b><div class="m4-track"><div class="m4-total ${s.total.q ? 'q' : ''}">${s.total.q ? '? = ' : ''}${fmt(s.total.v)}</div></div></div>` : ''}</div>`,
    caption: 'כל פס הוא כמות מהסיפור. מה שמסומן ב-? הוא מה ששואלים עליו.' };
  } },
  { name: 'יודעים, שואלים, עושים', icon: '📋', render: (s) => ({
    html: `<div class="m4-plan"><div><b>🧠 מה יודעים?</b>${s.know.map((k) => `<p>${mix(k)}</p>`).join('')}</div><div><b>❓ מה שואלים?</b><p>${mix(s.ask)}</p></div><div><b>✏️ מה עושים?</b>${s.eqs.map((k) => `<p>${eq(esc(k))}</p>`).join('')}</div></div>`,
    caption: 'לפני שמחשבים, מספרים את הבעיה במילים שלכם: מה כתוב, ומה לא יודעים.' }) },
  { name: 'מסלול החישוב', icon: '🛤️', render: (s) => ({
    html: `<div class="m8-ladder">${s.flow.map((f, i) => (Array.isArray(f) ? `<span class="m8-arr">${eq(`${f[0]} ${fmt(f[1])}`)}<br>→</span><span class="m8-step" style="--c:${i === s.flow.length - 1 ? COL.c : COL.a}"><b>${fmt(f[2])}</b></span>` : `<span class="m8-step" style="--c:#64748b"><b>${fmt(f)}</b></span>`)).join('')}</div>`,
    caption: s.flow.length > 2 ? 'בבעיה דו-שלבית התוצאה של השלב הראשון נכנסת לשלב השני.' : 'מתחילים ממה שיודעים, ועושים פעולה אחת.' }) },
  { name: 'בודקים את התשובה', icon: '🔁', render: (s) => ({ html: linesHtml([...s.eqs.map((k) => eq(esc(k))), `✅ ${eq(esc(s.check))}`]), caption: 'בודקים בעזרת הפעולה ההפוכה: חיבור בודק חיסור, וכפל בודק חילוק. ואז קוראים שוב את השאלה: ענינו על מה ששאלו?' }) },
];
const mix = (s) => String(s).split('$').map((x, i) => (i % 2 ? eq(esc(x)) : esc(x))).join('');

// ================= diagrams =================
// { kind: 'bar'|'bar2'|'picto', title, unit, cats: [{ n, v, w? }], step, max, per, sym, series: [a, b], hl: [index] }
const BLUE = '#2563eb', ORANGE = '#ea580c';
function barChart(s, show) {
  const L = 62, R = 14, top = 20, H = 230, W = 440, n = s.cats.length, slot = (W - L - R) / n, two = s.kind === 'bar2', y = (v) => top + H - (v / s.max) * H;
  let b = '';
  for (let v = 0; v <= s.max; v += s.step) b += line(L, y(v), W - R, y(v), 'currentColor', v ? 1 : 2.5, v ? 'stroke-opacity=".22"' : '') + `<text x="${L - 8}" y="${y(v) + 5}" text-anchor="end" class="m8-t">${fmt(v)}</text>`;
  s.cats.forEach((c, i) => {
    const cx = L + slot * (i + 0.5), bw = Math.min(two ? 30 : 46, slot * (two ? 0.34 : 0.55)), on = show && s.hl?.includes(i), dim = show && s.hl?.length && !on;
    const bars = two ? [[c.v, cx - bw - 1, BLUE], [c.w, cx + 1, ORANGE]] : [[c.v, cx - bw / 2, BLUE]];
    bars.forEach(([v, x, col]) => {
      const r = Math.min(4, y(0) - y(v));
      b += `<path d="M${x},${y(0)} V${y(v) + r} q0,${-r} ${r},${-r} H${x + bw - r} q${r},0 ${r},${r} V${y(0)} Z" fill="${col}" fill-opacity="${dim ? 0.4 : 1}"/>`;
      if (on) b += line(L, y(v), x, y(v), COL.hi, 2.5, 'stroke-dasharray="6 5"');
      if (show) b += `<text x="${x + bw / 2}" y="${y(v) - 6}" text-anchor="middle" class="m8-t" style="font-weight:800">${fmt(v)}</text>`;
    });
    b += `<text x="${cx}" y="${top + H + 24}" text-anchor="middle" class="m8-t" style="direction:rtl">${esc(c.n)}</text>`;
  });
  return `<div class="m4-ct">${esc(s.title)}</div>${two ? `<div class="m8-legend"><span><i style="background:${BLUE}"></i>${esc(s.series[0])}</span><span><i style="background:${ORANGE}"></i>${esc(s.series[1])}</span></div>` : ''}${svg(W, top + H + 38, b, esc(s.title))}`;
}
const pictoRow = (v, s) => { const k = v / s.per, full = Math.floor(k); return `${s.sym.repeat(full)}${k > full ? `<span class="m8-half">${s.sym}</span>` : ''}`; };
const pictoChart = (s, show) => `<div class="m4-ct">${esc(s.title)}</div><table class="m8-picto">${s.cats.map((c, i) => `<tr class="${show && s.hl?.includes(i) ? 'm8-on' : ''}"><th>${esc(c.n)}</th><td>${pictoRow(c.v, s)}</td>${show ? `<td>${eq(fmt(c.v))}</td>` : ''}</tr>`).join('')}</table><p class="m8-note">כל ${s.sym} = ${eq(s.per)} ${esc(s.unit)}</p>`;
const theChart = (s, show) => (s.kind === 'picto' ? pictoChart(s, show) : barChart(s, show));
const chartMethods = [
  { name: 'קוראים מהתרשים', icon: '📊', render: (s) => ({ html: theChart(s, true), caption: s.kind === 'picto' ? `סופרים סמלים וכופלים ב-${eq(s.per)}. חצי סמל = ${eq(s.per / 2)}.` : `מהקצה העליון של העמודה הולכים בקו ישר אל המספרים שבצד. כאן כל קפיצה בציר היא ${eq(fmt(s.step))}, וקצה באמצע בין שני קווים הוא חצי קפיצה.` }) },
  { name: 'טבלה', icon: '📋', render: (s) => ({ html: `<table class="m8-table"><tr><th></th>${(s.series || [s.unit]).map((x) => `<th>${esc(x)}</th>`).join('')}</tr>${s.cats.map((c, i) => `<tr><th>${esc(c.n)}</th><td class="${s.hl?.includes(i) ? 'm8-on' : ''}">${fmt(c.v)}</td>${s.kind === 'bar2' ? `<td class="${s.hl?.includes(i) ? 'm8-on' : ''}">${fmt(c.w)}</td>` : ''}</tr>`).join('')}</table>`, caption: 'אותם נתונים בטבלה. כדאי לרשום ליד כל עמודה את המספר שלה, ורק אז לחשב.' }) },
  { name: 'מהגדול לקטן', icon: '🏆', render: (s) => {
    const list = s.cats.map((c, i) => ({ n: c.n, v: c.v + (c.w || 0), on: s.hl?.includes(i) })).sort((a, b) => b.v - a.v);
    return { html: `<div class="m4-rank">${list.map((c) => `<div><b>${esc(c.n)}</b><span class="m4-track"><i style="width:${(100 * c.v) / list[0].v}%;background:${BLUE}"></i></span>${eq(fmt(c.v))}</div>`).join('')}</div>`, caption: `${s.kind === 'bar2' ? 'הסכום של שתי העמודות בכל קבוצה, מסודר' : 'מסודר'} מהגדול לקטן: קל לראות מי הכי הרבה, מי הכי מעט ובכמה.` };
  } },
];

// ================= zero and one: { op, a, b } =================
const val0 = ({ op, a, b }) => (op === ':' && b === 0 ? null : calc(a, op, b));
const ZRULES = [
  ['x0', (s) => s.op === '×' && (s.a === 0 || s.b === 0), '7 × 0 = 0', 'כל מספר כפול 0 הוא 0'],
  ['x1', (s) => s.op === '×' && (s.a === 1 || s.b === 1), '7 × 1 = 7', 'כל מספר כפול 1 נשאר אותו מספר'],
  ['0:', (s) => s.op === ':' && s.a === 0 && s.b !== 0, '0 : 7 = 0', '0 חלקי מספר הוא 0'],
  [':0', (s) => s.op === ':' && s.b === 0, '7 : 0 אי אפשר', 'אי אפשר לחלק ב-0'],
  [':1', (s) => s.op === ':' && s.b === 1, '7 : 1 = 7', 'מספר חלקי 1 נשאר אותו מספר'],
  ['n:n', (s) => s.op === ':' && s.a === s.b, '7 : 7 = 1', 'מספר חלקי עצמו הוא 1'],
  ['+0', (s) => '+−'.includes(s.op) && s.b === 0, '7 + 0 = 7 , 7 − 0 = 7', 'להוסיף או להוריד 0 לא משנה כלום'],
  ['n-n', (s) => s.op === '−' && s.a === s.b, '7 − 7 = 0', 'מספר פחות עצמו הוא 0'],
];
export const zeroRule = (s) => ZRULES.find((r) => r[1](s))[3];
const exZ = (s) => `${fmt(s.a)} ${s.op} ${fmt(s.b)}`;
const zeroMethods = [
  { name: 'הסיפור', icon: '🍪', render: (s) => {
    const { op, a, b } = s, v = val0(s), few = (k) => (k <= 6 ? '🍪'.repeat(k) : `🍪 × ${fmt(k)}`);
    const plates = (k, inside) => `<div class="m4-plates">${k === 0 ? '<em>אין אף צלחת</em>' : Array.from({ length: Math.min(k, 6) }, () => `<span>${inside || '&nbsp;'}</span>`).join('') + (k > 6 ? '<em>…</em>' : '')}</div>`;
    if (op === '×') return { html: plates(a, few(b)), caption: `${eq(exZ(s))}: ${fmt(a)} צלחות, ובכל צלחת ${fmt(b)} עוגיות. ביחד ${eq(fmt(v))}.` };
    if (op === ':') return b === 0
      ? { html: `<div class="m4-plates">${few(a)} <em>→ ולמי?</em></div>`, caption: `מחלקים ${fmt(a)} עוגיות ל-0 ילדים. אין למי לחלק! לכן אין תשובה לתרגיל ${eq(exZ(s))}.` }
      : { html: plates(b, few(v)), caption: `מחלקים ${fmt(a)} עוגיות שווה בשווה ל-${fmt(b)} צלחות: בכל צלחת ${eq(fmt(v))}.` };
    return { html: `<div class="m4-plates"><span>${few(a)}</span> <em>${op}</em> <span>${few(b) || '&nbsp;'}</span></div>`, caption: `${op === '+' ? 'מוסיפים' : 'מורידים'} ${fmt(b)}: נשאר ${eq(fmt(v))}.` };
  } },
  { name: 'כרטיס הכללים', icon: '📜', render: (s) => { const on = ZRULES.find((r) => r[1](s)); return { html: `<table class="m8-table m4-rules">${ZRULES.map((r) => `<tr class="${r === on ? 'on' : ''}"><td><span dir="${r[0] === ':0' ? 'rtl' : 'ltr'}">${r[0] === ':0' ? `${eq('7 : 0')} ✘` : eq(r[2])}</span></td><th>${r[3]}</th></tr>`).join('')}</table>`, caption: `הכלל שמתאים כאן: <b>${on[3]}</b>.` }; } },
  { name: 'מגלים את החוקיות', icon: '🔎', render: (s) => {
    const { op, a, b } = s, m = Math.max(a, b) || 1, rows = [];
    if (op === ':' && b === 0) { [1, 2, 10].forEach((k) => rows.push(`${eq(`0 × ${k} = 0`)} <small>לא ${fmt(a)}</small>`)); return { html: linesHtml(rows), caption: `${eq(`${fmt(a)} : 0 = ?`)} פירושו: איזה מספר כפול 0 נותן ${fmt(a)}? אין מספר כזה, כי כל מספר כפול 0 הוא 0.` }; }
    if (op === '×') { [3, 2, 1, 0].forEach((k) => rows.push(eq(`${k === Math.min(a, b) ? '<b>' : ''}${k} × ${fmt(m)} = ${fmt(k * m)}${k === Math.min(a, b) ? '</b>' : ''}`))); return { html: linesHtml(rows), caption: `בכל שורה יורדת עוד קבוצה של ${fmt(m)}. בקבוצה אחת יש ${fmt(m)}, ובאפס קבוצות אין כלום.` }; }
    if (op === ':') { [1, 2, 5].forEach((k) => rows.push(eq(a === 0 ? `0 : ${k} = 0` : b === 1 ? `${k} : 1 = ${k}` : `${k} : ${k} = 1`))); rows.push(eq(`<b>${exZ(s)} = ${fmt(val0(s))}</b>`)); return { html: linesHtml(rows), caption: 'מנסים עם מספרים קטנים, ורואים שאותו דבר קורה תמיד.' }; }
    [1, 2, 5].forEach((k) => rows.push(eq(b === 0 ? `${k} ${op} 0 = ${k}` : `${k} − ${k} = 0`))); rows.push(eq(`<b>${exZ(s)} = ${fmt(val0(s))}</b>`));
    return { html: linesHtml(rows), caption: 'מנסים עם מספרים קטנים, ורואים שאותו דבר קורה תמיד.' };
  } },
];

// ================= polygons and diagonals: { n, seg?: [i, j] or [i, 'm', j] (from a vertex to the middle of side j) } =================
export const POLY = { 3: 'משולש', 4: 'מרובע', 5: 'מחומש', 6: 'משושה', 7: 'משובע', 8: 'מתומן' };
const WOB = [1, 0.93, 1.04, 0.95, 1.02, 0.94, 1.03, 0.96];
const polyPts = (n) => Array.from({ length: n }, (_, i) => { const t = -Math.PI / 2 - Math.PI / n + (2 * Math.PI * i) / n, r = 96 * WOB[i]; return [150 + 1.25 * r * Math.cos(t), 122 + r * Math.sin(t)]; });
export const VERT = 'ABCDEFGH';
const outer = (p, c, d) => { const L = Math.hypot(p[0] - c[0], p[1] - c[1]) || 1; return [p[0] + ((p[0] - c[0]) / L) * d, p[1] + ((p[1] - c[1]) / L) * d]; };
function polyDraw(s, segs = [], o = {}) {
  const P = polyPts(s.n), end = (k) => (k.length === 3 ? [P[k[0]], [(P[k[2]][0] + P[(k[2] + 1) % s.n][0]) / 2, (P[k[2]][1] + P[(k[2] + 1) % s.n][1]) / 2]] : [P[k[0]], P[k[1]]]);
  let b = `<polygon points="${P.map((p) => p.map((v) => v.toFixed(1)).join()).join(' ')}" fill="${COL.a}" fill-opacity=".12" stroke="currentColor" stroke-width="3.5" stroke-linejoin="round"/>`;
  segs.forEach((k, i) => { const [p, q] = end(k); b += line(p[0].toFixed(1), p[1].toFixed(1), q[0].toFixed(1), q[1].toFixed(1), o.multi ? PAL[i % 10] : COL.hi, 4.5); });
  P.forEach((p, i) => { const q = outer(p, [150, 122], 18); b += `<circle cx="${p[0]}" cy="${p[1]}" r="${o.from === i ? 8 : 5}" fill="${o.from === i ? COL.hi : 'currentColor'}"/>` + T(q[0].toFixed(1), (q[1] + 6).toFixed(1), VERT[i], 'style="font-weight:800;font-size:18px"'); });
  return svg(300, 250, b, POLY[s.n]);
}
export const diagFrom = (n, i = 0) => Array.from({ length: n }, (_, j) => j).filter((j) => j !== i && (j - i + n) % n !== 1 && (i - j + n) % n !== 1).map((j) => [i, j]);
export const allDiags = (n) => Array.from({ length: n }, (_, i) => diagFrom(n, i)).flat().filter(([i, j]) => i < j);
const polyMethods = [
  { name: 'אלכסון או לא?', icon: '🔍', render: (s) => {
    const k = s.seg || (s.n > 3 ? [0, 2] : [0, 1]), mid = k.length === 3, d = !mid && allDiags(s.n).some(([i, j]) => (i === k[0] && j === k[1]) || (i === k[1] && j === k[0]));
    return { html: polyDraw(s, [k]), caption: mid ? `הקטע האדום יוצא מהקודקוד ${VERT[k[0]]}, אבל נגמר באמצע צלע ולא בקודקוד. לכן הוא <b>לא</b> אלכסון.` : d ? `הקטע ${eq(VERT[k[0]] + VERT[k[1]])} מחבר שני קודקודים שאינם שכנים. זה <b>אלכסון</b>.` : `${VERT[k[0]]} ו-${VERT[k[1]]} הם קודקודים שכנים, ולכן ${eq(VERT[k[0]] + VERT[k[1]])} הוא <b>צלע</b> ולא אלכסון.` };
  } },
  { name: 'מקודקוד אחד', icon: '🪭', render: (s) => ({ html: polyDraw(s, diagFrom(s.n, 0), { from: 0 }), caption: s.n === 3 ? 'במשולש כל הקודקודים שכנים, אז אין לאן למתוח אלכסון: 0 אלכסונים.' : `מהקודקוד A לא מותחים אלכסון לעצמו ולא לשני השכנים שלו. נשארו ${eq(`${s.n} − 3 = ${s.n - 3}`)} אלכסונים.` }) },
  { name: 'כל האלכסונים', icon: '🕸️', render: (s) => { const all = allDiags(s.n); return { html: polyDraw(s, all, { multi: true }), caption: all.length ? `ב${POLY[s.n]} יש ${eq(all.length)} אלכסונים: ${eq(all.map(([i, j]) => VERT[i] + VERT[j]).join(', '))}. סופרים מסודר, קודקוד אחרי קודקוד, ולא סופרים פעמיים (${eq('AC')} ו-${eq('CA')} הם אותו אלכסון).` : 'למשולש אין אלכסונים בכלל.' }; } },
  { name: 'טבלה', icon: '📋', render: (s) => ({ html: `<table class="m8-table"><tr><th>מצולע</th><th>צלעות</th><th>אלכסונים מקודקוד אחד</th><th>בסך הכול</th></tr>${[3, 4, 5, 6].concat(s.n > 6 ? [s.n] : []).map((n) => `<tr><th>${POLY[n]}</th>${[n, n - 3, (n * (n - 3)) / 2].map((v) => `<td class="${n === s.n ? 'm8-on' : ''}">${v}</td>`).join('')}</tr>`).join('')}</table>`, caption: 'השם של המצולע מגלה כמה צלעות יש לו, ומספר הקודקודים שווה למספר הצלעות.' }) },
];

// ================= parallel and perpendicular sides: { shape, hl?: [side, side] } side i goes from vertex i to i+1 =================
export const SHAPES = {
  rect: { name: 'מלבן', pts: [[0, 0], [8, 0], [8, 5], [0, 5]] },
  square: { name: 'ריבוע', pts: [[0, 0], [6, 0], [6, 6], [0, 6]] },
  tilt: { name: 'ריבוע מסובב', pts: [[2, 0], [7, 2], [5, 7], [0, 5]] },
  para: { name: 'מקבילית', pts: [[2, 0], [9, 0], [7, 5], [0, 5]] },
  rhomb: { name: 'מעוין', pts: [[4, 0], [8, 3], [4, 6], [0, 3]] },
  trap: { name: 'טרפז', pts: [[2, 0], [6, 0], [9, 5], [0, 5]] },
  rtrap: { name: 'טרפז ישר זווית', pts: [[0, 0], [5, 0], [8, 5], [0, 5]] },
  kite: { name: 'דלתון', pts: [[4, 0], [7, 2], [4, 7], [1, 2]] },
  rtri: { name: 'משולש ישר זווית', pts: [[0, 0], [8, 5], [0, 5]] },
  tri: { name: 'משולש', pts: [[3, 0], [8, 5], [0, 5]] },
  house: { name: 'מחומש', pts: [[4, 0], [8, 3], [8, 7], [0, 7], [0, 3]] },
  hex: { name: 'משושה', pts: [[2, 0], [6, 0], [8, 3], [6, 6], [2, 6], [0, 3]] },
};
const sideVec = (P, i) => { const a = P[i], b = P[(i + 1) % P.length]; return [b[0] - a[0], b[1] - a[1]]; };
export function relation(shape, i, j) { const P = SHAPES[shape].pts, u = sideVec(P, i), v = sideVec(P, j); return u[0] * v[1] === u[1] * v[0] ? 'par' : u[0] * v[0] + u[1] * v[1] === 0 ? 'perp' : 'none'; }
export function pairs(shape, rel) { const n = SHAPES[shape].pts.length, out = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (relation(shape, i, j) === rel) out.push([i, j]); return out; }
export const sideNm = (shape, i) => VERT[i] + VERT[(i + 1) % SHAPES[shape].pts.length];
function shapeDraw(shape, { col = {}, marks = [], extend = [], arrows = {} } = {}) {
  const raw = SHAPES[shape].pts, k = 26, w = Math.max(...raw.map((p) => p[0])), h = Math.max(...raw.map((p) => p[1])), pad = 62, W = w * k + 2 * pad, H = h * k + 2 * pad - 30;
  const P = raw.map(([x, y]) => [x * k + pad, y * k + pad - 15]), n = P.length, c = [P.reduce((a, p) => a + p[0], 0) / n, P.reduce((a, p) => a + p[1], 0) / n];
  let b = `<polygon points="${P.map((p) => p.join()).join(' ')}" fill="${COL.a}" fill-opacity=".1"/>`;
  extend.forEach((i) => { const p = P[i], q = P[(i + 1) % n], L = Math.hypot(q[0] - p[0], q[1] - p[1]), ux = (q[0] - p[0]) / L, uy = (q[1] - p[1]) / L; b += line(p[0] - ux * 300, p[1] - uy * 300, q[0] + ux * 300, q[1] + uy * 300, col[i] || COL.hi, 2.5, 'stroke-dasharray="8 7" stroke-opacity=".7"'); });
  P.forEach((p, i) => { const q = P[(i + 1) % n]; b += line(p[0], p[1], q[0], q[1], col[i] || 'currentColor', col[i] ? 6 : 3.5);
    if (arrows[i]) { const L = Math.hypot(q[0] - p[0], q[1] - p[1]); let ux = (q[0] - p[0]) / L, uy = (q[1] - p[1]) / L; if (ux < 0 || (ux === 0 && uy < 0)) { ux = -ux; uy = -uy; } for (let t = 0; t < arrows[i]; t++) { const m = [(p[0] + q[0]) / 2 + ux * (t * 10 + 4), (p[1] + q[1]) / 2 + uy * (t * 10 + 4)]; b += `<path d="M${m[0] - ux * 9 - uy * 7},${m[1] - uy * 9 + ux * 7} L${m[0]},${m[1]} L${m[0] - ux * 9 + uy * 7},${m[1] - uy * 9 - ux * 7}" fill="none" stroke="currentColor" stroke-width="3"/>`; } } });
  marks.forEach((i) => { const p = P[i], a = P[(i + n - 1) % n], q = P[(i + 1) % n], un = (z) => { const L = Math.hypot(z[0] - p[0], z[1] - p[1]); return [((z[0] - p[0]) / L) * 15, ((z[1] - p[1]) / L) * 15]; }, u = un(a), v = un(q); b += `<path d="M${p[0] + u[0]},${p[1] + u[1]} L${p[0] + u[0] + v[0]},${p[1] + u[1] + v[1]} L${p[0] + v[0]},${p[1] + v[1]}" fill="none" stroke="${COL.hi}" stroke-width="3"/>`; });
  P.forEach((p, i) => { const q = outer(p, c, 17); b += T(q[0].toFixed(1), (q[1] + 6).toFixed(1), VERT[i], 'style="font-weight:800;font-size:18px"'); });
  return svg(W, H, b, SHAPES[shape].name).replace('<svg ', `<svg data-w="${W}" `);
}
const hlOf = (s) => s.hl || pairs(s.shape, 'par')[0] || pairs(s.shape, 'perp')[0] || [0, 1];
const hlCol = (s) => { const [i, j] = hlOf(s); return { [i]: COL.hi, [j]: COL.a }; };
const cornersOf = (shape) => { const n = SHAPES[shape].pts.length; return Array.from({ length: n }, (_, i) => i).filter((i) => relation(shape, (i + n - 1) % n, i) === 'perp'); };
const nameList = (s, rel) => eq(pairs(s.shape, rel).map(([i, j]) => `${sideNm(s.shape, i)} ${rel === 'par' ? '∥' : '⊥'} ${sideNm(s.shape, j)}`).join(' , '));
const sideMethods = [
  { name: 'ממשיכים את הצלעות', icon: '↔️', render: (s) => { const [i, j] = hlOf(s), r = relation(s.shape, i, j), a = eq(sideNm(s.shape, i)), b = eq(sideNm(s.shape, j));
    return { html: shapeDraw(s.shape, { col: hlCol(s), extend: [i, j], marks: cornersOf(s.shape).filter((v) => { const n = SHAPES[s.shape].pts.length; return [i, j].includes(v) && [i, j].includes((v + n - 1) % n); }) }),
      caption: r === 'par' ? `ממשיכים את ${a} ואת ${b} לשני הצדדים: הן אף פעם לא ייפגשו, והמרחק ביניהן תמיד אותו מרחק. הן <b>מקבילות</b>.` : r === 'perp' ? `${a} ו-${b} נפגשות בזווית ישרה, כמו פינה של דף. הן <b>מאונכות</b>.` : `${a} ו-${b} נפגשות (או ייפגשו אם נמשיך אותן), אבל לא בזווית ישרה. הן <b>לא מקבילות ולא מאונכות</b>.` }; } },
  { name: 'צלעות מקבילות', icon: '🛤️', render: (s) => { const pr = pairs(s.shape, 'par'), col = {}, arrows = {}; pr.forEach(([i, j], k) => { col[i] = col[j] = PAL[k]; arrows[i] = arrows[j] = k + 1; });
    return { html: shapeDraw(s.shape, { col, arrows }), caption: pr.length ? `כל זוג מקבילות באותו צבע ובאותו מספר חצים. כאן ${pr.length === 1 ? 'יש זוג אחד' : `יש ${pr.length} זוגות`}: ${nameList(s, 'par')}` : 'אין כאן אף זוג של צלעות מקבילות: כל שתי צלעות נפגשות אם ממשיכים אותן.' }; } },
  { name: 'צלעות מאונכות', icon: '📐', render: (s) => { const m = cornersOf(s.shape);
    return { html: shapeDraw(s.shape, { marks: m }), caption: m.length ? `סימן הריבוע הקטן = זווית ישרה. כאן יש ${m.length === 1 ? 'זווית ישרה אחת' : `${m.length} זוויות ישרות`}, וכל אחת היא זוג צלעות מאונכות: ${nameList(s, 'perp')}` : 'אין כאן אף זווית ישרה, ולכן אין צלעות מאונכות.' }; } },
  { name: 'בחיים', icon: '🚂', render: () => ({ html: `<div class="m4-life"><div>${svg(170, 120, `${line(15, 35, 155, 35, COL.a, 5)}${line(15, 85, 155, 85, COL.a, 5)}${[30, 58, 86, 114, 142].map((x) => line(x, 24, x, 96, '#92400e', 5, 'stroke-opacity=".5"')).join('')}`)}<b>מקבילות</b><small>כמו פסי רכבת: לא נפגשות</small></div><div>${svg(170, 120, `${line(45, 15, 45, 100, COL.hi, 5)}${line(45, 100, 150, 100, COL.a, 5)}<path d="M45,82 h18 v18" fill="none" stroke="currentColor" stroke-width="3"/>`)}<b>מאונכות</b><small>כמו פינה של דף: 90°</small></div></div>`, caption: 'איך בודקים? מצמידים פינה של דף לשתי הצלעות. אם היא מתאימה בדיוק, הן מאונכות.' }) },
];

const DESC = '<br>בסדר יורד מתחילים מהגדול, אז קוראים מהסוף להתחלה.';
const one = (render) => [{ render: (s) => ({ html: render(s), caption: '' }) }];
export const MATH4_METHODS = {
  nnum: NUM.number, ncmp: NUM.compare, nmiss: NUM.missing, ncomp: NUM.compose, ndigits: NUM.digits,
  nord: NUM.order.map((m) => wrap(m, undefined, (s) => (s.desc ? DESC : ''))),
  ncol: colMethods, table4: tableMethods, tens4: tensMethods, round4: roundMethods, nline: lineMethods, ops4: opsMethods,
  story4: storyMethods, chart4: chartMethods, zero4: zeroMethods, poly4: polyMethods, sides4: sideMethods,
  // figures of questions
  ncolq: one((s) => board(s, plan(s), emptyState())), nlineq: one((s) => scaleLine(s, 'q')), chart4q: one((s) => theChart(s, false)),
  poly4q: one((s) => polyDraw(s, s.seg ? [s.seg] : [])), sides4q: one((s) => shapeDraw(s.shape, { col: s.hl ? hlCol(s) : {} })),
};
