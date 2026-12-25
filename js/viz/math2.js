// Visualizations for Itamar's second math unit (grade 8, test 29.12): congruent triangles, percent change, data and frequency.
// Same shape as viz/math.js: each method { id, name, icon, ok?(spec), render(spec) → { html, caption } }.
// The first method of each topic is also the figure shown inside a question (figure() in viz/math.js).
import { esc } from '../ui.js';

const fmt = (n) => (typeof n === 'number' ? Number(n.toFixed(4)).toLocaleString('en-US', { maximumFractionDigits: 3 }) : String(n));
const eq = (s) => `<span class="eq">${s}</span>`;
const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
const R2 = (n) => Math.round(n * 100) / 100;
const COL = { a: '#3b82f6', b: '#f97316', c: '#10b981', d: '#8b5cf6', hi: '#ef4444', soft: '#e4e0f7' };
const T = (x, y, s, o = '') => `<text x="${x}" y="${y}" text-anchor="middle" class="m8-t" ${o}>${s}</text>`;
const svg = (w, h, body, label = '') => `<svg class="viz-svg m8-svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}">${body}</svg>`;
const frac = (a, b) => { const g = gcd(a, b) || 1; return [a / g, b / g]; };

// ================= congruent triangles =================
// spec: { t:'cong', pts:{A:[x,y]}, tris:[[3 names],[3 names]] in corresponding order, given:[{k:'s'|'a', i, why?}],
//   vals?:[{t:0|1, k, i, txt}], shared?: side index both triangles share, three?: 3-letter angle names, thm:'SAS'|'ASA'|null,
//   lab?:{P:[dx,dy]}, W, H }. Side i = tri[i]–tri[i+1]; angle i at tri[i].
const TRI_COL = [COL.a, COL.b, COL.c];
export const sideName = (tri, i) => `${tri[i]}${tri[(i + 1) % 3]}`;
export const angName = (tri, i, three) => `∢${three ? `${tri[(i + 2) % 3]}${tri[i]}${tri[(i + 1) % 3]}` : tri[i]}`;
export const elName = (tri, e, three) => (e.k === 's' ? sideName(tri, e.i) : angName(tri, e.i, three));
export const elEq = (s, e) => `${elName(s.tris[0], e, s.three)} = ${elName(s.tris[1], e, s.three)}`;
const THM = { SAS: 'צ.ז.צ', ASA: 'ז.צ.ז' };
const sub = (p, q) => [p[0] - q[0], p[1] - q[1]];
const len = (v) => Math.hypot(v[0], v[1]) || 1;
function arcPath(V, P, Q, r) {
  const u = sub(P, V), w = sub(Q, V), lu = len(u), lw = len(w);
  const a = [V[0] + (u[0] / lu) * r, V[1] + (u[1] / lu) * r], b = [V[0] + (w[0] / lw) * r, V[1] + (w[1] / lw) * r];
  const sweep = u[0] * w[1] - u[1] * w[0] > 0 ? 1 : 0;
  return `M${a[0].toFixed(1)},${a[1].toFixed(1)} A${r},${r} 0 0 ${sweep} ${b[0].toFixed(1)},${b[1].toFixed(1)}`;
}
function ticks(P, Q, n, col) {
  const d = sub(Q, P), L = len(d), ux = d[0] / L, uy = d[1] / L, nx = -uy, ny = ux;
  const M = [(P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2];
  let s = '';
  for (let k = 0; k < n; k++) {
    const o = (k - (n - 1) / 2) * 6, c = [M[0] + ux * o, M[1] + uy * o];
    s += `<line x1="${(c[0] - nx * 8).toFixed(1)}" y1="${(c[1] - ny * 8).toFixed(1)}" x2="${(c[0] + nx * 8).toFixed(1)}" y2="${(c[1] + ny * 8).toFixed(1)}" stroke="${col}" stroke-width="2.5"/>`;
  }
  return s;
}
function drawCong(s, mode) {
  const P = s.pts, all = Object.values(P);
  const cx = all.reduce((a, p) => a + p[0], 0) / all.length, cy = all.reduce((a, p) => a + p[1], 0) / all.length;
  let body = '';
  // fills
  s.tris.forEach((tri, t) => {
    body += `<polygon points="${tri.map((n) => P[n]).join(' ')}" fill="${t ? COL.b : COL.a}" fill-opacity="${mode === 'color' ? 0.16 : 0.07}" stroke="none"/>`;
  });
  // edges (each segment once), coloured by correspondence in colour mode
  const seen = new Set();
  s.tris.forEach((tri) => tri.forEach((_, i) => {
    const a = tri[i], b = tri[(i + 1) % 3], key = [a, b].sort().join();
    if (seen.has(key)) return; seen.add(key);
    const col = mode === 'color' ? TRI_COL[i] : 'currentColor';
    const common = s.shared === i && mode === 'color';
    body += `<line x1="${P[a][0]}" y1="${P[a][1]}" x2="${P[b][0]}" y2="${P[b][1]}" stroke="${common ? COL.d : col}" stroke-width="${mode === 'color' ? 4 : 3}" stroke-linecap="round"/>`;
  }));
  // marks for the given elements
  let sc = 0, ac = 0;
  for (const e of s.given || []) {
    if (e.k === 's') {
      sc++;
      if (s.shared === e.i) continue;
      s.tris.forEach((tri) => { body += ticks(P[tri[e.i]], P[tri[(e.i + 1) % 3]], sc, mode === 'color' ? TRI_COL[e.i] : COL.hi); });
    } else {
      ac++;
      s.tris.forEach((tri) => {
        const V = P[tri[e.i]], A = P[tri[(e.i + 2) % 3]], B = P[tri[(e.i + 1) % 3]];
        for (let k = 0; k < ac; k++) body += `<path d="${arcPath(V, A, B, 20 + k * 6)}" fill="none" stroke="${mode === 'color' ? TRI_COL[e.i] : COL.d}" stroke-width="2.5"/>`;
      });
    }
  }
  // numeric labels
  for (const v of s.vals || []) {
    const tri = s.tris[v.t];
    const gx = tri.reduce((a, n) => a + P[n][0], 0) / 3, gy = tri.reduce((a, n) => a + P[n][1], 0) / 3;
    if (v.k === 's') {
      const A = P[tri[v.i]], B = P[tri[(v.i + 1) % 3]], M = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], d = sub(M, [gx, gy]), L = len(d);
      body += T(M[0] + (d[0] / L) * 20, M[1] + (d[1] / L) * 20 + 5, esc(v.txt), `font-weight="800" fill="${v.q ? COL.hi : COL.a}"`);
    } else {
      const V = P[tri[v.i]], d = sub([gx, gy], V), L = len(d);
      body += T(V[0] + (d[0] / L) * 40, V[1] + (d[1] / L) * 40 + 5, esc(v.txt), `font-weight="800" font-size="14" fill="${v.q ? COL.hi : COL.d}"`);
    }
  }
  // vertex labels
  const named = new Set();
  s.tris.forEach((tri, t) => tri.forEach((n, i) => {
    if (named.has(n)) return; named.add(n);
    const p = P[n];
    let off = s.lab?.[n];
    if (!off) {
      const gx = tri.reduce((a, m) => a + P[m][0], 0) / 3, gy = tri.reduce((a, m) => a + P[m][1], 0) / 3;
      const d = s.sep ? sub(p, [gx, gy]) : sub(p, [cx, cy]), L = len(d);
      off = [(d[0] / L) * 16, (d[1] / L) * 16];
    }
    const col = mode === 'color' && !s.tris.every((tr) => tr.includes(n)) ? TRI_COL[i] : 'currentColor';
    body += `<circle cx="${p[0]}" cy="${p[1]}" r="3" fill="currentColor"/>${T(p[0] + off[0], p[1] + off[1] + 6, esc(n), `font-weight="800" font-size="18" fill="${col}"`)}`;
  }));
  return svg(s.W || 520, s.H || 240, body, 'משולשים');
}
const congTable = (s) => {
  const rows = [];
  for (let i = 0; i < 3; i++) rows.push({ k: 's', i });
  for (let i = 0; i < 3; i++) rows.push({ k: 'a', i });
  const g = (e) => (s.given || []).find((x) => x.k === e.k && x.i === e.i);
  return `<table class="m8-table m8-ctab"><tr><th>${eq(`Δ${s.tris[0].join('')}`)}</th><th></th><th>${eq(`Δ${s.tris[1].join('')}`)}</th><th></th></tr>
    ${rows.map((e) => { const gv = g(e); return `<tr class="${gv ? 'm8-on' : ''}"><td style="color:${TRI_COL[e.i]}">${eq(elName(s.tris[0], e, s.three))}</td><td>=</td><td style="color:${TRI_COL[e.i]}">${eq(elName(s.tris[1], e, s.three))}</td><td class="m8-why">${gv ? esc(gv.why || 'נתון') : 'נובע מהחפיפה'}</td></tr>`; }).join('')}</table>`;
};
function seqText(s) {
  const g = s.given || [];
  return g.map((e) => (e.k === 's' ? `צלע ${eq(sideName(s.tris[0], e.i))}` : `זווית ${eq(angName(s.tris[0], e.i, s.three))}`)).join(' · ');
}
export const CONG_METHODS = [
  { id: 'fig', name: 'הסרטוט', icon: '🔺',
    render: (s) => ({ html: drawCong(s, 'plain'),
      caption: 'סימונים זהים פירושם שוויון: אותו מספר קווים על צלעות = צלעות שוות, אותו מספר קשתות = זוויות שוות.' }) },
  { id: 'color', name: 'צבעים מתאימים', icon: '🎨',
    render: (s) => ({ html: drawCong(s, 'color'),
      caption: `כל צבע הוא זוג מתאים: הקודקוד ה-1 עם ה-1, ה-2 עם ה-2, ה-3 עם ה-3 בסדר הכתיבה ${eq(`Δ${s.tris[0].join('')} ≅ Δ${s.tris[1].join('')}`)}. צלע באותו צבע שווה לצלע באותו צבע.${s.shared != null ? ' הצלע הסגולה שייכת לשני המשולשים: צלע משותפת.' : ''}` }) },
  { id: 'table', name: 'טבלת ההתאמה', icon: '📋',
    render: (s) => ({ html: congTable(s),
      caption: `במשולשים חופפים יש 6 שוויונות: 3 צלעות ו-3 זוויות. ${s.thm ? `מספיקים 3 נתונים מתאימים (המסומנים), ומשפט ${THM[s.thm] || 'החפיפה'} נותן את 3 האחרים.` : 'הסדר באותיות קובע מי מתאים למי.'}` }) },
  { id: 'thm', name: 'איזה משפט?', icon: '🧩',
    render: (s) => {
      const g = s.given || [];
      const card = (id, name, txt, pic) => `<div class="m8-thm ${s.thm === id ? 'm8-on' : ''}"><b>${name}</b><span>${txt}</span>${pic}</div>`;
      const mini = (kind) => {
        const A = [20, 90], B = [150, 90], C = [60, 20];
        let m = `<polygon points="${A} ${B} ${C}" fill="none" stroke="currentColor" stroke-width="2.5"/>`;
        if (kind === 'SAS') m += `<line x1="${A[0]}" y1="${A[1]}" x2="${B[0]}" y2="${B[1]}" stroke="${COL.hi}" stroke-width="5"/><line x1="${A[0]}" y1="${A[1]}" x2="${C[0]}" y2="${C[1]}" stroke="${COL.hi}" stroke-width="5"/><path d="${arcPath(A, B, C, 22)}" fill="none" stroke="${COL.d}" stroke-width="4"/>`;
        else m += `<line x1="${A[0]}" y1="${A[1]}" x2="${B[0]}" y2="${B[1]}" stroke="${COL.hi}" stroke-width="5"/><path d="${arcPath(A, B, C, 22)}" fill="none" stroke="${COL.d}" stroke-width="4"/><path d="${arcPath(B, C, A, 22)}" fill="none" stroke="${COL.d}" stroke-width="4"/>`;
        return `<svg class="m8-mini" viewBox="0 0 170 110">${m}</svg>`;
      };
      const why = !s.thm && g.length ? (g.filter((e) => e.k === 'a').length === 3 ? 'שלוש זוויות שוות לא מספיקות: אפשר לצייר משולש קטן ומשולש גדול עם אותן זוויות.'
        : g.length < 3 ? 'יש רק שני נתונים. צריך שלושה.' : 'הזווית הנתונה לא נמצאת בין שתי הצלעות הנתונות, ואין משפט כזה.') : '';
      return { html: `<div class="m8-thms">${card('SAS', 'צ.ז.צ', 'שתי צלעות והזווית <b>שביניהן</b>', mini('SAS'))}${card('ASA', 'ז.צ.ז', 'שתי זוויות והצלע <b>שביניהן</b>', mini('ASA'))}</div>
        ${g.length ? `<p class="m8-note">הנתונים כאן: ${seqText(s)}</p>` : ''}`,
        caption: s.thm ? `הולכים מסביב למשולש: ${s.thm === 'SAS' ? 'צלע, ואז הזווית שבקודקוד המשותף, ואז הצלע השנייה' : 'זווית, ואז הצלע שמחברת את שני הקודקודים, ואז הזווית השנייה'}. זה משפט ${THM[s.thm] || ''}.` : why || 'משפטי החפיפה שלמדנו.' };
    } },
  { id: 'overlay', name: 'מניחים אחד על השני', icon: '🫴', ok: (s) => !!s.thm,
    render: (s) => {
      const t1 = s.tris[0], P = s.pts;
      const gx = t1.reduce((a, n) => a + P[n][0], 0) / 3, gy = t1.reduce((a, n) => a + P[n][1], 0) / 3;
      const xs = t1.map((n) => P[n][0]), ys = t1.map((n) => P[n][1]);
      const x0 = Math.min(...xs) - 40, y0 = Math.min(...ys) - 34, w = Math.max(...xs) - x0 + 40, h = Math.max(...ys) - y0 + 34;
      let body = `<polygon points="${t1.map((n) => P[n]).join(' ')}" fill="${COL.a}" fill-opacity=".15" stroke="${COL.a}" stroke-width="4"/>
        <polygon points="${t1.map((n) => P[n]).join(' ')}" fill="none" stroke="${COL.b}" stroke-width="3" stroke-dasharray="8 6"/>`;
      t1.forEach((n, i) => {
        const p = P[n], d = sub(p, [gx, gy]), L = len(d);
        body += T(p[0] + (d[0] / L) * 22, p[1] + (d[1] / L) * 22 + 6, `${esc(n)} ← ${esc(s.tris[1][i])}`, `font-weight="800" font-size="16" fill="${TRI_COL[i]}"`);
      });
      return { html: `<svg class="viz-svg m8-svg" viewBox="${x0} ${y0} ${w} ${h}" role="img" aria-label="משולש מונח על משולש">${body}</svg>`,
        caption: `חפיפה פירושה שאפשר להזיז (ולהפוך) משולש אחד ולהניח אותו בדיוק על השני: ${s.tris[1].map((n, i) => `${eq(n)} על ${eq(s.tris[0][i])}`).join(', ')}. לכן כל הצלעות וכל הזוויות המתאימות שוות.` };
    } },
];

