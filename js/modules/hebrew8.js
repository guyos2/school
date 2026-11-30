// עברית ח׳ (Itamar): reading comprehension and language for the test of 2.12.
// Material: a unit with "kind": "hebrew8" (content/units/itamar/2026-12-02-hebrew.json): question words and levels,
// connectives, referring words, parts of speech, noun phrases, and texts with comprehension, language and open questions.
// Item keys start with h8: (see itemsOf). Sessions log module 'hebrew8' with part = topic, mix, read, lang, open or mock.
import { esc, shuffle, pick, viewSignal } from '../ui.js';
import { runQuiz, finishScreen } from '../quiz.js';
import { getProgress, saveProgress, logSession } from '../store.js';
import { review, pickSession, MASTERED_BOX } from '../srs.js';
import {
  useUnit, TOPICS, POS_ORDER, relOf, levelOf, parseConn, withConn, connHtml, confusable, parseRef, refHtml,
  parsePos, posName, npKindName, qwordIn, vizPanel, vizStart,
} from '../viz/hebrew8.js';

const MOD = 'hebrew8';
const ORDER = ['q', 'conn', 'ref', 'pos', 'np'];
const box = (items, k) => items[k]?.box || 0;
const masteredOf = (items, keys) => keys.filter((k) => box(items, k) >= MASTERED_BOX).length;

const RULES = {
  q: [
    'לפני הקריאה: קוראים את <b>הכותרת ואת השאלות</b>, כדי לדעת מה מחפשים',
    'קוראים פסקה אחרי פסקה, ושואלים: <b>על מה הפסקה?</b> מסתכלים גם בטבלה, בגרף ובתמונה',
    'בכל שאלה מסמנים את <b>מילת השאלה</b> (ציינו, הסבירו, נמקו, השוו…) ומפענחים מה היא מבקשת',
    'מזהים את <b>רמת השאלה</b>: איתור מידע (על השורות), פרשנות (בין השורות), הערכה וביקורת (מעבר לשורות)',
    'עונים <b>במשפט שלם</b> ובמילים שלכם, ובודקים שעניתם על כל מה ששאלו. לפני ההגשה עוברים על כל המבחן',
  ],
  conn: [
    'מילת קישור מחברת בין חלקי משפט או בין משפטים, ומראה את <b>הקשר הלוגי</b> ביניהם',
    'כדי לזהות את הקשר שואלים <b>איזו שאלה</b> החלק עונה עליה: למה? (סיבה) · מה קרה בעקבות? (תוצאה) · לשם מה? (תכלית)',
    '<b>סיבה או תוצאה?</b> ״כי, מפני ש, בגלל״ באות לפני הסיבה. ״לכן, לפיכך, על כן, משום כך״ באות לפני התוצאה',
    '<b>ניגוד או ויתור?</b> ניגוד: שני דברים שונים (אבל, ואילו). ויתור: קרה משהו למרות מה שהיה אמור למנוע (למרות, אף על פי ש)',
    'כדי לבדוק <b>מחליפים</b> במילה אחרת מאותה קבוצה. אם המשמעות לא השתנתה, זה אותו קשר',
  ],
  ref: [
    'מאזכר הוא מילה ש<b>מחליפה משהו שכבר נאמר</b> בטקסט, כדי לא לחזור עליו',
    'ארבעה סוגים: <b>כינוי גוף</b> (הוא, אותם, לו) · <b>כינוי חבור</b> (גופה, מסקנותיהם) · <b>כינוי רמז</b> (זה, אלה, כך, שם, אז) · <b>מאזכר שמני</b> (התופעה, ההצעה)',
    'כדי למצוא למה הוא מתייחס <b>חוזרים אחורה</b>, לרוב למשפט הקודם',
    'בודקים <b>התאמה</b>: זכר או נקבה, יחיד או רבים',
    'בודקים <b>החלפה</b>: שמים את התשובה במקום המאזכר. אם המשפט הגיוני, מצאנו. מאזכר יכול להתייחס גם לרעיון שלם',
  ],
  pos: [
    '<b>פועל</b>: מה עושים או מה קורה, ויש לו זמן וגוף: כתבתי, כותבת, יכתבו',
    '<b>שם פועל</b>: ל + פועל, בלי זמן ובלי גוף: לכתוב, להחליט, להתקדם',
    '<b>שם פעולה</b>: שם עצם שקורא בשם לפעולה: כתיבה, שיפור, החלטה, התקדמות. אפשר לומר ״ה___ של…״',
    '<b>שם תואר</b>: מתאר שם עצם ועונה על ״איזה?״: ספר חדש, תשובה מוחלטת',
    '<b>שם עצם</b>: אדם, חפץ, מקום, רעיון: תלמיד, מכתב, מחשבה. מלכודת: צורת הווה יכולה להיות פועל (״הילד שומר״) או שם עצם (״השומר״)',
  ],
  np: [
    'צירוף שמני הוא שם עצם עם מילה שצמודה לו. יש שני סוגים',
    '<b>סמיכות</b>: שני שמות עצם, השני מפרט את הראשון: בית ספר (בית של ספר), שמלת כלה',
    '<b>שם ותואר</b>: שם עצם ושם תואר שמתאר אותו: ילד חכם (איזה ילד?), שאלה קשה',
    '<b>יידוע</b>: בסמיכות ה׳ רק בשם השני (בית הספר). בשם ותואר ה׳ בשני החלקים (הילד החכם)',
    '<b>ריבוי</b>: בסמיכות רק הראשון משתנה (בתי ספר). בשם ותואר שניהם (ילדים חכמים), והתואר לפי המין: רעיונות מעניינים',
  ],
};

// ---------- loading ----------
const cache = {};
async function loadUnit(kidId) {
  cache[kidId] ??= fetch(`content/units/${kidId}/index.json`).then((r) => r.json())
    .then(({ units }) => Promise.all(units.map((f) => fetch(`content/units/${kidId}/${f}`).then((r) => r.json()))))
    .then((all) => all.find((u) => u.kind === 'hebrew8') || null)
    .catch(() => { cache[kidId] = undefined; return null; });
  const U = await cache[kidId];
  if (U) useUnit(U);
  return U;
}

