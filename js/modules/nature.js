// משאבי טבע וחומרים (Niri's science test): natural resources, renewable or not, rocks, soils, metals and their properties.
// Material: unit with "kind": "nature" (content/units/niri/2026-12-06-nature.json). Item keys nt:<id> (multiple choice, written or
// generated from the topics' entities) and nt:c:<cloze id>:<gap> (one word of a fill-in paragraph). Session parts:
// class (the marathon), <topic>, mix, cloze, mock (with score).
// Views: menu, learn/<topic>, class, practice/<topic|mix|cloze>, mock.
import { esc, shuffle, viewSignal } from '../ui.js';
import { runQuiz, finishScreen } from '../quiz.js';
import { getProgress, saveProgress, logSession } from '../store.js';
import { review, pickSession, MASTERED_BOX } from '../srs.js';
import { natureViz } from '../viz/nature.js';

const cache = {};
async function loadUnit(kidId) {
  cache[kidId] ??= fetch(`content/units/${kidId}/index.json`).then((r) => r.json())
    .then(({ units }) => Promise.all(units.map((f) => fetch(`content/units/${kidId}/${f}`).then((r) => r.json()))))
    .then((all) => all.find((u) => u.kind === 'nature') || null)
    .catch(() => { cache[kidId] = undefined; return null; });
  return cache[kidId];
}

const box = (items, k) => items[k]?.box || 0;
const mastered = (items, keys) => keys.filter((k) => box(items, k) >= MASTERED_BOX).length;

// ---------- question bank ----------
// Written items, plus ones generated from each topic's entities: a clue -> which one, which group, which raw material.
function bank(U) {
  const out = U.items.map((it) => ({ ...it, key: `nt:${it.id}`, options: [...it.options] }));
  for (const [tid, T] of Object.entries(U.topics)) {
    const others = (e, f) => shuffle(T.entities.filter((x) => x !== e).map(f)).filter((v, i, a) => a.indexOf(v) === i);
    for (const e of T.entities) {
      (e.clues || []).forEach((c, i) => out.push({
        id: `g:${tid}:${e.id}:${i}`, key: `nt:g:${tid}:${e.id}:${i}`, gen: true, topic: tid, focus: e.id,
        q: `${c}. ${T.ask}`, options: [e.he, ...others(e, (x) => x.he).slice(0, 3)],
        why: `${e.he}: ${e.note}.`,
      }));
      if (T.groups && e.g) {
        const g = T.groups.find((x) => x.id === e.g);
        out.push({
          id: `gr:${tid}:${e.id}`, key: `nt:gr:${tid}:${e.id}`, gen: true, topic: tid, focus: e.id,
          q: `${e.he}: לאיזו קבוצה זה שייך?`, options: [g.title, ...T.groups.filter((x) => x !== g).map((x) => x.title)],
          why: `${e.he} שייך ל״${g.title}״: ${e.note}.`,
        });
      }
      if (e.raw) {
        const raws = [...new Set(T.entities.filter((x) => x.raw && x.raw !== e.raw).map((x) => x.raw))];
        out.push({
          id: `raw:${e.id}`, key: `nt:raw:${e.id}`, gen: true, topic: tid, focus: e.id,
          q: `מהו חומר הגלם העיקרי של ${e.he}?`, options: [e.raw, ...shuffle(raws).slice(0, 3)],
          why: `${e.he}: ${e.note}. חומר גלם הוא החומר הבסיסי שממנו מייצרים.`,
        });
      }
    }
  }
  return out;
}

const parseCloze = (c) => c.text.split(/\[([^\]]+)\]/);   // odd indexes are the gaps
const gapsOf = (c) => parseCloze(c).filter((_, i) => i % 2).map((w, n) => ({ w, n }));
const clozeKey = (c, n) => `nt:c:${c.id}:${n}`;
const filled = (c) => parseCloze(c).map((p, i) => (i % 2 ? `<b class="nt-fill">${esc(p)}</b>` : esc(p))).join('');
const holes = (c, cur) => { let g = -1; return parseCloze(c).map((p, i) => {
  if (i % 2 === 0) return esc(p);
  g++; return `<span class="nt-gap${g === cur ? ' on' : ''}">${g === cur ? '?' : '____'}</span>`; }).join(''); };