// ================= percent change =================
// spec: { t:'pchange', N (start value), steps:[signed percents], unit? (ש"ח, ספרים…), icon? (emoji of the quantity), find?: 'new'|'orig'|'pct' }
const vals = (s) => s.steps.reduce((a, p) => [...a, R2(a.at(-1) * (1 + p / 100))], [s.N]);
const mul = (p) => fmt(1 + p / 100);
const withU = (s, x) => `${fmt(x)}${s.unit ? ` ${s.unit}` : ''}`;
// A bar model ("tape"): rows of segments measured in percent of the starting value, with brackets above and marks below.
// row: { segs:[{ a, b, fill, text?, ghost?, cross? }], above:[{ a, b, text, col? }], tens?: draw 10% lines up to this percent, marks:[{ p, text }] }
function tape(rows, maxP = 100) {
  const k = 480 / Math.max(100, maxP), x0 = 50, H = 40;
  let y = 0, g = '';
  rows.forEach((r) => {
    y += r.above?.length ? 34 : 6;
    (r.above || []).forEach((b) => {
      const xa = x0 + b.a * k, xb = x0 + b.b * k, c = b.col || COL.d;
      g += `<path d="M${xa + 2},${y - 2} L${xa + 2},${y - 10} L${xb - 2},${y - 10} L${xb - 2},${y - 2}" fill="none" stroke="${c}" stroke-width="2"/>${T((xa + xb) / 2, y - 15, b.text, `font-weight="800" font-size="14" fill="${c}"`)}`;
    });
    let txt = '';
    r.segs.forEach((sg) => {
      const xa = x0 + sg.a * k, w = (sg.b - sg.a) * k;
      g += `<rect x="${xa}" y="${y}" width="${w}" height="${H}" rx="4" fill="${sg.ghost ? 'none' : sg.fill}" fill-opacity="${sg.ghost ? 0 : sg.light ? 0.3 : 0.85}" stroke="${sg.fill}" stroke-width="2" ${sg.ghost ? 'stroke-dasharray="6 4"' : ''}/>`;
      if (sg.cross) g += `<path d="M${xa},${y} L${xa + w},${y + H} M${xa + w},${y} L${xa},${y + H}" stroke="${COL.hi}" stroke-width="2" opacity=".7"/>`;
      if (sg.text) txt += T(xa + w / 2, y + 26, sg.text, `font-weight="800" font-size="15" ${sg.ghost || sg.light ? `fill="${sg.fill}"` : 'fill="#fff"'}`);
    });
    if (r.tens) for (let t = 10; t < r.tens; t += 10) g += `<line x1="${x0 + t * k}" y1="${y}" x2="${x0 + t * k}" y2="${y + H}" stroke="#fff" stroke-width="2" opacity=".9"/>`;
    g += txt.replace(/<text /g, '<text paint-order="stroke" ');
    (r.marks || []).forEach((m) => { g += `<line x1="${x0 + m.p * k}" y1="${y + H}" x2="${x0 + m.p * k}" y2="${y + H + 6}" stroke="currentColor"/>${T(x0 + m.p * k, y + H + 21, m.text, 'font-size="13"')}`; });
    y += H + (r.marks?.length ? 30 : 10);
  });
  return svg(600, y, g, 'מודל פסים');
}
const pc = (p) => `${fmt(p)}%`;
const stepBox = (list) => `<div class="m8-solve">${list.map(([t, pic], i) => `<div class="m8-sstep"><div class="m8-snum">${i + 1}</div><div class="m8-sbody"><p>${t}</p>${pic || ''}</div></div>`).join('')}</div>`;

