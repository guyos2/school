// לשון (Niri's quiz): number words, nouns, adjectives, singular and plural, possessive suffixes, gender.
// Material: unit with "kind": "lashon" (content/units/niri/2026-12-28-lashon.json). Most questions are generated from its word lists.
// Item keys ls:<topic>:<kind>:<id> (multiple choice) and ls:w:<topic>:<id> (typed). Session parts: <topic>, mix, write, find, mock (score).
// Views: menu, learn/<topic>, practice/<topic|mix>, write/<topic|mix>, find/<n|a|m>/<text>, mock.
import { esc, shuffle, pick, viewSignal, later, PRAISE } from '../ui.js';
import { runQuiz, finishScreen } from '../quiz.js';
import { getProgress, saveProgress, logSession } from '../store.js';
import { review, pickSession, MASTERED_BOX } from '../srs.js';
import {
  G, CATS, PERSONS, SHORT, person, card, ordinal, counted, other, joined, apart, parse, nounOf, line, pic, chip, lashonViz,
} from '../viz/lashon.js';

const MOD = 'lashon';
const TOPICS = {
  num: { title: 'שם המספר', icon: '🔢', sub: 'שלושה ילדים, שלוש ילדות, השלישי' },
  noun: { title: 'שם עצם', icon: '📦', sub: 'ילדה, פארק, פחד, ירושלים' },
  adj: { title: 'שם תואר', icon: '🎨', sub: 'כדור אדום, ביצים לבנות' },
  pl: { title: 'יחיד ורבים', icon: '👯', sub: 'שולחן ← שולחנות' },
  poss: { title: 'כינוי שייכות', icon: '🙋', sub: 'שולחני = השולחן שלי' },
  gen: { title: 'זכר ונקבה', icon: '⚖️', sub: 'לילה ארוך, כוס נקייה' },
};
const WRITE = ['num', 'adj', 'pl', 'poss', 'gen'];
const RULES = {
  num: ['<b>מספר מונה</b> עונה על <b>כמה?</b> שלושה ילדים, חמש מחברות.', '<b>מספר סודר</b> עונה על <b>איזה בתור?</b> הפרק השלישי, השורה החמישית.',
    'המספר מתאים לשם העצם. בודקים ביחיד: ילד <b>אחד</b> = זכר, מחברת <b>אחת</b> = נקבה.',
    'מ־3 עד 10 זה הפוך ממה שמצפים: <b>זכר עם ה׳</b> (שלוש<b>ה</b> ילדים), <b>נקבה בלי ה׳</b> (שלוש ילדות).',
    'לפני שם עצם: <b>שני</b> ילדים, <b>שתי</b> ילדות (לא ״שניים״ ולא ״שתיים״).', 'מ־11 עד 19: זכר <b>עשר</b> (שלושה עשר), נקבה <b>עשרה</b> (שלוש עשרה).'],
  noun: ['<b>שם</b> של אדם, בעל חיים, מקום, חפץ, וגם של רגש או רעיון (פחד, חלום).', 'עונה על השאלות <b>מי?</b> או <b>מה?</b>',
    '<b>שם עצם פרטי</b>: שם של מישהו או משהו מסוים (נועה, ירושלים, פסח).', '<b>שם עצם כללי</b>: שם של כל אחד מהסוג (ילדה, עיר, חג).',
    'לפעמים מחוברת אליו אות קטנה: <b>ב</b>פארק, <b>ה</b>כלב, <b>ו</b>הילדה. זה עדיין שם עצם.'],
  adj: ['<b>מתאר</b> שם עצם: צבע, גודל, צורה, תכונה, הרגשה.', 'עונה על השאלה <b>איזה? איזו? אילו?</b>', 'בא אחרי שם העצם: כדור <b>אדום</b>.',
    'מתאים לשם העצם ב<b>מין</b> (זכר, נקבה), ב<b>מספר</b> (יחיד, רבים) ובה׳ הידיעה: <b>ה</b>כדור <b>ה</b>אדום.', 'המלכודת: שולחנ<b>ות</b> גדול<b>ים</b>, ביצ<b>ים</b> לבנ<b>ות</b>. תמיד בודקים ביחיד.'],
  pl: ['<b>יחיד</b> = אחד. <b>רבים</b> = כמה.', 'בדרך כלל <b>זכר ← ־ים</b> (ספרים), <b>נקבה ← ־ות</b> (עוגות).',
    'יש יוצאי דופן: שולחן ← שולחנ<b>ות</b> (זכר), ביצה ← ביצ<b>ים</b> (נקבה).', '<b>־יים</b> לזוגות: ידיים, נעליים, וגם יומיים, שבועיים.',
    'יש מילים שמשתנות: אישה ← נשים, איש ← אנשים, בית ← בתים.', 'יש מילים שקיימות רק ברבים: מים, שמיים, חיים, פנים, משקפיים.'],
  poss: ['סיומת קטנה שאומרת <b>של מי</b> הדבר: שולחנ<b>י</b> = השולחן <b>שלי</b>.', '<b>־י</b> שלי · <b>־ך</b> שלך · <b>־ו</b> שלו · <b>־ה</b> שלה · <b>־נו</b> שלנו',
    '<b>־כם</b> שלכם · <b>־כן</b> שלכן · <b>־ם</b> שלהם · <b>־ן</b> שלהן', 'מילה שמסתיימת ב־ה מקבלת <b>ת׳</b>: חולצ<b>ה</b> ← חולצ<b>ת</b>י.',
    'אות סופית נפתחת: שולח<b>ן</b> ← שולח<b>נ</b>י.', 'כשיש כמה דברים מופיעה י׳ נוספת: ספרי = הספר שלי, ספר<b>יי</b> = הספרים שלי.'],
  gen: ['לכל שם עצם יש מין: <b>זכר</b> או <b>נקבה</b>, גם לחפצים.', 'הבדיקה הבטוחה: שולחן <b>אחד</b> = זכר, מחברת <b>אחת</b> = נקבה.', 'סימנים של נקבה: <b>־ה</b> (עוגה), <b>־ת</b> (זמרת, רקדנית).',
    'נקבה <b>בלי סימן</b>: כוס, כף, עיר, אבן, ארץ, ציפור.', '<b>לילה</b> מסתיים ב־ה, והוא דווקא <b>זכר</b>.', 'איברים שיש לנו בזוגות הם בנקבה: יד, רגל, עין, אוזן.', 'יש זוגות עם מילים שונות: חתן וכלה, שור ופרה, תיש ועז, חמור ואתון.'],
};

const cache = {};
async function loadUnit(kidId) {
  cache[kidId] ??= fetch(`content/units/${kidId}/index.json`).then((r) => r.json())
    .then(({ units }) => Promise.all(units.map((f) => fetch(`content/units/${kidId}/${f}`).then((r) => r.json()))))
    .then((all) => {
      const U = all.find((u) => u.kind === 'lashon');
      return U ? { ...U, by: Object.fromEntries(U.nouns.map((n) => [n.w, n])), sents: U.sentences.map(parse) } : null;
    })
    .catch(() => { cache[kidId] = undefined; return null; });
  return cache[kidId];
}