// ---------- questions for runQuiz ----------
function helpFor(U, it) {
  const T = U.topics[it.topic];
  return {
    help: () => `<p class="be-right">✓ ${esc(it.options[0])}</p><p class="be-why">${esc(it.why)}</p><div class="nt-help-viz"></div>`,
    afterHelp: (el) => natureViz(el.querySelector('.nt-help-viz'), T, it.focus, 0),
  };
}
function mcQ(U, it) {
  return {
    key: it.key, answer: it.options[0],
    options: shuffle(it.options).map((o) => ({ html: o.length > 24 ? `<span class="nt-long">${esc(o)}</span>` : esc(o), value: o })),
    prompt: `<p class="q-ask">${esc(it.q)}</p>`,
    ...helpFor(U, it),
  };
}
function gapQ(U, c, g) {
  const T = U.topics[c.topic];
  return {
    key: clozeKey(c, g.n), answer: g.w,
    options: shuffle(c.bank).map((o) => ({ html: esc(o), value: o })),
    prompt: `<p class="q-ask">${esc(c.title)}: איזו מילה חסרה?</p><div class="nt-text">${holes(c, g.n)}</div><p class="q-sub">מחסן מילים: ${c.bank.map(esc).join(' · ')}</p>`,
    help: () => `<p class="be-right">✓ <b>${esc(g.w)}</b></p><div class="nt-text">${filled(c)}</div><div class="nt-help-viz"></div>`,
    afterHelp: (el) => natureViz(el.querySelector('.nt-help-viz'), T, null, 0),
  };
}

const builders = (U) => {
  const map = new Map();
  for (const it of bank(U)) map.set(it.key, { topic: it.topic, build: () => mcQ(U, it), mc: it });
  for (const c of U.cloze) for (const g of gapsOf(c)) map.set(clozeKey(c, g.n), { topic: c.topic, build: () => gapQ(U, c, g), cloze: c });
  return map;
};

// ---------- routes ----------
export async function renderNature(root, kid, [view = 'menu', ...args]) {
  const base = `#/kid/${kid.id}/nature`;
  const U = await loadUnit(kid.id);
  if (!U) { root.innerHTML = '<p class="subtitle">עוד אין חומר לנושא הזה.</p>'; return; }
  if (view === 'learn') return learn(root, base, U, args[0]);
  if (view === 'class') return classRound(root, kid, base, U);
  if (view === 'practice') return practice(root, kid, base, U, args[0] || 'mix');
  if (view === 'mock') return testIntro(root, kid, base, U);
  menu(root, kid, base, U);
}

function menu(root, kid, base, U) {
  const p = getProgress(kid.id);
  const keys = [...builders(U).keys()];
  const mine = p.sessions.filter((s) => s.module === 'nature');
  const tests = mine.filter((s) => s.part === 'mock');
  const topics = Object.entries(U.topics);
  root.innerHTML = `
    <h1 class="page-title">🌍 משאבי טבע, סלעים ומתכות</h1>
    <p class="subtitle">${esc(U.source)}<br>בעל פה: ${mastered(p.items, keys)} מתוך ${keys.length}</p>
    <h2 class="section">🔍 לראות ולהבין</h2>
    <div class="cards">${topics.map(([id, T]) => `<a class="card" href="${base}/learn/${id}"><span class="card-icon">${T.icon}</span><span class="card-title">${esc(T.title)}</span><span class="card-sub">${T.viz.length} דרכים להסתכל</span></a>`).join('')}</div>
    <h2 class="section">✏️ תרגול</h2>
    <div class="cards">
      <a class="card" href="${base}/class"><span class="card-icon">🏃</span><span class="card-title">מרתון החזרה</span><span class="card-sub">13 השאלות ו-5 ההשלמות מהחומר של המבחן${mine.some((s) => s.part === 'class') ? '<br><small>✅ כבר פתרתם, אפשר שוב</small>' : ''}</span></a>
      <a class="card" href="${base}/practice/mix"><span class="card-icon">🎯</span><span class="card-title">תרגול מעורב</span><span class="card-sub">הכול ביחד, יותר ממה שעוד קשה</span></a>
      <a class="card" href="${base}/practice/cloze"><span class="card-icon">🧩</span><span class="card-title">השלמת משפטים</span><span class="card-sub">מילה אחת חסרה, בוחרים ממחסן המילים</span></a>
      ${topics.map(([id, T]) => `<a class="card" href="${base}/practice/${id}"><span class="card-icon">${T.icon}</span><span class="card-title">תרגול: ${esc(T.title)}</span></a>`).join('')}
      <a class="card" href="${base}/mock"><span class="card-icon">🏁</span><span class="card-title">מבחן לדוגמה</span><span class="card-sub">שאלות והשלמות, ציון מתוך 100${tests.length ? `<br><small>אחרון: ${tests.at(-1).score}</small>` : ''}</span></a>
    </div>`;
}