// how to solve each kind of percent-change exercise, step by step on a bar model
function solveNew(s) {
  const p = s.steps[0], N = s.N, V = R2(N * (1 + p / 100)), d = R2((N * Math.abs(p)) / 100), ten = R2(N / 10), up = p > 0, top = Math.max(100, 100 + p);
  const base = { a: 0, b: 100, fill: COL.a, text: withU(s, N) };
  return stepBox([
    [`הערך שלפני השינוי הוא השלם: ${eq('100%')} = ${eq(withU(s, N))}.`, tape([{ segs: [base], marks: [{ p: 0, text: '0%' }, { p: 100, text: '100%' }] }], top)],
    [`מחלקים אותו לעשרה חלקים: כל חלק ${eq('10%')} = ${eq(`${fmt(N)} ÷ 10 = ${fmt(ten)}`)} (ו-${eq('1%')} = ${eq(fmt(N / 100))}).`,
      tape([{ segs: [{ ...base, text: '' }], tens: 100, above: [{ a: 0, b: 10, text: fmt(ten) }], marks: [{ p: 10, text: '10%' }, { p: 100, text: '100%' }] }], top)],
    [up ? `${s.verbUp || 'עלייה'} של ${eq(pc(p))}: מוסיפים עוד ${eq(pc(p))}, כלומר ${eq(`${fmt(p / 10)} × ${fmt(ten)} = ${fmt(d)}`)}.` : `ירידה של ${eq(pc(-p))}: מורידים ${eq(pc(-p))}, כלומר ${eq(`${fmt(-p / 10)} × ${fmt(ten)} = ${fmt(d)}`)}.`,
      tape([{ segs: up ? [{ ...base, text: '' }, { a: 100, b: 100 + p, fill: COL.c, text: `+${fmt(d)}` }] : [{ a: 0, b: 100 + p, fill: COL.a }, { a: 100 + p, b: 100, fill: COL.b, light: true, cross: true, text: `−${fmt(d)}` }], tens: 100,
        marks: [{ p: 100, text: '100%' }, { p: 100 + p, text: pc(100 + p) }] }], top)],
    [`הערך החדש הוא ${eq(pc(100 + p))} מהערך הקודם: ${eq(`${fmt(N)} ${up ? '+' : '−'} ${fmt(d)} = ${fmt(V)}`)}. בקיצור: ${eq(`${fmt(N)} × ${mul(p)} = ${fmt(V)}`)}.`,
      tape([{ segs: [{ a: 0, b: 100 + p, fill: up ? COL.c : COL.b, text: withU(s, V) }], above: [{ a: 0, b: 100 + p, text: pc(100 + p), col: up ? COL.c : COL.b }], marks: [{ p: 0, text: '0%' }, { p: 100, text: '100%' }] }], top)],
  ]);
}
function solveOrig(s) {
  const p = s.steps[0], N = s.N, V = R2(N * (1 + p / 100)), now = 100 + p, top = Math.max(100, now), useTen = p % 10 === 0;
  const part = useTen ? now / 10 : now, unitP = useTen ? 10 : 1, one = R2(V / part);
  return stepBox([
    [`מה שידוע הוא הערך <u>אחרי</u> השינוי. הוא לא ${eq('100%')}! אחרי ${p > 0 ? 'עלייה' : 'ירידה'} של ${eq(pc(Math.abs(p)))} הוא ${eq(pc(now))} מהערך המקורי.`,
      tape([{ segs: [{ a: 0, b: 100, fill: COL.a, ghost: true, text: '?' }], marks: [{ p: 100, text: '100%' }] },
        { segs: [{ a: 0, b: now, fill: p > 0 ? COL.c : COL.b, text: withU(s, V) }], marks: [{ p: now, text: pc(now) }] }], top)],
    [`${eq(`${pc(now)} = ${fmt(V)}`)}. מחלקים כדי למצוא ${eq(pc(unitP))}: ${eq(`${fmt(V)} ÷ ${fmt(part)} = ${fmt(one)}`)}.`,
      tape([{ segs: [{ a: 0, b: now, fill: p > 0 ? COL.c : COL.b }], tens: now, above: [{ a: 0, b: unitP, text: fmt(one) }], marks: [{ p: unitP, text: pc(unitP) }, { p: now, text: pc(now) }] }], top)],
    [`השלם הוא ${eq('100%')}: ${eq(`${fmt(100 / unitP)} × ${fmt(one)} = ${fmt(N)}`)}. בקיצור: ${eq(`${fmt(V)} ÷ ${mul(p)} = ${fmt(N)}`)} (מחלקים בגורם, לא כופלים).`,
      tape([{ segs: [{ a: 0, b: 100, fill: COL.a, text: withU(s, N) }], tens: 100, above: [{ a: 0, b: 100, text: '100%', col: COL.a }], marks: [{ p: now, text: `${pc(now)} = ${fmt(V)}` }] }], top)],
    [`בודקים: ${eq(`${fmt(N)} × ${mul(p)} = ${fmt(V)}`)} ✓`, ''],
  ]);
}
function solvePct(s) {
  const p = s.steps[0], A = s.N, B = R2(A * (1 + p / 100)), d = R2(Math.abs(B - A)), top = Math.max(100, 100 + p), up = p > 0;
  return stepBox([
    [`מציירים את שני הערכים זה מתחת לזה. הערך <u>המקורי</u> (לפני) הוא ${eq('100%')}.`,
      tape([{ segs: [{ a: 0, b: 100, fill: COL.a, text: withU(s, A) }], marks: [{ p: 100, text: '100%' }] }, { segs: [{ a: 0, b: 100 + p, fill: up ? COL.c : COL.b, text: withU(s, B) }], marks: [{ p: 100 + p, text: '?%' }] }], top)],
    [`מוצאים את ההפרש: ${eq(`${fmt(Math.max(A, B))} − ${fmt(Math.min(A, B))} = ${fmt(d)}`)}.`,
      tape([{ segs: up ? [{ a: 0, b: 100, fill: COL.a }, { a: 100, b: 100 + p, fill: COL.c, text: fmt(d) }] : [{ a: 0, b: 100 + p, fill: COL.a }, { a: 100 + p, b: 100, fill: COL.b, light: true, cross: true, text: fmt(d) }], marks: [{ p: 100, text: '100%' }] }], top)],
    [`איזה חלק ההפרש מהערך <u>המקורי</u>? ${eq(`${fmt(d)} ÷ ${fmt(A)} = ${fmt(R2(d / A))}`)}, כלומר ${eq(pc(Math.abs(p)))}. (${eq(`${fmt(d)}/${fmt(A)} = ${fmt(Math.abs(p))}/100`)})`,
      tape([{ segs: [{ a: 0, b: 100, fill: COL.a, light: true, text: fmt(A) }], tens: 100, above: [{ a: up ? 100 : 100 + p, b: up ? 100 + p : 100, text: `${fmt(d)} = ${pc(Math.abs(p))}`, col: up ? COL.c : COL.b }], marks: [{ p: 100, text: '100%' }] }], top)],
    [`${up ? 'עלייה' : 'ירידה'} של ${eq(pc(Math.abs(p)))}. בדיקה: ${eq(`${fmt(A)} × ${mul(p)} = ${fmt(B)}`)} ✓ (מחלקים תמיד בערך שלפני השינוי, לא בערך החדש.)`, ''],
  ]);
}
function solveTwo(s) {
  const v = vals(s), [p1, p2] = s.steps, top = Math.max(100, ...v.map((x) => (100 * x) / v[0])), tot = R2(((v[2] - v[0]) / v[0]) * 100);
  const back = s.find === 'back';
  const rel = (x) => (100 * x) / v[0];
  const row = (i, txt, above) => ({ segs: [{ a: 0, b: rel(v[i]), fill: i === 0 ? COL.a : s.steps[i - 1] > 0 ? COL.c : COL.b, text: txt ?? withU(s, v[i]) }], above, marks: [{ p: 100, text: i === 0 ? '100%' : '' }].filter((m) => m.text) });
  return stepBox([
    [`השינוי הראשון: ${p1 > 0 ? 'עלייה' : 'ירידה'} של ${eq(pc(Math.abs(p1)))} מ-${eq(fmt(v[0]))}: ${eq(`${fmt(v[0])} × ${mul(p1)} = ${fmt(v[1])}`)}.`,
      tape([row(0), row(1, undefined, [{ a: 0, b: rel(v[1]), text: pc(100 + p1) }])], top)],
    [`עכשיו ${eq(fmt(v[1]))} הוא השלם החדש (${eq('100%')} חדש)! השינוי השני מחושב ממנו, לא מ-${eq(fmt(v[0]))}.`,
      tape([row(1, `${fmt(v[1])} = 100%`)], top)],
    [back ? `כדי לחזור ל-${eq(fmt(v[2]))} מורידים ${eq(fmt(R2(v[1] - v[2])))}, ומחשבים מתוך ${eq(fmt(v[1]))}: ${eq(`${fmt(R2(v[1] - v[2]))} ÷ ${fmt(v[1])} = ${pc(Math.abs(p2))}`)}.`
      : `השינוי השני: ${p2 > 0 ? 'עלייה' : 'ירידה'} של ${eq(pc(Math.abs(p2)))} מ-${eq(fmt(v[1]))}: ${eq(`${fmt(v[1])} × ${mul(p2)} = ${fmt(v[2])}`)}.`,
      tape([row(1), row(2, undefined, [{ a: 0, b: rel(v[2]), text: pc(100 + p2) }])], top)],
    [back ? `לכן ${eq(`+${pc(p1)}`)} ואז ${eq(`−${pc(Math.abs(p2))}`)} מחזירים לאותו ערך: האחוז של החזרה קטן יותר, כי השלם שלו גדול יותר.`
      : `משווים להתחלה: ${eq(`${mul(p1)} × ${mul(p2)} = ${fmt(R2(v[2] / v[0]))}`)}, כלומר ${tot === 0 ? 'אותו ערך' : `${tot > 0 ? 'עלייה' : 'ירידה'} של ${eq(pc(Math.abs(tot)))}`} לעומת ההתחלה.`,
      tape([row(0), row(2, undefined, [{ a: 0, b: rel(v[2]), text: pc(rel(v[2])) }])], top)],
  ]);
}
export const PCHANGE_METHODS = [
  { id: 'solve', name: 'איך פותרים', icon: '🪜', first: true,
    render: (s) => {
      const html = s.steps.length > 1 ? solveTwo(s) : s.find === 'orig' ? solveOrig(s) : s.find === 'pct' ? solvePct(s) : solveNew(s);
      const kind = s.steps.length > 1 ? (s.find === 'back' ? 'חזרה לערך המקורי' : 'שני שינויים ברצף') : s.find === 'orig' ? 'מוצאים את הערך שלפני השינוי' : s.find === 'pct' ? 'מוצאים בכמה אחוזים השתנה' : 'מוצאים את הערך אחרי השינוי';
      return { html, caption: `סוג התרגיל: <b>${kind}</b>. כל פס הוא כמות: ${eq('100%')} הוא תמיד הערך שלפני השינוי.` };
    } },
  { id: 'bars', name: 'פסים לפני ואחרי', icon: '📊',
    render: (s) => {
      const v = vals(s), max = Math.max(...v), W = 380, x0 = 140;
      const rows = v.map((x, i) => {
        const w = (x / max) * W, y = 20 + i * 54, pc = R2((x / s.N) * 100);
        const lab = i === 0 ? 'בהתחלה' : `${s.steps[i - 1] > 0 ? '+' : '−'}${Math.abs(s.steps[i - 1])}%`;
        return `<rect x="${x0}" y="${y}" width="${w}" height="34" rx="6" fill="${i === 0 ? COL.a : s.steps[i - 1] > 0 ? COL.c : COL.b}" opacity=".85"/>
          ${T(x0 + w / 2, y + 23, `${fmt(x)}`, 'fill="#fff" font-weight="800"')}
          ${T(70, y + 23, lab, 'font-weight="700"')}${i ? T(x0 + w + 34, y + 23, `${fmt(pc)}%`, `font-size="13" fill="${COL.d}"`) : ''}`;
      }).join('');
      const one = (s.N / max) * W;
      return { html: svg(600, 30 + v.length * 54, `${rows}<line x1="${x0 + one}" y1="10" x2="${x0 + one}" y2="${20 + v.length * 54}" stroke="${COL.a}" stroke-dasharray="5 4"/>`, 'פסים'),
        caption: `${s.unit ? `הערכים ב${s.unit}. ` : ''}הקו המקווקו הוא הערך ההתחלתי (${eq('100%')}). עלייה מאריכה את הפס, ירידה מקצרת. האחוז הסגול: כמה זה מתוך הערך ההתחלתי.${s.steps.length > 1 ? ' שימו לב: כל שינוי מחושב מהערך שלפניו, לא מההתחלה.' : ''}` };
    } },
  { id: 'mult', name: 'כופלים בגורם', icon: '✖️',
    render: (s) => {
      const v = vals(s), tot = R2(v.at(-1) / s.N);
      const lines = s.steps.map((p, i) => `${p > 0 ? 'עלייה' : 'ירידה'} של ${eq(`${Math.abs(p)}%`)}: ${eq(`${fmt(v[i])} × ${mul(p)} = ${fmt(v[i + 1])}`)}`);
      if (s.steps.length > 1) lines.push(`בבת אחת: ${eq(`${s.steps.map(mul).join(' × ')} = ${fmt(tot)}`)}, כלומר ${tot >= 1 ? 'עלייה' : 'ירידה'} של ${eq(`${fmt(Math.abs(R2((tot - 1) * 100)))}%`)}`);
      if (s.find === 'orig') lines.push(`אחורה: ${eq(`${fmt(v.at(-1))} ÷ ${mul(s.steps[0])} = ${fmt(s.N)}`)}`);
      return { html: `<div class="m8-lines">${lines.map((l) => `<div>${l}</div>`).join('')}</div>`,
        caption: `עלייה של ${eq('p%')} = כפל ב-${eq('(100 + p)/100')}, למשל ${eq('+20% → ×1.2')}. ירידה של ${eq('p%')} = כפל ב-${eq('(100 − p)/100')}, למשל ${eq('−20% → ×0.8')}. כדי לחזור אחורה מחלקים בגורם.` };
    } },
  { id: 'table', name: 'טבלת אחוזים', icon: '📋',
    render: (s) => {
      const p = s.steps[0], after = R2(s.N * (1 + p / 100));
      const rows = s.find === 'orig'
        ? [[`${100 + p}%`, fmt(after)], ['1%', `${fmt(after)} ÷ ${100 + p} = ${fmt(R2(after / (100 + p)))}`], ['100%', fmt(s.N)]]
        : [['100%', fmt(s.N)], ['1%', `${fmt(s.N)} ÷ 100 = ${fmt(s.N / 100)}`], [`${100 + p}%`, `${100 + p} × ${fmt(s.N / 100)} = ${fmt(after)}`]];
      return { html: `<table class="m8-table"><tr><th>אחוז</th><th>ערך</th></tr>${rows.map((r, i) => `<tr><td class="${i === 2 ? 'm8-on' : ''}">${eq(r[0])}</td><td class="${i === 2 ? 'm8-on' : ''}">${eq(r[1])}</td></tr>`).join('')}</table>`,
        caption: s.find === 'orig' ? `המחיר החדש הוא ${eq(`${100 + p}%`)} מהמחיר המקורי (לא ${eq('100%')}!). מוצאים 1% ואז 100%.` : `אחרי ${p > 0 ? 'עלייה' : 'ירידה'} של ${eq(`${Math.abs(p)}%`)} הערך החדש הוא ${eq(`${100 + p}%`)} מהמקורי.` };
    } },
  { id: 'grid', name: 'לוח מאה', icon: '💯', ok: (s) => s.steps.length === 1 && Math.abs(s.steps[0]) <= 100 && Number.isInteger(s.steps[0]),
    render: (s) => {
      const p = s.steps[0];
      const cells = Array.from({ length: 100 }, (_, i) => `<i class="${p < 0 && i >= 100 + p ? 'off' : 'on'}"></i>`).join('');
      const extra = p > 0 ? `<div class="m8-grid m8-extra">${Array.from({ length: p }, () => '<i class="on2"></i>').join('')}</div>` : '';
      return { html: `<div class="m8-grid">${cells}</div>${extra}`,
        caption: p > 0 ? `100 משבצות כחולות הן הערך המקורי. מוסיפים עוד ${eq(p)} משבצות ירוקות: ביחד ${eq(`${100 + p}%`)}. כל משבצת שווה ${eq(fmt(s.N / 100))}.`
          : `100 משבצות הן הערך המקורי. מוחקים ${eq(-p)} משבצות ונשארות ${eq(100 + p)}, כלומר ${eq(`${100 + p}%`)}. כל משבצת שווה ${eq(fmt(s.N / 100))}.` };
    } },
  { id: 'icons', name: 'עשר חבילות', icon: '📦', ok: (s) => s.steps.length === 1 && s.steps[0] % 5 === 0 && s.steps[0] >= -100 && s.steps[0] <= 150,
    render: (s) => {
      const p = s.steps[0], ic = s.icon || '📦', one = R2(s.N / 10), after = R2(s.N * (1 + p / 100));
      const cell = (cls, half) => `<span class="m8-ic ${cls}">${half ? `<span class="m8-half">${ic}</span>` : ic}</span>`;
      const keep = (100 + p) / 10; // packs left when going down (may end in .5)
      const base = Array.from({ length: 10 }, (_, i) => (p < 0 && i >= keep ? cell('off') : p < 0 && i + 1 > keep ? cell('', true) + '' : cell(''))).join('');
      const add = p / 10, extra = p > 0 ? Array.from({ length: Math.ceil(add) }, (_, i) => cell('new', i + 1 > add)).join('') : '';
      const orig = s.find === 'orig';
      return { html: `<div class="m8-icrow">${base}${extra ? `<span class="m8-icplus">+</span>${extra}` : ''}</div>
        <p class="m8-note">${orig ? `${eq(`${100 + p}%`)} = ${eq(withU(s, after))}, כלומר ${eq(fmt(keep))} חבילות` : `כל ${ic} = ${eq('10%')} = ${eq(withU(s, one))}`}</p>`,
        caption: orig
          ? `הערך המקורי מחולק לעשר חבילות שוות (כל אחת ${eq('10%')}). אחרי השינוי יש ${eq(fmt(keep))} חבילות, והן ${eq(withU(s, after))}. לכן חבילה אחת = ${eq(`${fmt(after)} ÷ ${fmt(keep)} = ${fmt(one)}`)}, ועשר חבילות = ${eq(withU(s, s.N))}.`
          : `מחלקים את ${eq(withU(s, s.N))} לעשר חבילות שוות: כל אחת ${eq('10%')} = ${eq(withU(s, one))}. ${p > 0 ? `עלייה של ${eq(`${p}%`)} מוסיפה ${eq(fmt(add))} חבילות ירוקות` : `ירידה של ${eq(`${-p}%`)} מורידה ${eq(fmt(-p / 10))} חבילות`}: ${eq(`${fmt(keep)} × ${fmt(one)} = ${fmt(after)}`)}.` };
    } },
];