const mastered = (items, keys) => keys.filter((k) => (items[k]?.box || 0) >= MASTERED_BOX).length;
const uniq = (a) => [...new Set(a)];
const cntNouns = (U, g) => U.nouns.filter((n) => !n.nocount && (!g || n.g === g));
const ownNouns = (U, many) => U.nouns.filter((n) => (many ? n.pstem : n.stem));
const digits = (k) => `<span class="ls-digit">${k}</span>`;
const big = (html) => `<div class="ls-big">${html}</div>`;
const isTrap = (n) => !n.dual && n.pl.endsWith('ות') !== (n.g === 'f');
const genderWhy = (n) => `${n.w} ${G[n.g].one}: ${G[n.g].name}.`;

// Persons used in questions. On a single thing שלך is written the same for a boy and a girl, so it is asked once.
const personsFor = (many) => PERSONS.filter((p) => many || p.id !== 'youf1');
const ofText = (P, many) => (many && (P.id === 'you' || P.id === 'youf1') ? ` <small>(מדברים אל ${P.id === 'you' ? 'בן' : 'בת'})</small>` : '');
// Owners whose joined form or separate word is not the same as P's.
const otherOwners = (P, f) => shuffle(PERSONS.filter((x) => f(x) !== f(P))).map(f).filter((v, i, a) => a.indexOf(v) === i);

// ---------- multiple-choice bank: key → { topic, build() } ----------
// q: { ask, body?, options (correct first), why, spec, topic, start? }
function toQuiz(key, q) {
  return {
    key, answer: q.options[0], raw: q,
    options: shuffle(uniq(q.options)).map((o) => ({ html: `<span class="${o.length > 22 ? 'nt-long' : 'ls-opt'}">${esc(o)}</span>`, value: o })),
    prompt: `<p class="q-ask">${q.ask}</p>${q.body || ''}`,
    help: () => `<p class="be-right">✓ ${esc(q.options[0])}</p><p class="be-why">${esc(q.why)}</p><div class="ls-help"></div>`,
    afterHelp: (el) => lashonViz(el.querySelector('.ls-help'), q.topic, q.spec, q.start || 0),
  };
}

function itemSpec(U, it) {
  const v = it.v;
  if (it.topic === 'adj') {
    if (v.f) { const [w, n, a] = v.f; return { noun: U.by[w], pl: n === 'p', forms: U.adjectives[a] }; }
    const toks = parse(v.s); return { toks, i: toks.findIndex((t) => t.w === v.w) };
  }
  if (it.topic === 'noun') return { word: v.word };
  return { noun: U.by[v.n], k: v.k, ord: v.ord, p: v.p, many: v.many };
}

