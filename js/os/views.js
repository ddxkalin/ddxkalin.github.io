// The section windows. Each view returns what open() in desktop.js needs: { title, x, y, w, h, body, status? }.
// Lists with details use one pattern: [data-pick] holds buttons with data-i, and panes with data-p of the same number.
import { PROFILE, PROJECTS, PROJECT_GROUPS } from '../content.js';
import { icon } from './icons.js';
import { picture } from './pictures.js';
import { esc, blockHTML } from './blocks.js';

const find = (s, key) => s.blocks.find(b => b[key]);
const title = s => `<h2 class="ks-sr" tabindex="-1">${esc(s.heading)}</h2>`;
const head = cols => `<div class="v-head" aria-hidden="true">${cols.map(c => `<span>${c}</span>`).join('')}</div>`;
const row = (i, cells) => `<button type="button" class="v-row" data-i="${i}" aria-current="${!i}">${cells.map(c => `<span>${c}</span>`).join('')}</button>`;
const rows = list => `<div class="v-list ks-sunk">${list.map((cells, i) => row(i, cells)).join('')}</div>`;
const panes = list => list.map((html, i) => `<div data-p="${i}"${i ? ' hidden' : ''}>${html}</div>`).join('');
const details = list => `<div class="ks-doc ks-sunk" tabindex="0">${panes(list)}</div>`;

/** "A, B (c, d) · E" → ['A', 'B (c, d)', 'E'] */
const items = text => text.split(/ · |,\s*(?![^(]*\))/).map(x => x.trim()).filter(Boolean);
export const skillOrder = s => { const b = find(s, 'stack'); return b.groups.flatMap(g => g[2]).map(n => b.stack.find(([l]) => l === n)); };