// ================= the figure drawn with a percent-change question (never shows the answer) =================
// spec: { t:'pq', N, steps, unit?, icon?, hide:[value indices shown as ?], hideP:[step indices shown as ?%], names?:[row labels] }
export const PQ_METHODS = [
  { id: 'fig', name: 'לפני ואחרי', icon: '📊',
    render: (s) => {
      const v = vals(s), max = Math.max(...v), W = 330, x0 = 210, gap = 74, ic = s.icon || '';
      const name = (i) => s.names?.[i] || (i === 0 ? 'לפני' : v.length > 2 ? `אחרי שינוי ${i}` : 'אחרי');
      let g = '';
      v.forEach((x, i) => {
        const y = 14 + i * gap, w = Math.max(56, (x / max) * W), hid = s.hide?.includes(i);
        const col = i === 0 ? COL.a : s.steps[i - 1] > 0 ? COL.c : COL.b;
        g += `<rect x="${x0}" y="${y}" width="${w}" height="38" rx="8" fill="${col}" opacity="${hid ? 0.2 : 0.85}" ${hid ? `stroke="${col}" stroke-width="2" stroke-dasharray="6 4"` : ''}/>
          ${T(x0 + w / 2, y + 26, hid ? '?' : esc(withU(s, x)), `font-weight="800" ${hid ? `fill="${col}" font-size="22"` : 'fill="#fff"'}`)}
          ${T(x0 - 80, y + 25, `${ic ? `${ic} ` : ''}${esc(name(i))}`, 'font-weight="700" font-size="14"')}`;
        if (i < v.length - 1) {
          const p = s.steps[i], hp = s.hideP?.includes(i), yy = y + 38 + (gap - 38) / 2;
          g += `<path d="M${x0 + 18},${y + 42} L${x0 + 18},${y + gap - 6}" stroke="currentColor" stroke-width="2" marker-end="url(#pqa)"/>
            ${T(x0 + 64, yy + 5, hp ? '?%' : `${p > 0 ? '+' : '−'}${fmt(Math.abs(p))}%`, `font-weight="800" fill="${hp ? COL.d : p > 0 ? COL.c : COL.b}"`)}`;
        }
      });
      const defs = '<defs><marker id="pqa" viewBox="0 0 10 10" refX="5" refY="9" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 Z" fill="currentColor"/></marker></defs>';
      return { html: svg(560, 14 + (v.length - 1) * gap + 50, defs + g, 'לפני ואחרי השינוי'), caption: '' };
    } },
];