function bank(U) {
  const map = new Map();
  const add = (topic, id, build) => {
    const key = `ls:${topic}:${id}`;
    map.set(key, { topic, build: () => toQuiz(key, { topic, ...build() }) });
  };

  for (const it of U.items) add(it.topic, `i:${it.id}`, () => ({ ask: esc(it.q), options: it.options, why: it.why, spec: itemSpec(U, it) }));

  // --- number words ---
  for (const g of ['m', 'f']) {
    for (const k of [1, 2, 3, 4, 5, 6, 7, 9, 10, 11, 12, 13, 15, 16, 18]) add('num', `c:${k}:${g}`, () => {
      const noun = pick(cntNouns(U, g));
      const right = card(k, g), o = other(g);
      const wrong = k === 1 ? [card(1, o)] : k === 2 ? [card(2, o), 'שניים', 'שתיים'] : k <= 10 ? [card(k, o), SHORT[k], ordinal(k, g)]
        : uniq([card(k, o), ...['m', 'f'].map((x) => `${card(k, x).split(' ')[0]} ${card(k, other(x)).split(' ')[1]}`)]).filter((x) => x !== right);
      return {
        ask: 'איך כותבים את המספר במילים?', body: big(k === 1 ? `${esc(noun.w)} ${digits(1)}` : `${digits(k)} ${esc(noun.pl)}`),
        options: [right, ...wrong], why: `${genderWhy(noun)} לכן: ${counted(k, noun)}.`, spec: { noun, k },
      };
    });
    for (let k = 1; k <= 10; k++) add('num', `o:${k}:${g}`, () => {
      const [w] = pick(U.ordNouns.filter(([, x]) => x === g));
      const he = (x) => `ה${x}`;
      return {
        ask: 'איזה מספר סודר מתאים?', body: big(`ה${esc(w)} ה־${digits(k)}`),
        options: [he(ordinal(k, g)), he(ordinal(k, other(g))), he(k === 2 ? 'שניים' : card(k, g)), he(ordinal(k === 10 ? 9 : k + 1, g))],
        why: `${w} ${G[g].one}: ${G[g].name}. לכן: ה${w} ה${ordinal(k, g)}.`, spec: { noun: ordNoun(w, g), k, ord: true }, start: 1,
      };
    });
  }
  U.numKind.forEach(([s, kind], n) => add('num', `k:${n}`, () => {
    const w = s.match(/\[(.+?)\]/)[1];
    const names = ['מספר מונה (כמה?)', 'מספר סודר (איזה בתור?)'];
    const k = [...Array(11).keys()].find((x) => x && [card(x, 'm'), card(x, 'f'), `ה${ordinal(x, 'm')}`, `ה${ordinal(x, 'f')}`].includes(w)) || 5;
    const fem = [card(k, 'f'), `ה${ordinal(k, 'f')}`].includes(w);
    return {
      ask: 'איזה סוג של שם מספר מודגש?', body: `<p class="ls-line">${esc(s).replace(/\[(.+?)\]/, '<span class="ls-w ls-m2">$1</span>')}</p>`,
      options: kind === 'c' ? names : [...names].reverse(), why: kind === 'c' ? `״${w}״ עונה על השאלה כמה.` : `״${w}״ מראה את המקום בתור.`,
      spec: { noun: U.by[fem ? 'ילדה' : 'ילד'], k, ord: kind === 'o' },
    };
  }));

  // --- words in sentences: find the noun / adjective / number word, and name the marked word ---
  const T = { n: 'noun', a: 'adj', m: 'num' };
  const sentSpec = (toks, i) => {
    const { cat } = toks[i];
    if (cat !== 'm') return { toks, i };
    const w = toks[i].w.replace(/^ה/, '');
    for (let k = 1; k <= 10; k++) for (const g of ['m', 'f']) {
      const ord = ordinal(k, g) === w && toks[i].w !== w;
      if (ord || card(k, g) === w) return { noun: U.by[g === 'm' ? 'ילד' : 'ילדה'], k, ord };
    }
    return { noun: U.by['ילד'], k: 3 };
  };
  const WHY = {
    n: () => 'שם של מישהו או משהו, שעונה על מי? או מה?',
    a: (toks, i) => `היא מתארת את ״${toks[nounOf(toks, i)].w}״, ועונה על איזה? איזו? אילו?`,
    m: () => 'היא עונה על כמה? או על איזה בתור?',
  };
  U.sents.forEach((toks, s) => {
    for (const c of ['n', 'a', 'm']) {
      const mine = toks.map((t, i) => i).filter((i) => toks[i].cat === c);
      if (!mine.length) continue;
      const rest = uniq(toks.filter((t) => t.cat !== c && t.cat !== 'x').map((t) => t.w));
      add(T[c], `f:${s}`, () => {
        const i = pick(mine);
        return { ask: `איזו מילה במשפט היא ${CATS[c].icon} ${CATS[c].name}?`, body: line(toks), options: [toks[i].w, ...shuffle(rest).slice(0, 3)],
          why: `המילה ״${toks[i].w}״ היא ${CATS[c].name}: ${WHY[c](toks, i)}`, spec: sentSpec(toks, i), start: c === 'n' ? 1 : 0 };
      });
      add(T[c], `t:${s}`, () => {
        const i = pick(mine);
        return { ask: 'איזה סוג של מילה מודגש?', body: line(toks, (t, j) => (i === j ? 'ls-mark' : '')),
          options: [CATS[c].name, ...Object.keys(CATS).filter((x) => x !== c).map((x) => CATS[x].name)],
          why: `המילה ״${toks[i].w}״ היא ${CATS[c].name}: ${WHY[c](toks, i)}`, spec: sentSpec(toks, i), start: c === 'n' ? 1 : 0 };
      });
    }
    const adjs = toks.map((t, i) => i).filter((i) => toks[i].cat === 'a');
    const nouns = uniq(toks.filter((t) => t.cat === 'n').map((t) => t.w));
    if (adjs.length && nouns.length >= 2) add('adj', `w:${s}`, () => {
      const i = pick(adjs), noun = toks[nounOf(toks, i)].w;
      return { ask: `את מי או את מה מתארת המילה ״${esc(toks[i].w)}״?`, body: line(toks, (t, j) => (i === j ? 'ls-mark' : '')),
        options: [noun, ...shuffle(nouns.filter((w) => w !== noun)).slice(0, 3)], why: `שם התואר בא אחרי שם העצם שהוא מתאר: ${noun} ${toks[i].w}.`, spec: { toks, i } };
    });
  });

  // --- nouns ---
  for (const [list, isP] of [[U.proper, true], [U.common, false]]) for (const w of list) add('noun', `p:${w}`, () => {
    const names = ['שם עצם פרטי', 'שם עצם כללי'];
    return { ask: `״${esc(w)}״: שם עצם פרטי או כללי?`, options: isP ? names : [...names].reverse(), start: 2, spec: { word: w },
      why: isP ? `״${w}״ הוא שם של אחד מסוים.` : `״${w}״ מתאים לכל אחד מהסוג, ולא רק לאחד מסוים.` };
  });
  for (const c of U.cats) for (const w of c.w) add('noun', `c:${w}`, () => ({
    ask: `שם העצם ״${esc(w)}״ הוא שם של...`, options: [c.he, ...shuffle(U.cats.filter((x) => x !== c)).slice(0, 3).map((x) => x.he)],
    why: `״${w}״ הוא שם של ${c.he}.`, spec: { word: w }, start: 2 }));

  // --- adjectives: agreement and ה׳ הידיעה ---
  for (const [w, num, a] of U.agree) {
    const noun = U.by[w], pl = num === 'p', forms = U.adjectives[a];
    const nw = pl ? noun.pl : w, right = forms[(pl ? 2 : 0) + (noun.g === 'f' ? 1 : 0)];
    const spec = { noun, pl, forms };
    add('adj', `g:${nw}`, () => ({ ask: 'איזה שם תואר מתאים?', body: big(`${pic(noun)} ${esc(nw)} <span class="ls-blank">____</span>`), options: [right, ...forms.filter((f) => f !== right)],
      why: `${genderWhy(noun)} ${pl ? 'ברבים' : 'ביחיד'}: ${nw} ${right}.`, spec, start: 1 }));
    if (!/^ה/.test(nw)) add('adj', `d:${nw}`, () => ({ ask: `איך כותבים את הצירוף ״${esc(nw)} ${esc(right)}״ עם ה׳ הידיעה?`,
      options: [`ה${nw} ה${right}`, `${nw} ה${right}`, `ה${nw} ${right}`], why: `בצירוף ה׳ הידיעה באה על שניהם. ״ה${nw} ${right}״ הוא כבר משפט שלם.`, spec, start: 3 }));
  }

  // --- singular and plural, gender ---
  for (const n of U.nouns) {
    add('pl', `s:${n.w}`, () => ({ ask: 'מה צורת הרבים?', body: big(`${pic(n)} ${esc(n.w)} ← <span class="ls-blank">____</span>`), options: [n.pl, ...n.x],
      why: isTrap(n) ? `${n.w} ← ${n.pl}. זה יוצא דופן שכדאי לזכור: ${genderWhy(n)}` : `${n.w} ← ${n.pl}.`, spec: { noun: n }, start: isTrap(n) ? 3 : 0 }));
    add('gen', `g:${n.w}`, () => ({ ask: `״${esc(n.w)}״: זכר או נקבה?`, body: big(pic(n)), options: n.g === 'm' ? ['זכר', 'נקבה'] : ['נקבה', 'זכר'], why: genderWhy(n), spec: { noun: n } }));
    if (isTrap(n)) add('gen', `p:${n.w}`, () => ({ ask: `״${esc(n.pl)}״: זכר או נקבה?`, options: n.g === 'm' ? ['זכר', 'נקבה'] : ['נקבה', 'זכר'],
      why: `לא מסתכלים על הסיומת, בודקים ביחיד. ${genderWhy(n)}`, spec: { noun: n } }));
  }
  for (const P of U.pairs) {
    add('gen', `f:${P.m}`, () => ({ ask: 'מה צורת הנקבה?', body: big(`${P.em} ${esc(P.m)} ← <span class="ls-blank">____</span>`), options: [P.f, ...P.x], why: `${P.m} ← ${P.f}.${P.odd ? ' אלה שתי מילים שונות, וצריך לזכור אותן.' : ''}`, spec: { pair: P } }));
    add('gen', `m:${P.m}`, () => ({ ask: 'מה צורת הזכר?', body: big(`${P.ef} ${esc(P.f)} ← <span class="ls-blank">____</span>`), options: [P.m, ...P.xm], why: `${P.f} ← ${P.m}.${P.odd ? ' אלה שתי מילים שונות, וצריך לזכור אותן.' : ''}`, spec: { pair: P } }));
  }

  // --- possessive endings: apart (שולחני → השולחן שלי) and joined (השולחן שלי → שולחני) ---
  for (const many of [false, true]) for (const P of personsFor(many)) {
    const tag = many ? 'n' : '1';
    add('poss', `a${tag}:${P.id}`, () => {
      const n = pick(ownNouns(U, many));
      const wrong = otherOwners(P, (x) => apart(n, x, many)).slice(0, 3);
      if (n.pstem) wrong[2] = apart(n, P, !many); // the same owner, one thing instead of several (or the other way)
      return { ask: 'איך כותבים את זה בשתי מילים?', body: big(`${pic(n)} ${esc(joined(n, P, many))}`), options: [apart(n, P, many), ...wrong],
        why: `הסיומת ־${many ? P.many : P.one} אומרת ״${P.of}״. ${joined(n, P, many)} = ${apart(n, P, many)}.`, spec: { noun: n, p: P.id, many } };
    });
    add('poss', `j${tag}:${P.id}`, () => {
      const n = pick(ownNouns(U, many));
      return { ask: 'איך כותבים את זה במילה אחת?', body: big(`${pic(n)} ${esc(apart(n, P, many))}${ofText(P, many)}`),
        options: [joined(n, P, many), ...otherOwners(P, (x) => joined(n, x, many)).slice(0, 3)],
        why: `״${P.of}״ ← הסיומת ־${many ? P.many : P.one}. ${apart(n, P, many)} = ${joined(n, P, many)}.`, spec: { noun: n, p: P.id, many } };
    });
  }
  U.possSentences.forEach(([s, w, pid], k) => add('poss', `s:${k}`, () => {
    const n = U.by[w], P = person(pid);
    return { ask: 'איזו מילה משלימה את המשפט?', body: `<p class="ls-line">${esc(s)}</p><p class="q-sub">(${esc(apart(n, P))})</p>`,
      options: [joined(n, P), ...otherOwners(P, (x) => joined(n, x)).slice(0, 3)], why: `${apart(n, P)} = ${joined(n, P)}.`, spec: { noun: n, p: pid } };
  }));
  return map;
}
const ORD_PIC = { פרק: '📖', שיעור: '🏫', ילד: '👦', רמז: '🔍', שורה: '🪑', שאלה: '❓', קומה: '🏢', תחנה: '🚏' };
const ordNoun = (w, g) => ({ w, g, e: ORD_PIC[w] || '⭐' });