export const VIEWS = {
  about: s => ({
    title: 'System Properties', x: 60, y: 14, w: 520, h: 'auto',
    body: `<div class="ks-doc ks-sunk v-about" tabindex="0"><div class="v-id">${icon('computer')}<div><h2 tabindex="-1">${esc(PROFILE.name)}</h2><p>${esc(PROFILE.role)}<br>${esc(PROFILE.city)}</p></div></div>
      ${s.blocks.filter(b => b.p || b.h).map(blockHTML).join('')}
      <ul class="v-now">${find(s, 'cards').cards.map(([ico, t, d]) => `<li>${icon(ico)}<span><b>${esc(t)}</b> · ${esc(d)}</span></li>`).join('')}</ul></div>
      <div class="v-foot"><a class="ks-b" href="#/contact">Contact me</a><a class="ks-b" href="#/cv">Get the CV</a></div>`,
  }),

  now: s => {
    const list = find(s, 'tasks').tasks;
    return {
      title: 'Task Manager', x: 78, y: 20, w: 484, h: 400,
      body: `${title(s)}<div class="v v-tasks" data-pick>${head(['Task', 'Status'])}${rows(list.map(([n, st]) => [esc(n), `<i class="${st === 'Running' ? 'on' : ''}"></i>${esc(st)}`]))}
        ${details(list.map(([n, , text, slug]) => `<h3>${esc(n)}</h3><p>${esc(text)}</p><p><a class="ks-btn" href="#/projects/${slug}">Open project</a></p>`))}</div>`,
      status: `Focus: ${esc(find(s, 'dl').dl[0][1])}`,
    };
  },

  projects: s => {
    let i = 0;
    const order = PROJECT_GROUPS.flatMap(([, slugs]) => slugs).map(slug => PROJECTS.find(p => p.slug === slug));
    const list = PROJECT_GROUPS.map(([name, slugs]) => `<h3 class="v-grp">${esc(name)}</h3>${slugs.map(() => {
      const p = order[i];
      return `<a class="v-row" href="#/projects/${p.slug}" data-i="${i}" aria-current="${!i++}">${icon('folder')}<span>${esc(p.name)}<small>${esc(p.summary)}</small></span></a>`;
    }).join('')}`).join('');
    return {
      title: 'C:\\PROJECTS', x: 24, y: 4, w: 592, h: 442,
      body: `${title(s)}<div class="v v-projects" data-pick data-hover><div class="v-list ks-sunk">${list}</div>
        ${details(order.map(p => `${p.poster ? `<img src="${esc(p.poster)}" alt="" loading="lazy">` : `<div class="v-noimg">${icon('folder')}</div>`}<h3>${esc(p.name)}</h3><p>${esc(p.summary)}</p>${p.status ? `<p class="dim">${esc(p.status)}</p>` : ''}`))}</div>`,
      status: `${PROJECTS.length} projects`,
    };
  },

  skills: s => {
    const b = find(s, 'stack'), order = skillOrder(s);
    let i = 0;
    return {
      title: 'Skills Manager', x: 34, y: 8, w: 572, h: 432,
      body: `${title(s)}<div class="v v-skills" data-pick><div class="v-list ks-sunk">${b.groups.map(([name, ico, areas], g) => `<details${g ? '' : ' open'}><summary>${icon(ico)}${esc(name)}</summary>${areas.map(a => row(i++, [esc(a)])).join('')}</details>`).join('')}</div>
        ${details(order.map(([name, text]) => `<h3>${esc(name)}</h3><ul class="v-tags">${items(text).map(t => `<li>${esc(t)}</li>`).join('')}</ul>`))}</div>`,
      status: `${order.length} areas`,
    };
  },

  experience: s => {
    const { jobs } = find(s, 'jobs');
    return {
      title: 'Work history', x: 14, y: 2, w: 612, h: 444,
      body: `${title(s)}<div class="v v-jobs" data-pick>${head(['When', 'Role', 'Company'])}${rows(jobs.map(j => [esc(j.dates), esc(j.role), esc(j.org)]))}
        ${details(jobs.map(j => `<h3>${esc(j.role)} · ${esc(j.org)}${j.now ? ' <span class="now">NOW</span>' : ''}</h3><p><span class="dim">${esc(j.place)}.</span> ${esc(j.note)}</p>`))}</div>`,
      status: `${jobs.length} jobs`,
    };
  },

  education: s => {
    const [degrees, certs] = s.blocks.filter(b => b.jobs).map(b => b.jobs), courses = s.blocks.filter(b => b.list);
    const names = ['Degree', `Certificates (${certs.length})`, `Anthropic courses (${courses.reduce((n, b) => n + b.list.length, 0)})`];
    return {
      title: 'Education', x: 40, y: 8, w: 560, h: 432,
      body: `${title(s)}<div class="v v-tabs" data-pick><div class="v-tabbar">${names.map((n, i) => `<button type="button" class="v-tab" data-i="${i}" aria-current="${!i}">${n}</button>`).join('')}</div>
        <div class="ks-doc v-sheet" tabindex="0">${panes([
          degrees.map(j => `<h3>${esc(j.role)}</h3><p class="dim">${esc(j.org)} · ${esc(j.dates)}</p><p>${esc(j.note)}</p>`).join(''),
          `<ul class="ks-cards">${certs.map(j => `<li>${icon('books')}<span><b>${esc(j.role)}</b><br>${esc(j.org)}${j.dates ? ` · ${esc(j.dates)}` : ''}</span></li>`).join('')}</ul>`,
          courses.map(b => `<h3>${esc(s.blocks[s.blocks.indexOf(b) - 1].h)}</h3><ul class="v-links">${b.list.map(([n, , href]) => `<li><a href="${esc(href)}" target="_blank" rel="noopener" title="Verify this certificate">${esc(n)} ↗</a></li>`).join('')}</ul>`).join(''),
        ])}</div></div>`,
    };
  },

  interests: s => ({
    title: 'C:\\PICTURES', x: 82, y: 1, w: 474, h: 'auto',
    body: `${title(s)}<div class="v-pics ks-sunk">${find(s, 'pictures').pictures.map(([pic, t, d]) => `<figure>${picture(pic)}<figcaption><b>${esc(t)}</b>${d ? `<br>${esc(d)}` : ''}</figcaption></figure>`).join('')}</div>`,
  }),

  recommendations: s => {
    const { quotes } = find(s, 'quotes');
    return {
      title: 'Inbox - Recommendations', x: 14, y: 6, w: 612, h: 436,
      body: `${title(s)}<div class="v v-mail" data-pick>${head(['From', 'How we know each other', 'Date'])}${rows(quotes.map(q => [esc(q.name), esc(q.relation), esc(q.date)]))}
        ${details(quotes.map(q => `<h3>${esc(q.name)}</h3><p class="dim">${esc(q.title)}</p><p>${esc(q.text)}</p>`))}</div>`,
      status: `${quotes.length} messages`,
    };
  },

  cv: s => ({
    title: 'CV.PDF - Print Preview', x: 62, y: 8, w: 516, h: 432,
    body: `${title(s)}<div class="v v-cv"><div class="v-paper ks-sunk" tabindex="0"><img src="${esc(PROFILE.cvPreview)}" alt="The first page of the CV"></div>
      <div class="v-side"><b>CV.PDF</b><a class="ks-b" href="${esc(PROFILE.cv)}" download>${icon('floppy')}Download</a><a class="ks-b" href="${esc(PROFILE.cv)}" target="_blank" rel="noopener">Open in a tab</a></div></div>`,
  }),
};

/** Select an entry in a [data-pick] window: mark its row, show its pane. */
export function choose(box, i) {
  const at = box.querySelector(`[data-i="${i}"]`); if (!at) return null;
  box.querySelectorAll('[data-i]').forEach(b => b.setAttribute('aria-current', String(b === at)));
  box.querySelectorAll('[data-p]').forEach(p => { p.hidden = p.dataset.p !== String(i); });
  const group = at.closest('details'); if (group) group.open = true;
  const doc = box.querySelector('.ks-doc'); if (doc) doc.scrollTop = 0;
  return at;
}