function learn(root, base, U, tid) {
  const T = U.topics[tid];
  if (!T) {
    root.innerHTML = `<a class="back" href="${base}">→ חזרה</a><h1 class="page-title">🔍 לראות ולהבין</h1>
      <div class="cards">${Object.entries(U.topics).map(([id, X]) => `<a class="card" href="${base}/learn/${id}"><span class="card-icon">${X.icon}</span><span class="card-title">${esc(X.title)}</span></a>`).join('')}</div>`;
    return;
  }
  root.innerHTML = `
    <a class="back" href="${base}">→ חזרה</a>
    <h1 class="page-title">${T.icon} ${esc(T.title)}</h1>
    <div class="panel"><ul class="nt-intro">${T.intro.map((l) => `<li>${l}</li>`).join('')}</ul></div>
    <div class="nt-learn-viz"></div>
    <div class="row-center"><a class="btn btn-big" href="${base}/practice/${tid}">לתרגל את הנושא ✏️</a></div>`;
  natureViz(root.querySelector('.nt-learn-viz'), T, null, 0);
}

// ---------- quiz wrapper ----------
function quiz(root, kid, base, U, { questions, part, again }) {
  const progress = getProgress(kid.id);
  const keys = [...builders(U).keys()];
  const before = mastered(progress.items, keys);
  runQuiz(root, {
    back: base, questions,
    onResult: (q, ok, ms) => { progress.items[q.key] = review(progress.items[q.key], ok, ms); },
    onDone: ({ right, total, ms }) => {
      saveProgress(progress);
      logSession(kid.id, { module: 'nature', part, unit: U.id, total, correct: right, ms, mastered: mastered(progress.items, keys) });
      const gained = mastered(getProgress(kid.id).items, keys) - before;
      finishScreen(root, {
        right, total, again,
        extra: gained > 0 ? `<p class="subtitle">🎉 ${gained} חדשים נכנסו לרשימה של מה שיודעים בעל פה!</p>` : '',
        links: `<a class="btn btn-soft" href="${base}/learn">🔍 לראות ולהבין</a><a class="btn btn-soft" href="${base}">לתפריט 🌍</a>`,
      });
    },
  });
}

function classRound(root, kid, base, U) {
  const b = builders(U);
  const qs = [
    ...U.items.filter((it) => it.class).map((it) => b.get(`nt:${it.id}`).build()),
    ...U.cloze.flatMap((c) => gapsOf(c).map((g) => b.get(clozeKey(c, g.n)).build())),
  ];
  quiz(root, kid, base, U, { part: 'class', again: () => classRound(root, kid, base, U), questions: qs });
}

function practice(root, kid, base, U, mode) {
  const b = builders(U);
  const keys = [...b.entries()].filter(([, v]) => (mode === 'mix' ? true : mode === 'cloze' ? v.cloze : v.topic === mode)).map(([k]) => k);
  const chosen = shuffle(pickSession(getProgress(kid.id).items, shuffle(keys), 12, { maxNew: 6 }));
  quiz(root, kid, base, U, { part: mode, again: () => practice(root, kid, base, U, mode), questions: chosen.map((k) => b.get(k).build()) });
}