// ---------- typed bank ----------
// { ask, body, ans, accept?, why, spec, topic }
function typedBank(U) {
  const map = new Map();
  const add = (topic, id, build) => { const key = `ls:w:${topic}:${id}`; map.set(key, { topic, build: () => ({ key, topic, ...build() }) }); };
  for (const g of ['m', 'f']) {
    for (const k of [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 17, 19]) add('num', `${k}:${g}`, () => {
      const noun = pick(cntNouns(U, g));
      return { ask: 'כתבו את המספר במילים', body: `${digits(k)} ${esc(noun.pl)}`, ans: card(k, g), accept: [counted(k, noun), ...(k === 12 ? [g === 'm' ? 'שניים עשר' : 'שתיים עשרה'] : [])],
        why: `${genderWhy(noun)} לכן: ${counted(k, noun)}.`, spec: { noun, k } };
    });
    for (let k = 1; k <= 10; k++) add('num', `o${k}:${g}`, () => {
      const [w] = pick(U.ordNouns.filter(([, x]) => x === g));
      const right = `ה${ordinal(k, g)}`;
      return { ask: 'כתבו את המספר הסודר במילים', body: `ה${esc(w)} ה־${digits(k)}`, ans: right, accept: [right.slice(1), `ה${w} ${right}`], why: `${w} ${G[g].one}: ${G[g].name}. לכן: ה${w} ${right}.`,
        spec: { noun: ordNoun(w, g), k, ord: true } };
    });
  }
  for (const [w, num, a] of U.agree) {
    const noun = U.by[w], pl = num === 'p', forms = U.adjectives[a], nw = pl ? noun.pl : w, right = forms[(pl ? 2 : 0) + (noun.g === 'f' ? 1 : 0)];
    add('adj', nw, () => ({ ask: `כתבו את שם התואר ״${esc(a)}״ בצורה שמתאימה`, body: `${pic(noun)} ${esc(nw)} <span class="ls-blank">____</span>`, ans: right, accept: [`${nw} ${right}`],
      why: `${genderWhy(noun)} לכן: ${nw} ${right}.`, spec: { noun, pl, forms } }));
  }
  for (const n of U.nouns) add('pl', n.w, () => ({ ask: 'כתבו ברבים', body: `${pic(n)} ${esc(n.w)}`, ans: n.pl, why: `${n.w} ← ${n.pl}.`, spec: { noun: n } }));
  for (const many of [false, true]) for (const P of personsFor(many)) {
    const tag = many ? 'n' : '1';
    add('poss', `a${tag}:${P.id}`, () => { const n = pick(ownNouns(U, many)); return { ask: 'כתבו בשתי מילים', body: `${pic(n)} ${esc(joined(n, P, many))}`, ans: apart(n, P, many),
      why: `הסיומת ־${many ? P.many : P.one} אומרת ״${P.of}״.`, spec: { noun: n, p: P.id, many } }; });
    add('poss', `j${tag}:${P.id}`, () => { const n = pick(ownNouns(U, many)); return { ask: 'כתבו במילה אחת', body: `${pic(n)} ${esc(apart(n, P, many))}${ofText(P, many)}`, ans: joined(n, P, many),
      why: `״${P.of}״ ← הסיומת ־${many ? P.many : P.one}.`, spec: { noun: n, p: P.id, many } }; });
  }
  for (const P of U.pairs) add('gen', P.m, () => ({ ask: 'כתבו בנקבה', body: `${P.em} ${esc(P.m)}`, ans: P.f, accept: P.m === 'איש' ? ['אשה'] : [], why: `${P.m} ← ${P.f}.`, spec: { pair: P } }));
  return map;
}
// Spelling differences that are fine (with or without the helping י and ו); everything else, final letters too, must match.
const LOOSE = [['עיפרו', 'עפרו'], ['שולחנ', 'שלחנ'], ['שולחן', 'שלחן'], ['כיסא', 'כסא'], ['אוזני', 'אזני'], ['חולצ', 'חלצ'], ['שלושה', 'שלשה'], ['שלוש', 'שלש'], ['חמישה', 'חמשה'], ['שישה', 'ששה'], ['שנייה', 'שניה'], ['נקייה', 'נקיה']];
const norm = (s) => LOOSE.reduce((t, [a, b]) => t.replaceAll(a, b),
  String(s).replace(/[\u0591-\u05BD\u05BF-\u05C7]/g, '').replace(/[־\-–.,!?״"׳']/g, ' ').replace(/\s+/g, ' ').trim());
export const typedOk = (text, q) => [q.ans, ...(q.accept || [])].some((a) => norm(a) === norm(text));

// ---------- routes ----------
export async function renderLashon(root, kid, [view = 'menu', ...args]) {
  const base = `#/kid/${kid.id}/${MOD}`;
  root.innerHTML = '';
  const signal = viewSignal();
  const U = await loadUnit(kid.id);
  if (signal.aborted) return;
  if (!U) { root.innerHTML = '<p class="subtitle">עוד אין חומר לנושא הזה.</p>'; return; }
  const ctx = { root, kid, base, U, mc: bank(U), typed: typedBank(U) };
  if (view === 'learn' && TOPICS[args[0]]) return learn(ctx, args[0]);
  if (view === 'practice') return practice(ctx, TOPICS[args[0]] ? args[0] : 'mix');
  if (view === 'write') return write(ctx, WRITE.includes(args[0]) ? args[0] : 'mix');
  if (view === 'find') return find(ctx, args[0], args[1]);
  if (view === 'mock') return testIntro(ctx);
  menu(ctx);
}
const allKeys = (ctx) => [...ctx.mc.keys(), ...ctx.typed.keys()];
const backLink = (base) => `<a class="back" href="${base}">→ חזרה</a>`;

function menu(ctx) {
  const { root, kid, base, U } = ctx;
  const p = getProgress(kid.id), keys = allKeys(ctx);
  const tests = p.sessions.filter((s) => s.module === MOD && s.part === 'mock');
  const known = (t) => { const ks = [...ctx.mc].filter(([, v]) => v.topic === t).map(([k]) => k); return `${mastered(p.items, ks)} מתוך ${ks.length}`; };
  const card_ = (href, icon, title, sub) => `<a class="card" href="${base}/${href}"><span class="card-icon">${icon}</span><span class="card-title">${title}</span><span class="card-sub">${sub}</span></a>`;
  root.innerHTML = `
    <h1 class="page-title">📝 בוחן בשפה</h1>
    <p class="subtitle">${esc(U.source)} · בעל פה: ${mastered(p.items, keys)} מתוך ${keys.length}</p>
    <h2 class="section">🔍 לראות ולהבין</h2>
    <div class="cards">${Object.entries(TOPICS).map(([id, T]) => card_(`learn/${id}`, T.icon, T.title, T.sub)).join('')}</div>
    <h2 class="section">✏️ תרגול</h2>
    <div class="cards">
      ${card_('practice/mix', '🎯', 'תרגול מעורב', 'כל הנושאים, יותר ממה שעוד קשה')}
      ${Object.entries(TOPICS).map(([id, T]) => card_(`practice/${id}`, T.icon, `תרגול: ${T.title}`, known(id))).join('')}
    </div>
    <h2 class="section">⌨️ כותבים לבד, כמו בבוחן</h2>
    <div class="cards">${card_('write/mix', '✍️', 'כותבים: הכול', 'מקלידים את התשובה, בלי אפשרויות')}</div>
    <div class="row-center">${WRITE.map((id) => `<a class="btn btn-soft" href="${base}/write/${id}">${TOPICS[id].icon} ${TOPICS[id].title}</a>`).join('')}</div>
    <h2 class="section">🖍️ מוצאים בקטע</h2>
    <div class="row-center">${['n', 'a', 'm'].map((c) => `<a class="btn btn-soft" href="${base}/find/${c}">${CATS[c].icon} ${CATS[c].plural}</a>`).join('')}</div>
    <h2 class="section">🏁 לקראת הבוחן</h2>
    <div class="cards">${card_('mock', '🏁', 'בוחן לדוגמה', `5 חלקים, ציון מתוך 100${tests.length ? `<br><small>אחרון: ${tests.at(-1).score}</small>` : ''}`)}</div>`;
}

// ---------- learn: rules, an example the kid chooses, and its visualizations ----------
function learn(ctx, topic) {
  const { root, base, U } = ctx;
  const N = (list) => list.map((w) => [w, w]);
  const controls = {
    num: [['k', 'המספר', [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].map((k) => [k, k])], ['n', 'שם העצם', N(['ילד', 'ילדה', 'שולחן', 'ביצה', 'מחברת', 'מטבע'])], ['ord', 'השאלה', [[0, 'כמה?'], [1, 'איזה בתור?']]]],
    noun: [['s', 'המשפט', U.sents.slice(0, 5).map((t, i) => [i, i + 1])]],
    adj: [['a', 'הצירוף', ['כדור', 'שולחנות', 'ביצים', 'כוס', 'עיניים', 'ציפור', 'רחובות', 'נשים'].map((w) => [U.agree.findIndex(([n, x]) => (x === 'p' ? U.by[n].pl : n) === w), w])]],
    pl: [['n', 'המילה', N(['ספר', 'מחברת', 'שולחן', 'ביצה', 'עיר', 'אישה', 'יד', 'לילה', 'בית', 'חנות'])]],
    poss: [['p', 'של מי?', PERSONS.map((P) => [P.id, P.he])], ['n', 'המילה', N(['שולחן', 'חולצה', 'ספר', 'מחברת', 'עיפרון', 'תמונה'])], ['many', 'כמה?', [[0, 'אחד'], [1, 'כמה']]]],
    gen: [['n', 'המילה', N(['שולחן', 'מחברת', 'לילה', 'כוס', 'עיר', 'ציפור', 'יד', 'מטבע'])], ['pair', 'או זוג', U.pairs.filter((P) => P.odd || ['שחקן', 'זמר', 'סבא'].includes(P.m)).map((P) => [P.m, `${P.m} / ${P.f}`])]],
  }[topic];
  const st = Object.fromEntries(controls.map(([id, , opts]) => [id, String(opts[0][0])]));
  if (topic === 'num') st.k = '3';
  if (topic === 'gen') st.pair = '';
  const spec = () => {
    if (topic === 'noun') { const toks = U.sents[+st.s]; return { toks, i: toks.findIndex((t) => t.cat === 'n') }; }
    if (topic === 'adj') { const [w, x, a] = U.agree[+st.a]; return { noun: U.by[w], pl: x === 'p', forms: U.adjectives[a] }; }
    if (topic === 'gen' && st.pair) return { pair: U.pairs.find((P) => P.m === st.pair) };
    return { noun: U.by[st.n], k: +st.k, ord: st.ord === '1', p: st.p, many: st.many === '1' };
  };
  const T = TOPICS[topic];
  root.innerHTML = `
    ${backLink(base)}
    <h1 class="page-title">${T.icon} ${T.title}</h1>
    <div class="panel"><ul class="nt-intro">${RULES[topic].map((r) => `<li>${r}</li>`).join('')}</ul></div>
    <h2 class="section">בחרו דוגמה וראו אותה בכמה דרכים</h2>
    <div class="ls-controls"></div>
    <div class="ls-learn"></div>
    <div class="row-center"><a class="btn btn-big" href="${base}/practice/${topic}">לתרגל ✏️</a>${WRITE.includes(topic) ? `<a class="btn btn-soft" href="${base}/write/${topic}">לכתוב לבד ⌨️</a>` : ''}</div>`;
  const box = root.querySelector('.ls-controls');
  const draw = () => {
    box.innerHTML = controls.map(([id, label, opts]) => `<div class="ls-ctl"><b>${label}</b>${opts.map(([v, t]) =>
      `<button class="ls-pick${st[id] === String(v) ? ' on' : ''}" data-c="${id}" data-v="${esc(v)}">${esc(t)}</button>`).join('')}</div>`).join('');
  };
  draw();
  const viz = lashonViz(root.querySelector('.ls-learn'), topic, spec(), 0);
  box.addEventListener('click', (e) => {
    const b = e.target.closest('.ls-pick');
    if (!b) return;
    st[b.dataset.c] = b.dataset.v;
    if (topic === 'gen') st[b.dataset.c === 'pair' ? 'n' : 'pair'] = '';
    if (topic === 'num' && st.ord === '1' && +st.k > 10) { if (b.dataset.c === 'k') st.ord = '0'; else st.k = '10'; }
    draw(); viz.set(spec());
  });
}

// ---------- practice ----------
function finish(ctx, part, before, { right, total, ms }, progress, again) {
  const { root, kid, base, U } = ctx, keys = allKeys(ctx);
  saveProgress(progress);
  const now = mastered(progress.items, keys);
  logSession(kid.id, { module: MOD, part, unit: U.id, total, correct: right, ms, mastered: now });
  finishScreen(root, {
    right, total, again,
    extra: now > before ? `<p class="subtitle">🎉 ${now - before} חדשים נכנסו לרשימה של מה שיודעים בעל פה!</p>` : '',
    links: `<a class="btn btn-soft" href="${base}">לתפריט 📝</a>`,
  });
}

// A round of n keys. In the mixed round every topic gets its share.
function choose(ctx, map, mode, n) {
  const items = getProgress(ctx.kid.id).items;
  const of = (t) => shuffle([...map].filter(([, v]) => v.topic === t).map(([k]) => k));
  if (mode !== 'mix') return shuffle(pickSession(items, of(mode), n, { maxNew: 7 }));
  const topics = shuffle(uniq([...map.values()].map((v) => v.topic)));
  return shuffle(topics.flatMap((t, i) => pickSession(items, of(t), Math.floor(n / topics.length) + (i < n % topics.length ? 1 : 0), { maxNew: 2 })));
}

function practice(ctx, mode) {
  const { root, kid, base } = ctx;
  const progress = getProgress(kid.id), before = mastered(progress.items, allKeys(ctx));
  runQuiz(root, {
    back: base, questions: choose(ctx, ctx.mc, mode, 12).map((k) => ctx.mc.get(k).build()),
    onResult: (q, ok, ms) => { progress.items[q.key] = review(progress.items[q.key], ok, ms); },
    onDone: (r) => finish(ctx, mode, before, r, progress, () => practice(ctx, mode)),
  });
}

function write(ctx, mode) {
  const { root: outer, kid, base } = ctx;
  const progress = getProgress(kid.id), before = mastered(progress.items, allKeys(ctx));
  const queue = choose(ctx, ctx.typed, mode, 10).map((k) => ctx.typed.get(k).build());
  const total = queue.length, begin = Date.now();
  let i = 0, right = 0, started = 0;
  outer.innerHTML = '<div class="quiz"></div>';
  const root = outer.firstElementChild;
  root.innerHTML = `${backLink(base)}<div class="progress-bar"><div class="progress-fill"></div></div><div id="card"></div><div id="help"></div>`;
  const next = () => { i++; if (i < queue.length) show(); else finish(ctx, 'write', before, { right, total, ms: Date.now() - begin }, progress, () => write(ctx, mode)); };
  const show = () => {
    const q = queue[i];
    started = Date.now();
    root.querySelector('.progress-fill').style.width = `${(i / queue.length) * 100}%`;
    root.querySelector('#help').innerHTML = '';
    root.querySelector('#card').innerHTML = `<form class="q-card"><p class="q-ask">${q.ask}</p>${big(q.body)}
      <input class="ls-in" dir="rtl" lang="he" autocomplete="off" autocorrect="off" spellcheck="false" aria-label="התשובה"><button class="btn">בדיקה ✓</button><div class="q-feedback"></div></form>`;
    const form = root.querySelector('form'), input = form.querySelector('input'), fb = form.querySelector('.q-feedback');
    input.focus();
    form.onsubmit = (e) => {
      e.preventDefault();
      if (input.disabled || !input.value.trim()) return;
      const ok = typedOk(input.value, q);
      input.disabled = true; form.querySelector('button').remove();
      input.classList.add(ok ? 'good' : 'bad');
      // Typing takes longer than tapping, so only a third of the time counts toward "slow".
      if (!q.retry) { progress.items[q.key] = review(progress.items[q.key], ok, (Date.now() - started) / 3); if (ok) right++; }
      fb.className = `q-feedback ${ok ? 'good' : 'bad'}`;
      fb.textContent = ok ? pick(PRAISE) : 'כמעט! הנה התשובה הנכונה 👇';
      if (ok) { later(1000, next); return; }
      if (!q.retry) queue.push({ ...q, retry: true });
      root.querySelector('#help').innerHTML = `<div class="help-box"><p class="be-right">✓ ${esc(q.ans)}</p><p class="be-why">${esc(q.why)}</p><div class="ls-help"></div><button class="btn btn-big" id="go">הבנתי, ממשיכים ←</button></div>`;
      lashonViz(root.querySelector('.ls-help'), q.topic, q.spec, 0);
      const go = root.querySelector('#go');
      go.onclick = next; go.focus({ preventScroll: true });
    };
  };
  show();
}

// ---------- find the words in a text ----------
function find(ctx, cat, id) {
  const { root, kid, base, U } = ctx;
  if (!['n', 'a', 'm'].includes(cat)) cat = 'n';
  const text = U.texts.find((t) => t.id === id) || U.texts[0];
  const paras = text.paragraphs.map(parse), all = paras.flat(), C = CATS[cat];
  const goal = all.filter((t) => t.cat === cat).length, begin = Date.now();
  const marked = new Set();
  let done = false;
  root.innerHTML = `
    ${backLink(base)}
    <h1 class="page-title">${C.icon} מסמנים ${C.plural}</h1>
    <div class="row-center">${U.texts.map((t) => `<a class="btn ${t === text ? '' : 'btn-soft'}" href="${base}/find/${cat}/${t.id}">${t.emoji} ${esc(t.title)}</a>`).join('')}</div>
    <p class="subtitle">לוחצים על כל ${C.name} בקטע (שואלים: ${C.ask}). יש ${goal}. <span id="n">סימנתם 0</span></p>
    <div class="panel wide ls-text" id="t"></div>
    <div id="res"></div>
    <div class="row-center" id="acts"><button class="btn btn-big" id="check">בדיקה ✓</button></div>`;
  const $ = (s) => root.querySelector(s);
  const draw = () => {
    let i = -1;
    $('#t').innerHTML = paras.map((toks) => `<p>${toks.map((t) => {
      i++;
      const on = marked.has(i), is = t.cat === cat;
      const cls = !done ? (on ? 'on' : '') : is ? (on ? 'ok' : 'miss') : on && t.cat !== 'x' ? 'bad' : '';
      return `<button class="ls-tap ${cls}" data-i="${i}">${esc(t.w)}</button>${esc(t.post)}`;
    }).join(' ')}</p>`).join('');
    if (!done) $('#n').textContent = `סימנתם ${marked.size}`;
  };
  draw();
  $('#t').addEventListener('click', (e) => {
    const b = e.target.closest('.ls-tap');
    if (!b) return;
    const i = +b.dataset.i, t = all[i];
    if (!done) { if (marked.has(i)) marked.delete(i); else marked.add(i); draw(); return; }
    $('#why').innerHTML = `״${esc(t.w)}״: ${CATS[t.cat] ? `${chip(`ls-${t.cat}`, `${CATS[t.cat].icon} ${CATS[t.cat].name}`)} (${CATS[t.cat].ask})` : 'לא שם עצם, לא שם תואר ולא שם מספר'}`;
  });
  $('#check').onclick = () => {
    done = true;
    const ok = [...marked].filter((i) => all[i].cat === cat).length;
    const bad = [...marked].filter((i) => all[i].cat !== cat && all[i].cat !== 'x').length;
    const progress = getProgress(kid.id), key = `ls:find:${cat}:${text.id}`;
    progress.items[key] = review(progress.items[key], ok >= goal * 0.9 && bad <= 1, 5000);
    saveProgress(progress);
    logSession(kid.id, { module: MOD, part: 'find', unit: U.id, text: text.id, total: goal, correct: Math.max(0, ok - bad), ms: Date.now() - begin, mastered: mastered(progress.items, allKeys(ctx)) });
    draw();
    $('#n').textContent = '';
    $('#res').innerHTML = `<p class="be-right">מצאתם ${ok} מתוך ${goal}${bad ? `, ועוד ${bad} שאינם ${C.name}` : ''} ${ok === goal && !bad ? '🏆' : ''}</p>
      <div class="ls-legend"><span class="ls-tap ok">נכון</span><span class="ls-tap miss">פספסתם</span><span class="ls-tap bad">לא ${C.name}</span></div>
      <p class="be-why" id="why">לוחצים על מילה כדי לראות מה היא.</p><div class="ls-help"></div>`;
    const j = all.findIndex((t, k) => t.cat === cat && !marked.has(k)), at = j < 0 ? all.findIndex((t) => t.cat === cat) : j;
    const topic = { n: 'noun', a: 'adj', m: 'num' }[cat];
    // The panel shows the sentence of the first missed word (a number word gets a counting example).
    const from = all.slice(0, at).findLastIndex((t) => t.post.includes('.')) + 1, end = all.findIndex((t, k) => k >= at && t.post.includes('.'));
    lashonViz($('.ls-help'), topic, cat === 'm' ? { noun: U.by['ילד'], k: 3 } : { toks: all.slice(from, end + 1), i: at - from }, cat === 'n' ? 1 : 0);
    $('#acts').innerHTML = '<button class="btn btn-big" id="again">שוב 🔄</button>';
    $('#again').onclick = () => find(ctx, cat, text.id);
    $('#res').scrollIntoView({ behavior: 'smooth', block: 'center' });
  };
}

// ---------- mock quiz: 5 parts of 20 points ----------
const take = (ctx, keys, n) => shuffle(keys).slice(0, n).map((k) => ctx.typed.get(k).build());
function buildTest(ctx) {
  const { U } = ctx, w = (re) => [...ctx.typed.keys()].filter((k) => re.test(k));
  const num = shuffle([
    ...take(ctx, w(/^ls:w:num:[3-9]:m$/), 1), ...take(ctx, w(/^ls:w:num:[3-9]:f$/), 1), ...take(ctx, w(/^ls:w:num:2:/), 1),
    ...take(ctx, w(/^ls:w:num:1\d:/), 1), ...take(ctx, w(/^ls:w:num:o[2-9]:/), 1)]);
  const trap = shuffle(U.nouns.filter((n) => isTrap(n))), plain = shuffle(U.nouns.filter((n) => !isTrap(n)));
  const nouns = shuffle([...trap.slice(0, 3), ...plain.slice(0, 2)]);
  const forms = nouns.flatMap((n) => [
    { key: `ls:gen:g:${n.w}`, topic: 'gen', ask: `${n.w}: זכר או נקבה?`, ans: G[n.g].name, choices: ['זכר', 'נקבה'], why: genderWhy(n), spec: { noun: n }, noun: n },
    { ...ctx.typed.get(`ls:w:pl:${n.w}`).build(), noun: n }]);
  const poss = [...take(ctx, w(/^ls:w:poss:a1:/), 2), ...take(ctx, w(/^ls:w:poss:j1:/), 2), ...take(ctx, w(/^ls:w:poss:[aj]n:/), 1)];
  const adj = [...take(ctx, w(/^ls:w:adj:/), 3), ...take(ctx, w(/^ls:w:gen:/), 2)];
  // Part 5: name the marked words of two short sentences.
  const sents = shuffle(U.sents.map((toks, s) => ({ toks, s })).filter(({ toks }) => ['n', 'a', 'm'].every((c) => toks.some((t) => t.cat === c)))).slice(0, 2);
  const pos = sents.flatMap(({ toks, s }) => {
    const at = (c) => toks.map((t, i) => i).filter((i) => toks[i].cat === c);
    const ids = [...at('m').slice(0, 1), pick(at('a')), ...shuffle(at('n')).slice(0, 2), ...at('v').slice(0, 1)].sort((x, y) => x - y);
    return ids.map((i) => {
      const c = toks[i].cat, t = { n: 'noun', a: 'adj', m: 'num' }[c];
      return { key: t ? `ls:${t}:t:${s}` : null, topic: t || 'noun', ask: toks[i].w, ans: CATS[c].name, choices: Object.values(CATS).map((x) => x.name), why: `המילה עונה על השאלה: ${CATS[c].ask}`, toks, i,
        spec: c === 'm' ? { noun: U.by['ילד'], k: 3, ord: /^ה/.test(toks[i].w) } : c === 'v' ? { toks, i: at('n')[0] } : { toks, i } };
    });
  });
  return [
    { title: 'כתבו את המספרים במילים', qs: num }, { title: 'זכר או נקבה? וכתבו ברבים', qs: forms, kind: 'forms' },
    { title: 'כינויי שייכות', qs: poss }, { title: 'שם תואר מתאים וצורת הנקבה', qs: adj }, { title: 'מה סוג המילה?', qs: pos, kind: 'pos' },
  ];
}

function testIntro(ctx) {
  const { root, kid, base } = ctx;
  const tests = getProgress(kid.id).sessions.filter((s) => s.module === MOD && s.part === 'mock');
  root.innerHTML = `
    ${backLink(base)}
    <h1 class="page-title">🏁 בוחן לדוגמה בשפה</h1>
    <div class="panel">
      <p><b>5 חלקים, 20 נקודות לכל חלק</b>:</p>
      <ol class="mt-plan"><li>מספרים במילים</li><li>זכר או נקבה, וצורת הרבים</li><li>כינויי שייכות</li><li>שם תואר מתאים וצורת הנקבה</li><li>שם עצם, שם תואר, שם מספר או פועל</li></ol>
      <p>את רוב התשובות כותבים לבד. אין משוב באמצע, ובסוף מקבלים ציון ורואים כל טעות עם הסבר וציור. כל בוחן נבנה מחדש.</p>
      ${tests.length ? `<p class="muted">ציונים קודמים: ${tests.slice(-5).map((s) => s.score).join(' · ')}</p>` : ''}
      <div class="row-center"><button class="btn btn-big" id="start">מתחילים ✍️</button></div>
    </div>`;
  root.querySelector('#start').onclick = () => runTest(ctx, buildTest(ctx));
}

function runTest(ctx, parts) {
  const { root: outer, base } = ctx, begin = Date.now();
  const flat = parts.flatMap((p) => p.qs);
  const field = (q) => {
    const i = flat.indexOf(q);
    return q.choices ? `<select class="ls-sel" data-i="${i}" aria-label="בחירה"><option value="">בחרו</option>${q.choices.map((c) => `<option>${c}</option>`).join('')}</select>`
      : `<input class="ls-in" data-i="${i}" dir="rtl" lang="he" autocomplete="off" autocorrect="off" spellcheck="false" aria-label="תשובה">`;
  };
  const body = (p) => {
    if (p.kind === 'forms') return p.qs.filter((q) => q.choices).map((q, k) => `<div class="ls-tq"><b>${k + 1}. ${pic(q.noun)} ${esc(q.noun.w)}</b>${field(q)}<label>ברבים: ${field(p.qs[p.qs.indexOf(q) + 1])}</label></div>`).join('');
    if (p.kind === 'pos') return uniq(p.qs.map((q) => q.toks)).map((toks) => { const mine = p.qs.filter((q) => q.toks === toks);
      return `<div class="panel wide">${line(toks, (t, i) => (mine.some((q) => q.i === i) ? 'ls-mark' : ''))}${mine.map((q) => `<div class="ls-tq"><b>${esc(q.ask)}</b>${field(q)}</div>`).join('')}</div>`; }).join('');
    return p.qs.map((q, k) => `<div class="ls-tq"><span><b>${k + 1}.</b> ${q.ask}: <b>${q.body}</b></span>${field(q)}</div>`).join('');
  };
  outer.innerHTML = '<div class="mt"></div>';
  const root = outer.firstElementChild;
  root.innerHTML = `${backLink(base)}<h1 class="page-title">🏁 בוחן לדוגמה</h1>
    ${parts.map((p, n) => `<section class="be-section"><h2 class="be-part-h"><span class="be-circle">${n + 1}</span> ${p.title} <small class="muted">20 נקודות</small></h2>${body(p)}</section>`).join('')}
    <p class="subtitle" id="msg"></p><div class="row-center"><button class="btn btn-big" id="submit">הגשה ✅</button></div>`;
  let warned = false;
  root.querySelector('#submit').onclick = () => {
    const ans = flat.map(() => '');
    root.querySelectorAll('[data-i]').forEach((el) => { ans[+el.dataset.i] = el.value.trim(); });
    const empty = ans.filter((a) => !a).length;
    if (empty && !warned) { warned = true; root.querySelector('#msg').textContent = `נשארו ${empty} תשובות ריקות. לוחצים שוב על הגשה כדי להגיש בכל זאת.`; return; }
    results(ctx, parts, flat, ans, Date.now() - begin);
  };
}

function results(ctx, parts, flat, ans, ms) {
  const { root, kid, base, U } = ctx, progress = getProgress(kid.id);
  const ok = flat.map((q, i) => (q.choices ? ans[i] === q.ans : typedOk(ans[i], q)));
  // Two marked words of a sentence can share one item: it is known only when all of them are right.
  const byKey = new Map();
  flat.forEach((q, i) => { if (q.key) byKey.set(q.key, (byKey.get(q.key) ?? true) && ok[i]); });
  for (const [k, good] of byKey) progress.items[k] = review(progress.items[k], good, 5000);
  const partScore = parts.map((p) => (20 * p.qs.filter((q) => ok[flat.indexOf(q)]).length) / p.qs.length);
  const score = Math.round(partScore.reduce((a, b) => a + b, 0));
  const correct = ok.filter(Boolean).length;
  saveProgress(progress);
  logSession(kid.id, { module: MOD, part: 'mock', unit: U.id, score, total: flat.length, correct, ms, mastered: mastered(progress.items, allKeys(ctx)) });
  const wrong = flat.map((q, i) => ({ q, i })).filter(({ i }) => !ok[i]);
  root.innerHTML = `
    <div class="finish"><p class="subtitle">הציון בבוחן</p><div class="sp-grade">${score}</div>
      <h1>${score >= 90 ? 'מצוין! מוכנים לבוחן 🏆' : score >= 75 ? 'טוב מאוד! עוברים על הטעויות, והציון יעלה עוד 💪' : 'בדרך הנכונה. עוברים על הטעויות, מתרגלים ומנסים שוב 🙂'}</h1>
      <p class="subtitle">${correct} תשובות נכונות מתוך ${flat.length} · ${Math.max(1, Math.round(ms / 6e4))} דקות</p></div>
    <div class="panel"><table class="ls-table">${parts.map((p, n) => `<tr><th>${p.title}</th><td>${Math.round(partScore[n])} מתוך 20</td></tr>`).join('')}</table></div>
    ${wrong.length ? `<h2 class="section">הטעויות, עם התשובה הנכונה</h2><div class="mt-review">${wrong.map(({ q, i }, k) => `
      <div class="mt-mistake"><p class="q-ask">${q.toks ? `מה סוג המילה ״${esc(q.ask)}״?` : q.choices ? esc(q.ask) : `${q.ask}: ${q.body}`}</p>
        ${q.toks ? line(q.toks, (t, j) => (j === q.i ? 'ls-mark' : '')) : ''}
        <p class="mt-ans">✗ התשובה שלכם: ${ans[i] ? `<b>${esc(ans[i])}</b>` : 'לא עניתם'}</p><p class="mt-ans">✓ התשובה הנכונה: <b>${esc(q.ans)}</b></p>
        <p class="be-why">${esc(q.why)}</p><div class="ls-help" data-k="${k}"></div></div>`).join('')}</div>` : '<p class="subtitle">🎉 אין אף טעות!</p>'}
    <div class="row-center"><button class="btn btn-big" id="again">בוחן נוסף</button><a class="btn btn-soft" href="${base}">לתפריט 📝</a></div>`;
  window.scrollTo(0, 0);
  root.querySelectorAll('.ls-help').forEach((el) => { const { q } = wrong[+el.dataset.k]; lashonViz(el, q.topic, q.spec, q.topic === 'noun' ? 1 : 0); });
  root.querySelector('#again').onclick = () => testIntro(ctx);
}
