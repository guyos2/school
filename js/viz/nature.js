// Visualizations for the nature unit (Niri's science test): every topic has 3-4 ways to look at it.
// Methods: cards, table, chain (reasoning steps), sort (groups), time (bars), map (Israel), grains (soil).
// A method renders (topic, focusId) -> { html, caption }. natureViz mounts tabs plus "show another way".
import { esc } from '../ui.js';

const on = (focus, e) => (focus === e.id ? ' on' : '');
const ent = (T, id) => T.entities.find((e) => e.id === id);

const METHODS = {
  cards: {
    icon: '🃏', name: 'כרטיסים',
    render: (T, f) => ({
      html: `<div class="nt-cards">${T.entities.map((e) => `<div class="nt-card${on(f, e)}"><span class="nt-emoji">${e.emoji}</span><b>${esc(e.he)}</b><small>${esc(e.note)}</small></div>`).join('')}</div>`,
      caption: f && ent(T, f) ? `${esc(ent(T, f).he)}: ${esc(ent(T, f).note)}.` : 'לכל אחד סימן זיהוי משלו.',
    }),
  },
  table: {
    icon: '📋', name: 'טבלה',
    render: (T, f) => ({
      html: `<div class="table-scroll"><table class="nt-table"><thead><tr><th></th>${T.cols.map((c) => `<th>${esc(c)}</th>`).join('')}</tr></thead>
        <tbody>${T.entities.map((e) => `<tr class="${on(f, e).trim()}"><th>${e.emoji} ${esc(e.he)}</th>${e.cells.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`,
      caption: 'השורה המסומנת היא התשובה. אפשר לקרוא כל שורה כמו כרטיס זיהוי.',
    }),
  },
  chain: {
    icon: '➡️', name: 'שלב אחרי שלב',
    render: (T, f) => {
      const list = T.chains.filter((c) => !f || c.f === f).length ? T.chains.filter((c) => !f || c.f === f) : T.chains;
      return {
        html: list.map((c) => `<div class="nt-chain">${c.steps.map((s, i) => `<span class="nt-step${i === c.steps.length - 1 ? ' end' : ''}">${esc(s)}</span>`).join('<span class="nt-arrow">←</span>')}</div>`).join(''),
        caption: 'מהרמז אל התשובה, צעד אחרי צעד.',
      };
    },
  },
  sort: {
    icon: '🗂️', name: 'מיון לקבוצות',
    render: (T, f) => ({
      html: `<div class="nt-sort">${T.groups.map((g) => `<div class="nt-col" style="--g:${g.color}"><h4>${esc(g.title)}</h4>
        ${T.entities.filter((e) => e.g === g.id).map((e) => `<span class="nt-chip${on(f, e)}">${e.emoji} ${esc(e.he)}</span>`).join('')}</div>`).join('')}</div>`,
      caption: f && ent(T, f) ? `${esc(ent(T, f).he)} שייך ל״${esc(T.groups.find((g) => g.id === ent(T, f).g).title)}״.` : 'כל פריט שייך לקבוצה אחת.',
    }),
  },
  time: {
    icon: '⏳', name: 'כמה זמן ליצירה',
    render: (T, f) => ({
      html: `<div class="nt-time">${T.entities.map((e) => `<div class="nt-bar-row${on(f, e)}"><span class="nt-bar-name">${e.emoji} ${esc(e.he)}</span>
        <span class="nt-bar-track"><span class="nt-bar" style="width:${e.w}%;background:${T.groups.find((g) => g.id === e.g).color}"></span></span><small>${esc(e.time)}</small></div>`).join('')}</div>`,
      caption: 'פס קצר: מתחדש מהר או לא נגמר. פס ארוך: מיליוני שנים, ולכן עלול להיגמר.',
    }),
  },
  map: {
    icon: '🗺️', name: 'מפה',
    render: (T, f) => ({
      html: `<svg class="nt-map" viewBox="0 0 220 320" role="img" aria-label="מפת ישראל">
        <rect x="0" y="0" width="220" height="320" rx="14" fill="#e0f2fe"/>
        <text x="22" y="170" fill="#0369a1" font-size="11" text-anchor="middle">הים התיכון</text>
        <path d="M80 10 L125 12 L152 45 L138 100 L148 160 L132 210 L112 300 L100 312 L72 240 L42 190 L52 140 L58 90 L70 40 Z" fill="#fde68a" stroke="#b45309" stroke-width="2"/>
        ${T.entities.filter((e) => e.place).map((e) => `<g class="nt-pin${on(f, e)}"><circle cx="${e.place.x}" cy="${e.place.y}" r="${f === e.id ? 9 : 6}"/><text x="${e.place.x}" y="${e.place.y - 12}" text-anchor="middle">${esc(e.place.t)}</text></g>`).join('')}
        <text x="110" y="314" font-size="9" fill="#78350f" text-anchor="middle">אילת</text></svg>`,
      caption: 'מפה מצוירת בקירוב: בזלת בצפון-מזרח (הגולן), כורכר לאורך החוף.',
    }),
  },
  grains: {
    icon: '🔬', name: 'גרגירים ומים',
    render: (T, f) => ({
      html: `<div class="nt-soil">${['sand', 'clay'].map((k) => `<div class="nt-soil-box${f === k ? ' on' : ''}"><b>${esc(ent(T, k).he)}</b>${soilSvg(k)}</div>`).join('')}</div>`,
      caption: 'בחולית יש רווחים גדולים והמים יורדים עד מי התהום. בחרסית הרווחים זעירים והמים נשארים למעלה.',
    }),
  },
};

function soilSvg(kind) {
  const sand = kind === 'sand';
  const r = sand ? 11 : 4, step = sand ? 30 : 11;
  const nx = sand ? 5 : 13, ny = sand ? 3 : 9;
  const x0 = sand ? 15 : 6, y0 = sand ? 45 : 38;
  let g = '';
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    g += `<circle cx="${x0 + i * step}" cy="${y0 + j * step}" r="${r}" fill="${sand ? '#e8c872' : '#a16207'}" stroke="${sand ? '#b8923a' : '#713f12'}"/>`;
  }
  const arrows = sand
    ? [30, 60, 90, 120].map((x) => `<line x1="${x}" y1="8" x2="${x}" y2="128" stroke="#2563eb" stroke-width="3" marker-end="url(#a)"/>`).join('')
    : '<rect x="0" y="14" width="150" height="16" fill="#60a5fa"/><text x="75" y="26" font-size="10" fill="#fff" text-anchor="middle">שלולית</text>';
  const ground = sand ? '<rect x="0" y="130" width="150" height="20" fill="#2563eb"/><text x="75" y="144" font-size="10" fill="#fff" text-anchor="middle">מי תהום</text>'
    : '<rect x="0" y="130" width="150" height="20" fill="#e7e5e4"/><text x="75" y="144" font-size="10" fill="#57534e" text-anchor="middle">יבש</text>';
  return `<svg viewBox="0 0 150 150" class="nt-svg"><defs><marker id="a" markerWidth="6" markerHeight="6" refX="3" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6 z" fill="#2563eb"/></marker></defs>${g}${arrows}${ground}</svg>`;
}

export const METHOD_IDS = Object.keys(METHODS);

// Mount a panel: tabs for the topic's methods, the focused entity highlighted.
export function natureViz(container, T, focus, start = 0) {
  const ids = T.viz;
  let idx = start % ids.length;
  const draw = () => {
    const m = METHODS[ids[idx]];
    const { html, caption } = m.render(T, focus);
    container.innerHTML = `
      <div class="viz-tabs">${ids.map((id, i) => `<button class="viz-tab ${i === idx ? 'active' : ''}" data-i="${i}">${METHODS[id].icon} ${METHODS[id].name}</button>`).join('')}</div>
      <div class="viz-box nt-viz">${html}</div>
      <p class="viz-caption">${caption}</p>
      <button class="btn btn-soft viz-next">🔄 תראו לי בדרך אחרת</button>`;
  };
  container.addEventListener('click', (e) => {
    const tab = e.target.closest('.viz-tab');
    if (tab) { idx = +tab.dataset.i; draw(); }
    else if (e.target.closest('.viz-next')) { idx = (idx + 1) % ids.length; draw(); }
  });
  draw();
}