// ---------- mock test: 10 questions (50) + 2 fill-in paragraphs (50) ----------
function buildTest(U) {
  const qs = shuffle(U.items).slice(0, 10).map((it) => ({ ...it, key: `nt:${it.id}`, shown: shuffle(it.options) }));
  const cl = shuffle(U.cloze).slice(0, 2);
  return { qs, cl };
}

function testIntro(root, kid, base, U) {
  const tests = getProgress(kid.id).sessions.filter((s) => s.module === 'nature' && s.part === 'mock');
  root.innerHTML = `
    <a class="back" href="${base}">→ חזרה</a>
    <h1 class="page-title">🏁 מבחן לדוגמה: משאבי טבע</h1>
    <div class="panel">
      <p>המבחן בנוי כמו מרתון החזרה, <b>2 חלקים, 100 נקודות</b>:</p>
      <ol class="mt-plan"><li>10 שאלות אמריקאיות · 50 נקודות</li><li>2 קטעי השלמה עם מחסן מילים · 50 נקודות</li></ol>
      <p>אין משוב באמצע. בסוף מקבלים ציון, ורואים כל טעות עם התשובה הנכונה, הסבר וציור. כל מבחן נבנה מחדש.</p>
      ${tests.length ? `<p class="muted">מבחנים קודמים: ${tests.slice(-5).map((s) => s.score).join(' · ')}</p>` : ''}
      <div class="row-center"><button class="btn btn-big" id="start">מתחילים ✍️</button></div>
    </div>`;
  root.querySelector('#start').onclick = () => runTest(root, kid, base, U, buildTest(U));
}