// ---------- text helpers ----------
const paraOf = (T, quote) => Math.max(0, T.paragraphs.findIndex((p) => p.includes(quote)));
function markPara(p, quote) {
  const k = quote ? p.indexOf(quote) : -1;
  return k < 0 ? esc(p) : `${esc(p.slice(0, k))}<mark class="rd-mark">${esc(quote)}</mark>${esc(p.slice(k + quote.length))}`;
}
function extraHtml(X) {
  if (!X) return '';
  if (X.kind === 'bars') {
    const max = Math.max(...X.rows.map(([, v]) => v), 1);
    return `<figure class="h8-extra"><figcaption>${esc(X.title)}</figcaption><div class="h8-bars">${X.rows.map(([l, v]) => `
      <div class="h8-bar"><span class="h8-bar-v">${v}%</span><span class="h8-bar-f" style="height:${Math.round((v / max) * 120)}px"></span><span class="h8-bar-l">${esc(l)}</span></div>`).join('')}</div></figure>`;
  }
  return `<figure class="h8-extra"><figcaption>${esc(X.title)}</figcaption><table class="hb-table"><thead><tr>${X.head.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead>
    <tbody>${X.rows.map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></figure>`;
}
function textHtml(T, { mark = '', paras } = {}) {
  const list = paras || T.paragraphs.map((_, i) => i);
  return `${list.map((i) => `<p class="rd-p"><span class="rd-n">${i + 1}</span>${markPara(T.paragraphs[i], mark)}</p>`).join('')}
    ${paras ? '' : extraHtml(T.extra)}${!paras && T.byline ? `<p class="muted h8-byline">${esc(T.byline)}</p>` : ''}`;
}
const evidenceHtml = (T, quote) => {
  if (!quote) return '';
  const p = paraOf(T, quote);
  return `<p class="muted">איפה זה כתוב (פסקה ${p + 1}):</p><div class="hb-text h8-ev">${textHtml(T, { mark: quote, paras: [p] })}</div>`;
};
// The sentence of a paragraph that holds `quote`, and the one before it.
function sentenceWith(T, quote) {
  const p = T.paragraphs[paraOf(T, quote)];
  const sents = p.match(/[^.!?]+[.!?]+[״"]?\s*|[^.!?]+$/g) || [p];
  const k = Math.max(0, sents.findIndex((s) => s.includes(quote)));
  return { s: sents[k].trim(), prev: k ? sents[k - 1].trim() : '' };
}
// Put open/close marks around `w` where it stands inside `quote` in sentence s (a ו glued before it goes inside too).
function bracketAt(s, quote, w, open, close) {
  const at = s.indexOf(quote), off = quote.indexOf(w);
  if (at < 0 || off < 0) return null;
  let i = at + off, word = w;
  if (i > 0 && s[i - 1] === 'ו' && (i === 1 || s[i - 2] === ' ')) { i--; word = `ו${w}`; }
  return `${s.slice(0, i)}${open}${word}${close}${s.slice(i + word.length)}`;
}

// ---------- questions (for runQuiz) ----------
function helpBox(topic, spec, text, start = 0) {
  return {
    help: () => `<p class="hb-right">${text}</p><div class="h8-help-viz"></div>`,
    afterHelp: (el) => vizPanel(el.querySelector('.h8-help-viz'), topic, spec, start),
    viz: { topic, spec, start },
  };
}
const opts = (list) => list.map((o) => ({ html: esc(o), value: o }));
const levelChip = (id) => { const L = levelOf(id); return `<span class="h8-lv h8-lv-${id}">${L.icon} ${esc(L.name)}</span>`; };

// Question words and levels.
function levelQ(it, i) {
  const L = levelOf(it.level);
  return {
    key: `h8:ql:${i}`, answer: it.level,
    prompt: `<p class="q-ask">באיזו רמת הבנה השאלה?</p><div class="h8-qcard">${esc(it.q)}</div>`,
    options: ['find', 'interpret', 'evaluate'].map((id) => ({ html: `${levelOf(id).icon} ${esc(levelOf(id).name)}`, value: id })),
    ...helpBox('q', { q: it.q, level: it.level }, `✓ <b>${esc(L.name)}</b> (${esc(L.where)}): ${esc(L.desc)}`, vizStart('q', 'decode')),
  };
}
function qwordQ(U, W) {
  const others = shuffle(U.qwords.filter((x) => x.w !== W.w)).slice(0, 3).map((x) => x.means);
  return {
    key: `h8:qw:${W.w}`, answer: W.means,
    prompt: `<p class="q-ask">מה מבקשת מכם ההוראה <span class="h8-qw">${esc(W.w)}</span>?</p>`,
    options: opts(shuffle([W.means, ...others])),
    ...helpBox('q', { q: W.w, level: W.level, qw: W }, `✓ <b>${esc(W.w)}</b> = ${esc(W.means)}`, vizStart('q', 'decode')),
  };
}
function qwordRevQ(U, W) {
  const others = shuffle(U.qwords.filter((x) => x.w !== W.w && x.level !== W.level)).slice(0, 3).map((x) => x.w);
  return {
    key: `h8:qwr:${W.w}`, answer: W.w,
    prompt: `<p class="q-ask">איזו מילת הוראה מבקשת מכם:</p><div class="h8-qcard">${esc(W.means)}</div>`,
    options: opts(shuffle([W.w, ...others])),
    ...helpBox('q', { q: W.w, level: W.level, qw: W }, `✓ <b>${esc(W.w)}</b>. תבנית לתשובה: ${esc(W.tpl)}`, vizStart('q', 'decode')),
  };
}

// Connectives.
const connSpec = (c) => ({ ...c, ...parseConn(c.s) });
function relChoices(rel) {
  const pool = [rel, ...confusable(rel)];
  const rest = shuffle(['add', 'contrast', 'concede', 'cause', 'result', 'purpose', 'cond', 'time', 'example'].filter((r) => !pool.includes(r)));
  return shuffle([...pool, ...rest].slice(0, 4));
}
function relQ(c, i) {
  const C = connSpec(c), R = relOf(c.rel);
  return {
    key: `h8:c:${i}:rel`, answer: c.rel,
    prompt: `<p class="q-ask">איזה קשר לוגי מביעה המילה ״${esc(C.w)}״?</p><p class="h8-line">${connHtml(C)}</p>`,
    options: relChoices(c.rel).map((r) => ({ html: `${relOf(r).icon} ${esc(relOf(r).name)}`, value: r })),
    ...helpBox('conn', C, `✓ ״${esc(C.w)}״: קשר של <b>${esc(R.name)}</b>. היא עונה על השאלה ״${esc(R.ask)}״`, vizStart('conn', 'ask')),
  };
}
function gapQ(c, i) {
  const C = connSpec(c);
  return {
    key: `h8:c:${i}:gap`, answer: C.w,
    prompt: `<p class="q-ask">איזו מילת קישור מתאימה במקום הקו?</p><p class="h8-line">${withConn(C, '', () => '<span class="hb-blank">___</span>')}</p>`,
    options: opts(shuffle([C.w, ...c.bad])),
    ...helpBox('conn', C, `✓ ${connHtml(C)}<br>צריך כאן קשר של <b>${esc(relOf(c.rel).name)}</b>.`, vizStart('conn', 'arrow')),
  };
}
function altQ(c, i) {
  const C = connSpec(c);
  return {
    key: `h8:c:${i}:alt`, answer: c.alt,
    prompt: `<p class="q-ask">באיזו מילה אפשר להחליף את ״${esc(C.w)}״, בלי לשנות את המשמעות?</p><p class="h8-line">${connHtml(C)}</p>`,
    options: opts(shuffle([c.alt, ...c.bad])),
    ...helpBox('conn', C, `✓ <b>${esc(c.alt)}</b>: גם היא מבטאת ${esc(relOf(c.rel).name)}.`, vizStart('conn', 'swap')),
  };
}

// Referring words.
function refQ(r, i) {
  const expr = parseRef(r.t).expr;
  return {
    key: `h8:r:${i}`, answer: r.ans,
    prompt: `<p class="q-ask">למה מתייחס המאזכר ״${esc(expr)}״?</p><p class="h8-line">${refHtml(r)}</p>`,
    options: opts(shuffle([r.ans, ...r.opts])),
    ...helpBox('ref', r, `✓ <b>${esc(r.ans)}</b>. ${esc(r.why || '')}`, vizStart('ref', 'swap')),
  };
}
function refKindQ(U, r, i) {
  const K = U.refkinds.find((k) => k.id === r.kind);
  return {
    key: `h8:rk:${i}`, answer: r.kind,
    prompt: `<p class="q-ask">איזה סוג מאזכר הוא ״${esc(parseRef(r.t).expr)}״?</p><p class="h8-line">${refHtml(r)}</p>`,
    options: U.refkinds.map((k) => ({ html: esc(k.name), value: k.id })),
    ...helpBox('ref', r, `✓ <b>${esc(K.name)}</b>: ${esc(K.ex)}.`, vizStart('ref', 'kinds')),
  };
}

// Parts of speech.
function posQ(p, i) {
  const { before, w, after } = parsePos(p.s);
  return {
    key: `h8:p:${i}`, answer: p.pos,
    prompt: `<p class="q-ask">מהו חלק הדיבר של המילה ״${esc(w)}״?</p><p class="h8-line">${esc(before)}<span class="h8-cw">${esc(w)}</span>${esc(after)}</p>`,
    options: POS_ORDER.map((k) => ({ html: esc(posName(k)), value: k })),
    ...helpBox('pos', p, `✓ ״${esc(w)}״ הוא <b>${esc(posName(p.pos))}</b>.${p.note ? ` ${esc(p.note)}.` : ''}`, vizStart('pos', 'tree')),
  };
}
function famQ(f, k) {
  const forms = POS_ORDER.filter((x) => f[x]).map((x) => f[x]);
  return {
    key: `h8:pf:${f.root}:${k}`, answer: f[k],
    prompt: `<p class="q-ask">מהו <b>${esc(posName(k))}</b> מהשורש ${esc(f.root)}?</p>`,
    options: opts(shuffle(forms)),
    ...helpBox('pos', { s: `[${f[k]}]`, pos: k }, `✓ <b>${esc(f[k])}</b> הוא ${esc(posName(k))}.`, vizStart('pos', 'family')),
  };
}
function groupQ(U, k) {
  const fams = shuffle(U.families.filter((f) => f[k]));
  const right = fams[0][k];
  const others = shuffle(POS_ORDER.filter((x) => x !== k)).slice(0, 3).map((x) => pick(fams.slice(1).filter((f) => f[x]))[x]);
  return {
    key: `h8:pg:${k}`, answer: right,
    prompt: `<p class="q-ask">איזו מילה היא <b>${esc(posName(k))}</b>?</p>`,
    options: opts(shuffle([right, ...others])),
    ...helpBox('pos', { s: `[${right}]`, pos: k }, `✓ <b>${esc(right)}</b> הוא ${esc(posName(k))}.`, vizStart('pos', 'tree')),
  };
}

// Noun phrases.
const two = (s) => { const k = s.indexOf(' '); return [s.slice(0, k), s.slice(k + 1)]; };
function npKindQ(x, i) {
  return {
    key: `h8:n:${i}:k`, answer: x.k,
    prompt: `<p class="q-ask">איזה צירוף הוא ״${esc(x.p)}״?</p>`,
    options: [{ html: '🔗 צירוף סמיכות', value: 's' }, { html: '🎨 צירוף שם ותואר', value: 'a' }],
    ...helpBox('np', x, `✓ ״${esc(x.p)}״ הוא <b>${npKindName(x.k)}</b>.`, vizStart('np', 'test')),
  };
}
function npDefQ(x, i) {
  const [h, t] = two(x.p), [dh, dt] = two(x.def);
  const wrong = x.k === 's' ? [`ה${h} ${t}`, `ה${dh} ${dt}`] : [`ה${h} ${t}`, `${h} ה${t}`];
  return {
    key: `h8:n:${i}:d`, answer: x.def,
    prompt: `<p class="q-ask">איך מיידעים (מוסיפים ה׳ הידיעה) את ״${esc(x.p)}״?</p>`,
    options: opts(shuffle([x.def, ...wrong])),
    ...helpBox('np', x, `✓ <b>${esc(x.def)}</b>. ${x.k === 's' ? 'בסמיכות ה׳ רק בשם השני.' : 'בשם ותואר ה׳ בשני החלקים.'}`, vizStart('np', 'he')),
  };
}
function npPlQ(x, i) {
  return {
    key: `h8:n:${i}:p`, answer: x.pl,
    prompt: `<p class="q-ask">מהי צורת הרבים של ״${esc(x.p)}״?</p>`,
    options: opts(shuffle([x.pl, ...x.x.slice(0, 3)])),
    ...helpBox('np', x, `✓ <b>${esc(x.pl)}</b>. ${x.k === 's' ? 'בסמיכות רק השם הראשון עובר לרבים.' : 'בשם ותואר שני החלקים עוברים לרבים.'}${x.tip ? `<br>💡 ${esc(x.tip)}` : ''}`, vizStart('np', 'plural')),
  };
}
function npDplQ(x, i) {
  const [ph, pt] = two(x.pl);
  const wrong = x.k === 's' ? [`ה${x.pl}`, `ה${ph} ה${pt}`, x.pl] : [`ה${ph} ${pt}`, `${ph} ה${pt}`, x.pl];
  return {
    key: `h8:n:${i}:dp`, answer: x.dpl,
    prompt: `<p class="q-ask">מהי צורת הרבים <b>המיודעת</b> של ״${esc(x.def)}״?</p>`,
    options: opts(shuffle([x.dpl, ...wrong])),
    ...helpBox('np', x, `✓ <b>${esc(x.dpl)}</b>: ריבוי ויידוע יחד.`, vizStart('np', 'plural')),
  };
}

// Questions on a text.
function textQ(T, q, k, { chip = true } = {}) {
  const right = q.options[0];
  return {
    key: `h8:t:${T.id}:${k}`, answer: right, level: q.level,
    prompt: `<p class="q-ask">${esc(q.q)}</p>${chip ? `<p>${levelChip(q.level)}</p>` : ''}`,
    options: opts(shuffle(q.options)),
    help: () => `<p class="hb-right">✓ ${esc(right)}</p>${q.why ? `<p>${esc(q.why)}</p>` : ''}${evidenceHtml(T, q.evidence)}<div class="h8-help-viz"></div>`,
    afterHelp: (el) => vizPanel(el.querySelector('.h8-help-viz'), 'q', { q: q.q, level: q.level }, vizStart('q', 'where')),
    viz: { topic: 'q', spec: { q: q.q, level: q.level }, start: vizStart('q', 'where') },
  };
}
// The viz spec of a language question on a text, built from the sentence it quotes.
function langSpec(U, T, L) {
  const { s, prev } = sentenceWith(T, L.quote);
  if (L.topic === 'conn') {
    const b = bracketAt(s, L.quote, L.w, '[', ']');
    return b && { ...parseConn(b), s: b, rel: L.rel };
  }
  if (L.topic === 'ref') {
    const b = bracketAt(s, L.quote, L.expr.replace(/^ו(?=א)/, ''), '[[', ']]');
    return b && { t: `${prev} ${b}`.trim(), ans: L.options[0], kind: L.kind };
  }
  if (L.topic === 'pos') {
    const b = bracketAt(s, L.quote, L.w, '[', ']');
    return b && { s: b, pos: L.pos };
  }
  return U.np.find((x) => x.p === L.np) || null;
}
function langQ(U, T, L, k) {
  const right = L.options[0];
  const spec = langSpec(U, T, L);
  const p = paraOf(T, L.quote);
  const start = { conn: vizStart('conn', 'ask'), ref: vizStart('ref', 'arrow'), pos: vizStart('pos', 'tree'), np: vizStart('np', 'he') }[L.topic];
  return {
    key: `h8:tl:${T.id}:${k}`, answer: right, topic: L.topic,
    prompt: `<p class="q-ask">${esc(L.q)}</p><p class="h8-quote">״…${esc(L.quote)}…״ <small class="muted">(פסקה ${p + 1})</small></p>`,
    options: opts(shuffle(L.options)),
    help: () => `<p class="hb-right">✓ ${esc(right)}</p>${L.why ? `<p>${esc(L.why)}</p>` : ''}${evidenceHtml(T, L.quote)}<div class="h8-help-viz"></div>`,
    afterHelp: (el) => { if (spec) vizPanel(el.querySelector('.h8-help-viz'), L.topic, spec, start); },
    viz: spec ? { topic: L.topic, spec, start } : null,
  };
}

// All topic practice items: key → { topic, make }.
function itemsOf(U) {
  const out = new Map();
  const add = (key, topic, make) => out.set(key, { topic, make });
  U.qlevel.forEach((it, i) => add(`h8:ql:${i}`, 'q', () => levelQ(it, i)));
  U.qwords.forEach((W) => { add(`h8:qw:${W.w}`, 'q', () => qwordQ(U, W)); add(`h8:qwr:${W.w}`, 'q', () => qwordRevQ(U, W)); });
  U.conn.forEach((c, i) => {
    add(`h8:c:${i}:rel`, 'conn', () => relQ(c, i));
    add(`h8:c:${i}:gap`, 'conn', () => gapQ(c, i));
    add(`h8:c:${i}:alt`, 'conn', () => altQ(c, i));
  });
  U.refs.forEach((r, i) => { add(`h8:r:${i}`, 'ref', () => refQ(r, i)); add(`h8:rk:${i}`, 'ref', () => refKindQ(U, r, i)); });
  U.pos.forEach((p, i) => add(`h8:p:${i}`, 'pos', () => posQ(p, i)));
  U.families.forEach((f) => ['act', 'inf', 'a', 'n'].filter((k) => f[k]).forEach((k) => add(`h8:pf:${f.root}:${k}`, 'pos', () => famQ(f, k))));
  POS_ORDER.forEach((k) => add(`h8:pg:${k}`, 'pos', () => groupQ(U, k)));
  U.np.forEach((x, i) => {
    add(`h8:n:${i}:k`, 'np', () => npKindQ(x, i));
    add(`h8:n:${i}:d`, 'np', () => npDefQ(x, i));
    if (!x.noPl) { add(`h8:n:${i}:p`, 'np', () => npPlQ(x, i)); add(`h8:n:${i}:dp`, 'np', () => npDplQ(x, i)); }
  });
  return out;
}
const textKeys = (U) => U.texts.flatMap((T) => [...T.questions.map((_, k) => `h8:t:${T.id}:${k}`), ...T.lang.map((_, k) => `h8:tl:${T.id}:${k}`)]);

// ---------- routes ----------
export async function renderHebrew8(root, kid, [view = 'menu', ...args]) {
  const base = `#/kid/${kid.id}/hebrew8`;
  const U = await loadUnit(kid.id);
  if (!U) { root.innerHTML = '<p class="subtitle">עוד אין חומר לנושא הזה.</p>'; return; }
  const ctx = { root, kid, base, U };
  if (view === 'learn' && TOPICS[args[0]]) return learn(ctx, args[0]);
  if (view === 'practice' && (TOPICS[args[0]] || args[0] === 'mix')) return practice(ctx, args[0]);
  const T = U.texts.find((x) => x.id === args[0]);
  if (view === 'text') return T ? textPage(ctx, T) : textsMenu(ctx);
  if (view === 'read' && T) return readQuiz(ctx, T, 'read');
  if (view === 'lang' && T) return readQuiz(ctx, T, 'lang');
  if (view === 'open' && T) return openPage(ctx, T);
  if (view === 'mock') return testIntro(ctx);
  menu(ctx);
}

const card = (href, icon, title, sub) => `<a class="card" href="${href}"><span class="card-icon">${icon}</span><span class="card-title">${title}</span>${sub ? `<span class="card-sub">${sub}</span>` : ''}</a>`;

function countdown(date) {
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const d = Math.round((new Date(`${date}T00:00:00`) - today) / 864e5);
  return d > 1 ? `עוד ${d} ימים למבחן` : d === 1 ? 'המבחן מחר! 💪' : d === 0 ? 'המבחן היום. בהצלחה! 🍀' : '';
}

function menu({ root, kid, base, U }) {
  const p = getProgress(kid.id);
  const keys = [...itemsOf(U).keys(), ...textKeys(U)];
  const mine = p.sessions.filter((s) => s.module === MOD);
  const tests = mine.filter((s) => s.part === 'mock');
  const subs = { q: 'רמות ההבנה, ומה מבקשות ציינו / הסבירו / נמקו / השוו', conn: 'סיבה, תוצאה, תכלית, ניגוד, ויתור, תנאי…', ref: 'הוא, אותם, גופה, זאת, התופעה: למה הם מתייחסים?',
    pos: 'פועל, שם עצם, שם תואר, שם פועל, שם פעולה', np: 'סמיכות או שם ותואר, ריבוי ויידוע' };
  root.innerHTML = `
    <h1 class="page-title">📝 עברית: הבנת הנקרא ולשון</h1>
    <p class="subtitle">${esc(U.source)}<br>${countdown(U.date)}${countdown(U.date) ? ' · ' : ''}בשליטה: ${masteredOf(p.items, keys)} מתוך ${keys.length}</p>
    <h2 class="section">1. לומדים כל נושא</h2>
    <div class="cards">${ORDER.map((t) => card(`${base}/learn/${t}`, TOPICS[t].icon, TOPICS[t].name, subs[t])).join('')}</div>
    <h2 class="section">2. מתרגלים</h2>
    <div class="cards">
      ${ORDER.map((t) => card(`${base}/practice/${t}`, '✏️', `תרגול: ${TOPICS[t].short}`, '')).join('')}
      ${card(`${base}/practice/mix`, '🎯', 'תרגול מעורב', 'כל הנושאים, יותר ממה שעוד קשה')}
    </div>
    <h2 class="section">3. טקסטים כמו במבחן</h2>
    <div class="cards">${U.texts.map((T) => {
      const last = mine.filter((s) => s.text === T.id).at(-1);
      return card(`${base}/text/${T.id}`, T.emoji, esc(T.title), `${esc(T.genre)}<br><small>${T.questions.length + T.open.length} שאלות הבנה · ${T.lang.length} שאלות לשון${last ? ' · ✅' : ''}</small>`);
    }).join('')}</div>
    <h2 class="section">4. מבחן דמה</h2>
    <div class="cards">${card(`${base}/mock`, '🏁', 'מבחן דמה', `שני טקסטים, הבנה ולשון, ציון מתוך 100${tests.length ? `<br><small>אחרון: ${tests.at(-1).score}</small>` : ''}`)}</div>`;
}

// ---------- learn: rules + an example seen in 4 ways ----------
function examplesOf(U, topic) {
  if (topic === 'q') return shuffle(U.qlevel.map((it) => ({ q: it.q, level: it.level })));
  if (topic === 'conn') return shuffle(U.conn.map(connSpec));
  if (topic === 'ref') return shuffle([...U.refs]);
  if (topic === 'pos') return shuffle([...U.pos]);
  return shuffle([...U.np]);
}
function learn({ root, base, U }, topic) {
  const C = TOPICS[topic];
  const ex = examplesOf(U, topic);
  let k = 0;
  const extra = topic === 'q' ? `
    <h2 class="section">שלוש רמות הבנה</h2>
    <div class="h8-levels">${U.levels.map((L) => `<div class="panel h8-level h8-lv-${L.id}"><b>${L.icon} ${esc(L.name)}</b> <small class="muted">${esc(L.where)}</small>
      <p>${esc(L.desc)}</p><p class="muted">${esc(L.words)}</p></div>`).join('')}</div>
    <h2 class="section">מילון מילות השאלה וההוראה</h2>
    <table class="hb-table h8-qwords"><thead><tr><th>המילה</th><th>מה מבקשים</th><th>איך מתחילים</th></tr></thead><tbody>${U.qwords.map((W) => `
      <tr><td><b>${esc(W.w)}</b>${W.alt ? `<br><small>${esc(W.alt)}</small>` : ''}</td><td>${esc(W.means)}</td><td class="muted">${esc(W.tpl)}</td></tr>`).join('')}</tbody></table>` : '';
  root.innerHTML = `
    <a class="back" href="${base}">→ חזרה</a>
    <h1 class="page-title">${C.icon} ${C.name}</h1>
    <div class="panel hb-rules" style="--c:${C.color}"><ul>${RULES[topic].map((r) => `<li>${r}</li>`).join('')}</ul></div>
    ${extra}
    <h2 class="section">דוגמה, בכמה דרכים</h2>
    <div class="row-center"><button class="btn btn-soft" id="other">🔀 דוגמה אחרת</button></div>
    <div id="viz"></div>
    <div class="row-center"><a class="btn btn-big" href="${base}/practice/${topic}">✏️ לתרגול</a></div>`;
  const panel = vizPanel(root.querySelector('#viz'), topic, ex[0]);
  root.querySelector('#other').onclick = () => { k = (k + 1) % ex.length; panel.set(ex[k]); };
}

// ---------- practice ----------
function practice({ root, kid, base, U }, mode) {
  const all = itemsOf(U);
  const pool = [...all].filter(([, it]) => mode === 'mix' || it.topic === mode);
  const keys = shuffle(pool.map(([k]) => k));
  const progress = getProgress(kid.id);
  const size = mode === 'mix' ? 15 : 12;
  const chosen = shuffle(pickSession(progress.items, keys, size, { maxNew: mode === 'mix' ? 5 : 7 }));
  const before = masteredOf(progress.items, keys);
  runQuiz(root, {
    back: base, questions: chosen.map((k) => all.get(k).make()),
    onResult: (q, ok, ms) => { progress.items[q.key] = review(progress.items[q.key], ok, ms); },
    onDone: ({ right, total, ms }) => {
      saveProgress(progress);
      logSession(kid.id, { module: MOD, part: mode, unit: U.id, total, correct: right, ms });
      const gained = masteredOf(getProgress(kid.id).items, keys) - before;
      finishScreen(root, {
        right, total, again: () => practice({ root, kid, base, U }, mode),
        extra: gained > 0 ? `<p class="subtitle">🎉 ${gained} חדשים בשליטה!</p>` : '',
        links: `${TOPICS[mode] ? `<a class="btn btn-soft" href="${base}/learn/${mode}">${TOPICS[mode].icon} להסבר</a>` : ''}<a class="btn btn-soft" href="${base}">לתפריט 📝</a>`,
      });
    },
  });
}

// ---------- texts ----------
function textsMenu({ root, base, U }) {
  root.innerHTML = `<a class="back" href="${base}">→ חזרה</a><h1 class="page-title">📖 טקסטים</h1>
    <div class="cards">${U.texts.map((T) => card(`${base}/text/${T.id}`, T.emoji, esc(T.title), esc(T.genre))).join('')}</div>`;
}
function textPage({ root, kid, base }, T) {
  const done = getProgress(kid.id).sessions.filter((s) => s.module === MOD && s.text === T.id);
  const last = (part) => { const s = done.filter((x) => x.part === part).at(-1); return s ? `<br><small>✅ בפעם האחרונה: ${s.correct} מתוך ${s.total}</small>` : ''; };
  root.innerHTML = `
    <a class="back" href="${base}">→ חזרה</a>
    <h1 class="page-title">${T.emoji} ${esc(T.title)}</h1>
    <p class="subtitle">${esc(T.genre)}. קוראים את כל הטקסט, ואז בוחרים:</p>
    <div class="cards">
      ${card(`${base}/read/${T.id}`, '🔎', 'שאלות הבנה', `${T.questions.length} שאלות בשלוש הרמות${last('read')}`)}
      ${card(`${base}/open/${T.id}`, '✍️', 'שאלות פתוחות', `כותבים תשובה, ומשווים לתשובה לדוגמה${last('open')}`)}
      ${card(`${base}/lang/${T.id}`, '🔗', 'לשון בטקסט', `${T.lang.length} שאלות: מילות קישור, מאזכרים, חלקי דיבור, צירופים${last('lang')}`)}
    </div>
    <div class="panel wide hb-text h8-text">${textHtml(T)}</div>`;
}
function readQuiz(ctx, T, part) {
  const { root, kid, base, U } = ctx;
  root.innerHTML = `
    <a class="back" href="${base}/text/${T.id}">→ חזרה</a>
    <h1 class="page-title">${T.emoji} ${esc(T.title)}</h1>
    <details class="panel wide hb-text h8-text" open><summary>הטקסט</summary>${textHtml(T)}</details>
    <div id="quiz"></div>`;
  const progress = getProgress(kid.id);
  const questions = part === 'read' ? T.questions.map((q, k) => textQ(T, q, k)) : T.lang.map((L, k) => langQ(U, T, L, k));
  runQuiz(root.querySelector('#quiz'), {
    back: `${base}/text/${T.id}`, questions,
    onResult: (q, ok, ms) => { progress.items[q.key] = review(progress.items[q.key], ok, ms); },
    onDone: ({ right, total, ms }) => {
      saveProgress(progress);
      logSession(kid.id, { module: MOD, part, text: T.id, unit: U.id, total, correct: right, ms });
      finishScreen(root, {
        right, total, again: () => readQuiz(ctx, T, part),
        links: `<a class="btn btn-soft" href="${base}/${part === 'read' ? 'open' : 'read'}/${T.id}">${part === 'read' ? '✍️ לשאלות הפתוחות' : '🔎 לשאלות ההבנה'}</a><a class="btn btn-soft" href="${base}">לתפריט 📝</a>`,
      });
    },
  });
}

// Open questions: write, then compare with a model answer and tick what the answer has.
function openBlock(o, id, { answer = '', checked = false } = {}) {
  return `<div class="mt-q h8-open" data-o="${id}">
    <p class="mt-qtext hb-qt">${esc(o.q)} ${levelChip(o.level)}</p>
    <textarea class="h8-ta" rows="4" placeholder="כתבו כאן את התשובה, במשפטים שלמים" ${checked ? 'readonly' : ''}>${esc(answer)}</textarea>
    <div class="h8-check" ${checked ? '' : 'hidden'}>
      <p><b>תשובה לדוגמה:</b> ${esc(o.model)}</p>
      <p class="muted">סמנו מה יש בתשובה שלכם:</p>
      ${o.points.map((pt, k) => `<label class="h8-pt"><input type="checkbox" data-pt="${k}"> ${esc(pt)}</label>`).join('')}
    </div></div>`;
}
const ticked = (el) => el.querySelectorAll('input[data-pt]:checked').length;

function openPage(ctx, T) {
  const { root, kid, base, U } = ctx;
  const begin = Date.now();
  root.innerHTML = `
    <a class="back" href="${base}/text/${T.id}">→ חזרה</a>
    <h1 class="page-title">✍️ ${T.emoji} ${esc(T.title)}</h1>
    <details class="panel wide hb-text h8-text" open><summary>הטקסט</summary>${textHtml(T)}</details>
    <p class="subtitle">כותבים תשובה מלאה, ואז לוחצים ״השוו לתשובה לדוגמה״ ומסמנים מה יש אצלכם. ככה בודקים במבחן!</p>
    ${T.open.map((o, k) => openBlock(o, k)).join('')}
    <div class="row-center"><button class="btn btn-big" id="reveal">השוו לתשובה לדוגמה 👀</button></div>
    <div id="sum"></div>`;
  const $ = (s) => root.querySelector(s);
  let shown = false;
  $('#reveal').onclick = () => {
    if (!shown) {
      shown = true;
      root.querySelectorAll('.h8-open').forEach((el) => { el.querySelector('.h8-check').hidden = false; el.querySelector('textarea').readOnly = true; });
      $('#reveal').textContent = 'סיימתי לסמן ✅';
      return;
    }
    const progress = getProgress(kid.id);
    let got = 0, of = 0;
    const lines = T.open.map((o, k) => {
      const el = root.querySelector(`[data-o="${k}"]`), n = ticked(el);
      got += n; of += o.points.length;
      progress.items[`h8:to:${T.id}:${k}`] = review(progress.items[`h8:to:${T.id}:${k}`], n / o.points.length >= 0.67, 5000);
      return `<li>${esc(o.q)}: ${n} מתוך ${o.points.length}</li>`;
    });
    saveProgress(progress);
    logSession(kid.id, { module: MOD, part: 'open', text: T.id, unit: U.id, total: of, correct: got, ms: Date.now() - begin });
    $('#reveal').remove();
    $('#sum').innerHTML = `<div class="panel"><p><b>${got} מתוך ${of}</b> רכיבים בתשובות.</p><ul>${lines.join('')}</ul>
      <p class="muted">רכיב שחסר? כתבו את התשובה שוב, הפעם עם כל הרכיבים. זה מה שהבודקת מחפשת.</p>
      <div class="row-center"><a class="btn btn-soft" href="${base}/text/${T.id}">לטקסט</a><a class="btn btn-soft" href="${base}">לתפריט 📝</a></div></div>`;
  };
}

// ---------- mock test ----------
// Two texts. For each: 4 comprehension questions (one per level + one more), 1 open question, 3 language questions on
// the text (different topics). Then 4 language questions without a text. 20 items × 5 points; open answers are
// checked by the kid against the model answer.
function pickTexts(kid, U) {
  const used = getProgress(kid.id).sessions.filter((s) => s.module === MOD && s.part === 'mock').flatMap((s) => s.texts || []);
  return shuffle([...U.texts]).sort((x, y) => used.lastIndexOf(x.id) - used.lastIndexOf(y.id)).slice(0, 2);
}
function buildTest(kid, U) {
  const sections = pickTexts(kid, U).map((T) => {
    const byLevel = ['find', 'interpret', 'evaluate'].map((lv) => pick(T.questions.map((q, k) => [q, k]).filter(([q]) => q.level === lv)));
    const used = new Set(byLevel.map(([, k]) => k));
    const more = pick(T.questions.map((q, k) => [q, k]).filter(([, k]) => !used.has(k)));
    const comp = shuffle([...byLevel, more]).sort((a, b) => a[1] - b[1]).map(([q, k]) => textQ(T, q, k, { chip: false }));
    const ok = shuffle(T.open.map((o, k) => [o, k]))[0];
    const topics = new Set(), lang = [];
    for (const [L, k] of shuffle(T.lang.map((L, k) => [L, k]))) {
      if (lang.length < 3 && !topics.has(L.topic)) { topics.add(L.topic); lang.push([L, k]); }
    }
    lang.sort((a, b) => a[1] - b[1]);
    return { T, items: [...comp, { open: true, T, o: ok[0], k: ok[1], key: `h8:to:${T.id}:${ok[1]}` }, ...lang.map(([L, k]) => langQ(U, T, L, k))] };
  });
  const ci = Math.floor(Math.random() * U.conn.length), c = U.conn[ci];
  const ri = Math.floor(Math.random() * U.refs.length), pi = Math.floor(Math.random() * U.pos.length);
  const nps = U.np.map((x, i) => [x, i]).filter(([x]) => !x.noPl), [nx, ni] = pick(nps);
  const bank = [pick([gapQ, altQ])(c, ci), refQ(U.refs[ri], ri), posQ(U.pos[pi], pi), pick([npPlQ, npDefQ])(nx, ni)];
  bank.forEach((q, j) => { q.topic = ['conn', 'ref', 'pos', 'np'][j]; });
  return { sections, bank };
}

function testIntro(ctx) {
  const { root, kid, base } = ctx;
  const tests = getProgress(kid.id).sessions.filter((s) => s.module === MOD && s.part === 'mock');
  root.innerHTML = `
    <a class="back" href="${base}">→ חזרה</a>
    <h1 class="page-title">🏁 מבחן דמה</h1>
    <div class="panel">
      <p>כמו המבחן ב-2.12: <b>שני טקסטים</b> מסוגים שונים, שאלות בשלוש רמות ההבנה, ושאלות לשון. <b>20 שאלות, 100 נקודות</b>:</p>
      <ol class="mt-plan">
        <li>לכל טקסט: 4 שאלות הבנה, שאלה פתוחה אחת, ו-3 שאלות לשון על הטקסט</li>
        <li>חלק לשון בלי טקסט: מילת קישור, מאזכר, חלק דיבר וצירוף שמני</li>
      </ol>
      <p>אין משוב באמצע. בסוף משווים את השאלות הפתוחות לתשובה לדוגמה, מקבלים ציון, ורואים כל טעות עם הסבר והמחשה. כל מבחן נבנה מחדש.</p>
      <p class="muted">טיפ מהמורות: קוראים היטב את השאלות, ובודקים את כל המבחן לפני ההגשה. במבחן האמיתי יש 90 דקות.</p>
      ${tests.length ? `<p class="muted">מבחנים קודמים: ${tests.slice(-5).map((s) => s.score).join(' · ')}</p>` : ''}
      <div class="row-center"><button class="btn btn-big" id="start">מתחילים ✍️</button></div>
    </div>`;
  root.querySelector('#start').onclick = () => runTest(ctx);
}

function runTest(ctx) {
  const { root: outer, kid, base, U } = ctx;
  const { sections, bank } = buildTest(kid, U);
  const all = [...sections.flatMap((S) => S.items), ...bank];
  const ans = all.map(() => null);
  const begin = Date.now();
  outer.innerHTML = '<div class="mt hb-test h8-test"></div>';
  const root = outer.firstElementChild;
  let n = 0;
  const itemHtml = (q, i) => {
    n++;
    if (q.open) return openBlock(q.o, i).replace(`${esc(q.o.q)}`, `${n}. ${esc(q.o.q)}`);
    return `<div class="mt-q"><div class="hb-qt">${n}. ${q.prompt}</div><div class="mt-opts">${q.options.map((o, k) =>
      `<button class="mt-opt h8-opt" data-q="${i}" data-k="${k}">${o.html}</button>`).join('')}</div></div>`;
  };
  let idx = 0;
  root.innerHTML = `
    <a class="back" href="${base}">→ חזרה</a>
    <h1 class="page-title">🏁 מבחן דמה</h1>
    ${sections.map((S, s) => `
      <h2 class="be-part-h">טקסט ${s + 1}: ${S.T.emoji} ${esc(S.T.title)} <small class="muted">${esc(S.T.genre)}</small></h2>
      <div class="panel wide hb-text h8-text">${textHtml(S.T)}</div>
      ${S.items.map((q) => itemHtml(q, idx++)).join('')}`).join('')}
    <h2 class="be-part-h">חלק ג׳: לשון</h2>
    ${bank.map((q) => itemHtml(q, idx++)).join('')}
    <p class="subtitle" id="msg"></p>
    <div class="row-center"><button class="btn btn-big" id="submit">הגשה ✅</button></div>`;
  let confirm = false;
  root.addEventListener('click', (e) => {
    const opt = e.target.closest('.h8-opt');
    if (opt) {
      ans[+opt.dataset.q] = +opt.dataset.k;
      opt.parentElement.querySelectorAll('.h8-opt').forEach((b) => b.classList.toggle('on', b === opt));
      return;
    }
    if (!e.target.closest('#submit')) return;
    all.forEach((q, i) => { if (q.open) ans[i] = root.querySelector(`[data-o="${i}"] textarea`).value.trim() || null; });
    const empty = ans.filter((a) => a === null).length;
    if (empty && !confirm) {
      confirm = true;
      root.querySelector('#msg').textContent = `נשארו ${empty} שאלות בלי תשובה. בודקים, ולוחצים שוב על הגשה כדי להגיש בכל זאת.`;
      return;
    }
    checkOpen(ctx, { sections, bank, all, ans }, Date.now() - begin);
  }, { signal: viewSignal() });
}

// Step 2: the kid compares each open answer with the model and ticks the parts it has.
function checkOpen(ctx, test, ms) {
  const { root: outer } = ctx;
  const opens = test.all.map((q, i) => [q, i]).filter(([q]) => q.open);
  outer.innerHTML = '<div class="mt hb-test h8-test"></div>';
  const root = outer.firstElementChild;
  root.innerHTML = `
    <h1 class="page-title">✍️ בודקים את השאלות הפתוחות</h1>
    <p class="subtitle">קראו את התשובה לדוגמה, וסמנו בכנות מה יש בתשובה שלכם. כל רכיב שווה נקודות.</p>
    ${opens.map(([q, i]) => openBlock(q.o, i, { answer: test.ans[i] || '', checked: true })).join('')}
    <div class="row-center"><button class="btn btn-big" id="grade">לציון 🏁</button></div>`;
  window.scrollTo(0, 0);
  root.querySelector('#grade').onclick = () => {
    const parts = {};
    opens.forEach(([q, i]) => { parts[i] = test.ans[i] ? ticked(root.querySelector(`[data-o="${i}"]`)) / q.o.points.length : 0; });
    results(ctx, test, parts, ms);
  };
}

function results(ctx, { sections, bank, all, ans }, openParts, ms) {
  const { root: outer, kid, base, U } = ctx;
  const progress = getProgress(kid.id);
  const nComp = sections.reduce((s, S) => s + S.items.filter((q) => q.open || q.level).length, 0);
  let compPts = 0, langPts = 0, correct = 0;
  const byTopic = {};
  const tally = (t, ok) => { byTopic[t] ??= [0, 0]; byTopic[t][1]++; if (ok) byTopic[t][0]++; };
  const mistakes = [];
  all.forEach((q, i) => {
    let frac;
    if (q.open) frac = openParts[i] || 0;
    else {
      const v = ans[i] === null ? null : q.options[ans[i]].value;
      frac = v === q.answer ? 1 : 0;
      if (!frac) mistakes.push({ q, i, v });
    }
    progress.items[q.key] = review(progress.items[q.key], frac >= 0.67, 5000);
    if (frac >= 0.67) correct++;
    const comp = q.open || q.level;
    if (comp) compPts += 5 * frac; else langPts += 5 * frac;
    tally(q.open ? 'open' : comp ? q.level : q.topic, frac >= 0.67);
    if (q.open && frac < 1) mistakes.push({ q, i, frac });
  });
  const sComp = Math.round(compPts), sLang = Math.round(langPts), score = sComp + sLang;
  saveProgress(progress);
  logSession(kid.id, { module: MOD, part: 'mock', unit: U.id, texts: sections.map((S) => S.T.id), score, total: all.length, correct, ms });
  const verdict = score >= 90 ? 'מצוין! אתם מוכנים למבחן 🏆' : score >= 75 ? 'טוב מאוד! עוברים על הטעויות, והציון יעלה עוד 💪'
    : score >= 55 ? 'בדרך הנכונה. כדאי לחזור להסברים ולתרגל את מה שקשה' : 'כדאי לחזור להסברים ולתרגל, ואז לנסות שוב. כל ניסיון מקרב 🙂';
  const NAMES = { find: '🔎 איתור מידע', interpret: '🧩 פרשנות', evaluate: '⚖️ הערכה וביקורת', open: '✍️ שאלות פתוחות',
    conn: '🔗 מילות קישור', ref: '👉 מאזכרים', pos: '🧩 חלקי דיבור', np: '🧱 צירופים שמניים' };
  outer.innerHTML = '<div class="mt hb-test h8-test"></div>';
  const root = outer.firstElementChild;
  const kpi = (pts, of, label) => `<div class="kpi"><span class="kpi-num">${pts}<small>/${of}</small></span><span class="kpi-label">${label}</span></div>`;
  root.innerHTML = `
    <div class="finish">
      <p class="subtitle">הציון במבחן</p>
      <div class="sp-grade">${score}</div>
      <h1>${verdict}</h1>
      <p class="subtitle">${correct} תשובות נכונות מתוך ${all.length} · ${Math.max(1, Math.round(ms / 6e4))} דקות</p>
    </div>
    <div class="kpis">${kpi(sComp, nComp * 5, 'הבנת הנקרא')}${kpi(sLang, (all.length - nComp) * 5, 'לשון')}</div>
    <table class="hb-table h8-bytopic"><tbody>${Object.entries(NAMES).filter(([t]) => byTopic[t]).map(([t, name]) =>
      `<tr><td>${name}</td><td>${byTopic[t][0]} מתוך ${byTopic[t][1]}</td></tr>`).join('')}</tbody></table>
    ${mistakes.length ? `<h2 class="section">מה לחזק, עם התשובה הנכונה</h2><div class="mt-review">${mistakes.map((m, k) => mistakeHtml(m, k, ans)).join('')}</div>`
      : '<p class="subtitle">🎉 אין אף טעות!</p>'}
    <div class="row-center"><button class="btn btn-big" id="again">מבחן נוסף</button><a class="btn btn-soft" href="${base}">לתפריט 📝</a></div>`;
  window.scrollTo(0, 0);
  root.querySelectorAll('.h8-mviz').forEach((el) => {
    const { viz } = mistakes[+el.dataset.k].q;
    if (viz) vizPanel(el, viz.topic, viz.spec, viz.start);
  });
  root.querySelector('#again').onclick = () => testIntro(ctx);
}

function mistakeHtml(m, k, ans) {
  const { q } = m;
  if (q.open) {
    return `<div class="mt-mistake"><p><b>${esc(q.o.q)}</b> <small class="muted">(${Math.round(m.frac * 5 * 10) / 10} מתוך 5)</small></p>
      <p class="mt-ans">התשובה שלכם: ${ans[m.i] ? esc(ans[m.i]) : 'לא עניתם'}</p>
      <p class="mt-ans">✓ תשובה לדוגמה: ${esc(q.o.model)}</p>
      <p class="muted">מה צריך להיות בתשובה: ${q.o.points.map(esc).join(' · ')}</p>${evidenceHtml(q.T, q.o.evidence)}</div>`;
  }
  const yours = m.v === null ? 'לא עניתם' : q.options.find((o) => o.value === m.v)?.html;
  return `<div class="mt-mistake">${q.prompt}
    <p class="mt-ans">✗ התשובה שלכם: ${yours}</p>${q.help().replace('<div class="h8-help-viz"></div>', '')}
    <div class="h8-mviz" data-k="${k}"></div></div>`;
}
