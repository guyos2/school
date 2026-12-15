// Visualizations for the life unit (Hillel's science test): every topic has 3-4 ways to look at it.
// Methods: cards, table (✔/✘ cells get colours), chain (reasoning steps), sort (groups), mnemonic (the letters ר נ ת ג ה),
// wheel (a living thing in the middle, the characteristics or needs around it).
// A method renders (topic, focusId) -> { html, caption }. lifeViz mounts tabs plus "show another way".
import { esc } from '../ui.js';

const on = (focus, e) => (focus === e.id ? ' on' : '');
const ent = (T, id) => T.entities.find((e) => e.id === id);

const cell = (c) => (c === '✔' ? '<td class="lf-yes">✔</td>' : c === '✘' ? '<td class="lf-no">✘</td>' : `<td>${esc(c)}</td>`);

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
        <tbody>${T.entities.map((e) => `<tr class="${on(f, e).trim()}"><th>${e.emoji} ${esc(e.he)}</th>${e.cells.map(cell).join('')}</tr>`).join('')}</tbody></table></div>`,
      caption: 'השורה המסומנת היא התשובה. אפשר לקרוא כל שורה כמו כרטיס זיהוי.',
    }),
  },
  chain: {
    icon: '➡️', name: 'שלב אחרי שלב',
    render: (T, f) => {
      const mine = T.chains.filter((c) => !f || c.f === f);
      const list = mine.length ? mine : T.chains;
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
      caption: f && ent(T, f)?.g ? `${esc(ent(T, f).he)} שייך ל״${esc(T.groups.find((g) => g.id === ent(T, f).g).title)}״.` : 'כל פריט שייך לקבוצה אחת.',
    }),
  },
  mnemonic: {
    icon: '🔤', name: 'רנתג״ה',
    render: (T, f) => {
      const letters = [...new Set(T.entities.filter((e) => e.letter).map((e) => e.letter))];
      return {
        html: `<div class="lf-mn">${letters.map((l) => {
          const mine = T.entities.filter((e) => e.letter === l);
          return `<div class="lf-mn-tile${mine.some((e) => e.id === f) ? ' on' : ''}"><span class="lf-mn-letter">${l}</span>
            ${mine.map((e) => `<span class="lf-mn-name">${e.emoji} ${esc(e.he)}</span>`).join('')}</div>`;
        }).join('')}</div>`,
        caption: f && ent(T, f)?.letter ? `${esc(ent(T, f).he)} מתחיל באות ${ent(T, f).letter}, מתוך רנתג״ה.` : 'חמש אותיות, שבע תכונות: ר · נ · ת · ג · ה.',
      };
    },
  },
  wheel: {
    icon: '🎡', name: 'גלגל',
    render: (T, f) => {
      const ring = T.entities.filter((e) => e.ring);
      const cx = 180, cy = 180, R = 112;
      const nodes = ring.map((e, i) => {
        const a = -Math.PI / 2 - (2 * Math.PI * i) / ring.length;
        const x = cx + R * Math.cos(a), y = cy + R * Math.sin(a);
        return `<g class="lf-node${f === e.id ? ' on' : ''}"><line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}"/>
          <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="30"/><text class="lf-emo" x="${x.toFixed(1)}" y="${(y + 9).toFixed(1)}" text-anchor="middle">${e.emoji}</text>
          <text class="lf-lbl" x="${x.toFixed(1)}" y="${(y + 46).toFixed(1)}" text-anchor="middle">${esc(e.he)}</text></g>`;
      }).join('');
      return {
        html: `<svg class="lf-wheel" viewBox="0 0 360 360" role="img" aria-label="גלגל">${nodes}
          <circle class="lf-hub" cx="${cx}" cy="${cy}" r="40"/><text class="lf-emo" x="${cx}" y="${cy - 2}" text-anchor="middle">${T.center.emoji}</text>
          <text class="lf-hub-t" x="${cx}" y="${cy + 22}" text-anchor="middle">${esc(T.center.text)}</text></svg>`,
        caption: 'במרכז יצור חי, ומסביבו כל מה שקשור אליו.',
      };
    },
  },
};

export const METHOD_IDS = Object.keys(METHODS);

// Mount a panel: tabs for the topic's methods, the focused entity highlighted.
export function lifeViz(container, T, focus, start = 0) {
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