// ================= data: pictograms, bar and pie charts, frequency tables =================
// spec: { t:'data', kind:'picto'|'bar'|'pie'|'table', cats:[{ n, v }] (full data, v = frequency), name (the column's header),
//   unit ('תלמידים'), per + sym (picto), grid?:{ head:[], rows:[[...]] } (the table as shown in the question), lab?: [label per cat], pct?: show the pie in percent, hi?:[indices] }
const PIE_COL = ['#3b82f6', '#f97316', '#10b981', '#8b5cf6', '#ef4444', '#eab308', '#06b6d4', '#ec4899'];
const totalOf = (s) => s.cats.reduce((a, c) => a + c.v, 0);
const pctOf = (s, v) => R2((100 * v) / totalOf(s));
function picto(s) {
  const per = s.per;
  return `<table class="m8-picto"><tr><th>${esc(s.name)}</th><th>${esc(s.unit ? `מספר ה${s.unit}` : 'כמות')}</th></tr>
    ${s.cats.map((c, i) => {
      const full = Math.floor(c.v / per), half = c.v % per ? 1 : 0;
      return `<tr class="${s.hi?.includes(i) ? 'm8-on' : ''}"><th>${esc(c.n)}</th><td>${`<span>${s.sym}</span>`.repeat(full)}${half ? `<span class="m8-half">${s.sym}</span>` : ''}</td></tr>`;
    }).join('')}</table><p class="m8-note">כל ${s.sym} מייצג ${eq(fmt(per))} ${esc(s.unit || '')}</p>`;
}
function bars(s, showVals) {
  const n = s.cats.length, W = 520, H = 230, x0 = 46, y0 = 196, top = 20, bw = Math.min(46, (W - x0 - 20) / n - 12);
  const max = Math.max(...s.cats.map((c) => c.v)), stepY = max <= 10 ? 1 : max <= 20 ? 2 : max <= 50 ? 5 : max <= 100 ? 10 : max <= 200 ? 20 : 10 ** Math.floor(Math.log10(max));
  const top2 = Math.ceil(max / stepY) * stepY, k = (y0 - top) / top2;
  let g = '';
  for (let y = 0; y <= top2; y += stepY) g += `<line x1="${x0}" y1="${y0 - y * k}" x2="${W - 10}" y2="${y0 - y * k}" stroke="currentColor" opacity=".15"/>${T(x0 - 16, y0 - y * k + 5, fmt(y), 'font-size="12"')}`;
  const gap = (W - x0 - 20) / n;
  s.cats.forEach((c, i) => {
    const x = x0 + 10 + i * gap + (gap - bw) / 2, h = c.v * k;
    g += `<rect x="${x}" y="${y0 - h}" width="${bw}" height="${h}" rx="3" fill="${s.hi?.includes(i) ? COL.b : COL.a}"/>${T(x + bw / 2, y0 + 18, esc(c.n), 'font-size="13"')}`;
    if (showVals) g += T(x + bw / 2, y0 - h - 6, fmt(c.v), 'font-size="13" font-weight="800"');
  });
  g += `<line x1="${x0}" y1="${y0}" x2="${W - 10}" y2="${y0}" stroke="currentColor" stroke-width="2"/><line x1="${x0}" y1="${top - 6}" x2="${x0}" y2="${y0}" stroke="currentColor" stroke-width="2"/>`;
  return svg(W, H + 6, g, 'דיאגרמת עמודות') + `<p class="m8-note">ציר אופקי: ${esc(s.name)} · ציר אנכי: מספר ה${esc(s.unit || 'פריטים')}</p>`;
}
function pie(s, labels) {
  const tot = totalOf(s), cx = 150, cy = 130, R = 105;
  let a = -Math.PI / 2, g = '';
  s.cats.forEach((c, i) => {
    const f = c.v / tot, b = a + f * 2 * Math.PI, big = f > 0.5 ? 1 : 0;
    const p1 = [cx + R * Math.cos(a), cy + R * Math.sin(a)], p2 = [cx + R * Math.cos(b), cy + R * Math.sin(b)];
    g += f >= 0.999 ? `<circle cx="${cx}" cy="${cy}" r="${R}" fill="${PIE_COL[i % 8]}" opacity=".8"/>` : `<path d="M${cx},${cy} L${p1[0].toFixed(1)},${p1[1].toFixed(1)} A${R},${R} 0 ${big} 1 ${p2[0].toFixed(1)},${p2[1].toFixed(1)} Z" fill="${PIE_COL[i % 8]}" opacity="${s.hi?.includes(i) ? 1 : 0.75}" stroke="#fff" stroke-width="2"/>`;
    const m = (a + b) / 2, r2 = f < 0.08 ? R + 22 : R * 0.62;
    g += T(cx + r2 * Math.cos(m), cy + r2 * Math.sin(m) + 5, esc(labels[i]), `font-weight="800" font-size="13" ${f < 0.08 ? '' : 'fill="#fff"'}`);
    a = b;
  });
  const legend = s.cats.map((c, i) => `<span><i style="background:${PIE_COL[i % 8]}"></i>${esc(c.n)}</span>`).join('');
  return `<div class="m8-piewrap">${svg(300, 262, g, 'דיאגרמת עוגה')}<div class="m8-legend">${legend}</div></div>`;
}
function rawGrid(g) {
  return `<table class="m8-table m8-ftab"><tr>${g.head.map((h) => `<th>${esc(h)}</th>`).join('')}</tr>${g.rows.map((r) => `<tr>${r.map((c, i) => (i ? `<td>${c === '' ? '' : eq(esc(c))}</td>` : `<th>${esc(c)}</th>`)).join('')}</tr>`).join('')}</table>`;
}
function freqTable(s) {
  const tot = totalOf(s);
  return `<table class="m8-table m8-ftab"><tr><th>${esc(s.name)}</th>${s.cats.map((c, i) => `<th class="${s.hi?.includes(i) ? 'm8-hi' : ''}">${esc(c.n)}</th>`).join('')}<th>סך הכול</th></tr>
    <tr><th>שכיחות</th>${s.cats.map((c) => `<td>${fmt(c.v)}</td>`).join('')}<td>${fmt(tot)}</td></tr>
    <tr><th>שכיחות יחסית</th>${s.cats.map((c) => { const [a, b] = frac(c.v, tot); return `<td>${eq(b === 1 ? a : `${a}/${b}`)}</td>`; }).join('')}<td>${eq(1)}</td></tr>
    <tr><th>באחוזים</th>${s.cats.map((c) => `<td>${eq(`${fmt(pctOf(s, c.v))}%`)}</td>`).join('')}<td>${eq('100%')}</td></tr></table>`;
}
export const DATA_METHODS = [
  { id: 'given', name: 'התרשים', icon: '🖼️',
    render: (s) => {
      if (s.kind === 'picto') return { html: picto(s), caption: `סופרים סמלים וכופלים ב-${eq(fmt(s.per))}. חצי סמל = ${eq(fmt(s.per / 2))}.` };
      if (s.kind === 'bar') return { html: bars(s, false), caption: 'גובה כל עמודה הוא השכיחות: כמה פעמים הופיע הערך. קוראים אותו על הציר האנכי.' };
      if (s.kind === 'pie') return { html: pie(s, s.lab || s.cats.map((c) => `${fmt(pctOf(s, c.v))}%`)), caption: `כל העוגה היא ${eq('100%')} (כל ה${esc(s.unit || 'פריטים')}). כל פרוסה היא החלק של קבוצה אחת.` };
      return { html: s.grid ? rawGrid(s.grid) : freqTable(s), caption: 'טבלת שכיחויות: לכל ערך כמה פעמים הוא הופיע.' };
    } },
  { id: 'table', name: 'טבלת שכיחויות', icon: '📋', ok: (s) => s.kind !== 'table' || !!s.grid,
    render: (s) => ({ html: freqTable(s),
      caption: `שכיחות = כמה (מספר הפעמים). שכיחות יחסית = איזה חלק: השכיחות חלקי הסך הכול (${eq(fmt(totalOf(s)))}). סכום כל השכיחויות היחסיות הוא ${eq(1)}, כלומר ${eq('100%')}.` }) },
  { id: 'bar', name: 'דיאגרמת עמודות', icon: '📶', ok: (s) => s.kind !== 'bar' && s.cats.length <= 10,
    render: (s) => ({ html: bars(s, true), caption: 'אותם נתונים בעמודות: גובה העמודה הוא השכיחות. קל לראות מה הכי שכיח.' }) },
  { id: 'pie', name: 'דיאגרמת עוגה', icon: '🥧', ok: (s) => s.kind !== 'pie',
    render: (s) => ({ html: pie(s, s.cats.map((c) => `${fmt(pctOf(s, c.v))}%`)), caption: 'אותם נתונים בעוגה: גודל הפרוסה הוא השכיחות היחסית. העוגה טובה כדי לראות איזה חלק מהשלם כל קבוצה.' }) },
  { id: 'strip', name: 'פס של 100%', icon: '🟰',
    render: (s) => {
      const tot = totalOf(s);
      return { html: `<div class="m8-strip">${s.cats.map((c, i) => `<span style="flex:${c.v};background:${PIE_COL[i % 8]}" title="${esc(c.n)}">${c.v / tot >= 0.07 ? `${fmt(pctOf(s, c.v))}%` : ''}</span>`).join('')}</div>
        <div class="m8-legend">${s.cats.map((c, i) => `<span><i style="background:${PIE_COL[i % 8]}"></i>${esc(c.n)}: ${eq(`${fmt(c.v)}/${fmt(tot)}`)}</span>`).join('')}</div>`,
        caption: `כל הפס הוא הסך הכול (${eq(fmt(tot))} = ${eq('100%')}). אחוז של קבוצה = ${eq(`שכיחות ÷ ${fmt(tot)} × 100`)}. ולהפך: שכיחות = ${eq(`אחוז × ${fmt(tot)} ÷ 100`)}.` };
    } },
];