function runTest(outer, kid, base, U, T) {
  const begin = Date.now();
  const ans = { q: T.qs.map(() => null), g: T.cl.map((c) => gapsOf(c).map(() => null)) };
  outer.innerHTML = '<div class="mt nt-test"></div>';
  const root = outer.firstElementChild;
  let confirm = false;
  root.innerHTML = `
    <a class="back" href="${base}">→ חזרה</a>
    <h1 class="page-title">🏁 מבחן לדוגמה</h1>
    <section class="be-section"><h2 class="be-part-h"><span class="be-circle">1</span> בחרו את התשובה הנכונה <small class="muted">50 נקודות</small></h2>
      ${T.qs.map((it, i) => `<div class="be-t-q nt-tq"><p><b>${i + 1}.</b> ${esc(it.q)}</p>
        ${it.shown.map((o) => `<button class="nt-opt" data-i="${i}" data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div>`).join('')}</section>
    <section class="be-section"><h2 class="be-part-h"><span class="be-circle">2</span> השלימו את הקטעים לפי מחסן המילים <small class="muted">50 נקודות</small></h2>
      ${T.cl.map((c, ci) => { let g = -1; return `<div class="panel"><h3>${esc(c.title)}</h3><p class="q-sub">מחסן מילים: ${c.bank.map(esc).join(' · ')}</p>
        <div class="nt-text">${parseCloze(c).map((p, k) => { if (k % 2 === 0) return esc(p); g++; return `<select class="nt-sel" data-c="${ci}" data-g="${g}"><option value="">בחרו</option>${c.bank.map((o) => `<option>${esc(o)}</option>`).join('')}</select>`; }).join('')}</div></div>`; }).join('')}</section>
    <p class="subtitle" id="msg"></p>
    <div class="row-center"><button class="btn btn-big" id="submit">הגשה ✅</button></div>`;
  root.addEventListener('click', (e) => {
    const opt = e.target.closest('.nt-opt');
    if (opt) {
      ans.q[+opt.dataset.i] = opt.dataset.o;
      opt.parentElement.querySelectorAll('.nt-opt').forEach((b) => b.classList.toggle('on', b === opt));
      return;
    }
    if (!e.target.closest('#submit')) return;
    const empty = ans.q.filter((a) => a === null).length + ans.g.flat().filter((a) => a === null).length;
    if (empty && !confirm) {
      confirm = true;
      root.querySelector('#msg').textContent = `נשארו ${empty} תשובות ריקות. לוחצים שוב על הגשה כדי להגיש בכל זאת.`;
      return;
    }
    results(outer, kid, base, U, T, ans, Date.now() - begin);
  }, { signal: viewSignal() });
  root.addEventListener('change', (e) => {
    const s = e.target.closest('.nt-sel');
    if (s) ans.g[+s.dataset.c][+s.dataset.g] = s.value || null;
  }, { signal: viewSignal() });
}

function results(outer, kid, base, U, T, ans, ms) {
  const progress = getProgress(kid.id);
  const mistakes = [];
  let okQ = 0, okG = 0, totalG = 0;
  T.qs.forEach((it, i) => {
    const good = ans.q[i] === it.options[0];
    progress.items[it.key] = review(progress.items[it.key], good, 5000);
    if (good) okQ++; else mistakes.push({ it, label: `שאלה ${i + 1}`, mine: ans.q[i], right: it.options[0] });
  });
  T.cl.forEach((c, ci) => gapsOf(c).forEach((g) => {
    const mine = ans.g[ci][g.n], good = mine === g.w;
    progress.items[clozeKey(c, g.n)] = review(progress.items[clozeKey(c, g.n)], good, 5000);
    totalG++;
    if (good) okG++; else mistakes.push({ c, g, label: `${c.title}`, mine, right: g.w });
  }));
  const score = Math.round((50 * okQ) / T.qs.length + (50 * okG) / totalG);
  const total = T.qs.length + totalG, correct = okQ + okG;
  const keys = [...builders(U).keys()];
  saveProgress(progress);
  logSession(kid.id, { module: 'nature', part: 'mock', unit: U.id, score, total, correct, ms, mastered: mastered(progress.items, keys) });
  const verdict = score >= 90 ? 'מצוין! אתם מוכנים למבחן 🏆' : score >= 75 ? 'טוב מאוד! עוברים על הטעויות, והציון יעלה עוד 💪'
    : score >= 55 ? 'בדרך הנכונה. כדאי לקרוא שוב את הנושאים ולתרגל' : 'כדאי לחזור לנושאים ולתרגל, ואז לנסות שוב. כל ניסיון מקרב 🙂';
  outer.innerHTML = '<div class="mt nt-test"></div>';
  const root = outer.firstElementChild;
  root.innerHTML = `
    <div class="finish">
      <p class="subtitle">הציון במבחן</p><div class="sp-grade">${score}</div><h1>${verdict}</h1>
      <p class="subtitle">${correct} תשובות נכונות מתוך ${total} · ${Math.max(1, Math.round(ms / 6e4))} דקות</p>
    </div>
    ${mistakes.length ? `<h2 class="section">הטעויות, עם התשובה הנכונה</h2>
      <div class="mt-review">${mistakes.map(({ it, c, g, label, mine, right }, k) => `
        <div class="mt-mistake">
          <p><b>${esc(label)}</b></p>
          ${it ? `<p class="q-ask">${esc(it.q)}</p>` : `<div class="nt-text">${holes(c, g.n)}</div>`}
          <p class="mt-ans">✗ התשובה שלכם: ${mine ? `<b>${esc(mine)}</b>` : 'לא עניתם'}</p>
          <p class="mt-ans">✓ התשובה הנכונה: <b>${esc(right)}</b></p>
          ${it ? `<p class="be-why">${esc(it.why)}</p>` : ''}
          <div class="nt-mviz" data-k="${k}"></div>
        </div>`).join('')}</div>` : '<p class="subtitle">🎉 אין אף טעות!</p>'}
    <div class="row-center"><button class="btn btn-big" id="again">מבחן נוסף</button><a class="btn btn-soft" href="${base}">לתפריט 🌍</a></div>`;
  window.scrollTo(0, 0);
  root.querySelectorAll('.nt-mviz').forEach((el) => {
    const { it, c } = mistakes[+el.dataset.k];
    natureViz(el, U.topics[(it || c).topic], it?.focus ?? null, 0);
  });
  root.querySelector('#again').onclick = () => testIntro(outer, kid, base, U);
}
