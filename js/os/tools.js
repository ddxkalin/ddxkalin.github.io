// The system windows: Find, My PC, Programs, Display settings and About KS/OS.
import { PROFILE, SECTIONS, PROJECTS, HARDWARE } from '../content.js';
import { sfx } from '../system.js';
import { icon } from './icons.js';
import { esc } from './blocks.js';
import { choose, skillOrder } from './views.js';

/* ------------------------------------------------------------------ Find: one search over the whole site */
// an entry: { name, where, ico, text (also searched), go (address), i (which row to select in that window) }
let index = null;
function buildIndex() {
  const sec = slug => SECTIONS.find(s => s.slug === slug), out = [];
  const put = (slug, where, list) => list.forEach(([name, text, i]) => out.push({ name, where, text, ico: sec(slug).desk.icon, go: `#/${slug}`, i }));
  SECTIONS.forEach(s => out.push({ name: s.title, where: 'Section', text: s.guide, ico: s.desk.icon, go: `#/${s.slug}` }));
  PROJECTS.forEach(p => out.push({ name: p.name, where: 'Project', text: [p.summary, p.about, ...(p.did || []), ...(p.stack || [])].join(' '), ico: 'folder', go: `#/projects/${p.slug}` }));
  put('experience', 'Experience', sec('experience').blocks[0].jobs.map((j, i) => [`${j.role}, ${j.org}`, j.note, i]));
  put('skills', 'Skills', skillOrder(sec('skills')).map(([name, text], i) => [name, text, i]));
  sec('education').blocks.filter(b => b.jobs).forEach((b, i) => put('education', i ? 'Certificate' : 'Education', b.jobs.map(j => [`${j.role}, ${j.org}`, j.note || '', i])));
  sec('education').blocks.filter(b => b.list).forEach(b => put('education', 'Course', b.list.map(([name]) => [name, 'Anthropic', 2])));
  put('recommendations', 'Recommendation', sec('recommendations').blocks[0].quotes.map((q, i) => [q.name, `${q.title} ${q.text}`, i]));
  put('interests', 'Interest', sec('interests').blocks[0].pictures.map(([, t, d]) => [t, d]));
  put('contact', 'Contact', sec('contact').blocks.find(b => b.list).list.map(([l, r]) => [l, r]));
  return out;
}
export function openFind(wm, query = '') {
  index ||= buildIndex();
  const el = wm.open({ id: 'find', ico: 'zoom', title: 'Find anything', x: 70, y: 24, w: 500, h: 390,
    body: `<div class="v v-find"><label>Look for: <input class="ks-sunk" type="search" autocomplete="off" spellcheck="false" enterkeyhint="go"></label><div class="v-head" aria-hidden="true"><span>Name</span><span>Where</span></div><div class="v-list ks-sunk"></div></div>`,
    status: '<span role="status"></span>' });
  const input = el.querySelector('input'), list = el.querySelector('.v-list'), count = el.querySelector('[role="status"]');
  let hits = [];
  const search = () => {
    const words = input.value.toLowerCase().split(/\s+/).filter(Boolean);
    const rank = e => (words.every(w => e.name.toLowerCase().includes(w)) ? 0 : 1);          // matches in the name come first
    hits = !words.length ? [] : index.filter(e => { const t = `${e.name} ${e.text}`.toLowerCase(); return words.every(w => t.includes(w)); }).sort((a, b) => rank(a) - rank(b));
    list.innerHTML = hits.map((e, n) => `<button type="button" class="v-row" data-hit="${n}"><span>${icon(e.ico)}<span>${esc(e.name)}</span></span><span>${e.where}</span></button>`).join('')
      || `<p>${words.length ? 'Nothing found. Try another word.' : 'Type a skill, a company or a name.'}</p>`;
    count.textContent = !words.length ? 'Ready' : `${hits.length} result${hits.length === 1 ? '' : 's'}`;
  };
  const visit = e => { if (e) { sfx.click(); wm.jump(e.go, e.i); } };
  input.addEventListener('input', search);
  input.addEventListener('keydown', e => { if (e.key === 'Enter') visit(hits[0]); });
  list.addEventListener('click', e => visit(hits[e.target.closest('[data-hit]')?.dataset.hit]));
  input.value = query; search(); input.focus({ preventScroll: true });
}

/* ------------------------------------------------------------------ My PC: the drives, and the parts on the desk */
export function openMyPC(wm) {
  const ids = Object.keys(HARDWARE);
  const el = wm.open({ id: 'mypc', ico: 'tower', title: 'My PC', x: 50, y: 6, w: 540, h: 438,
    body: `<div class="v v-pc" data-pick><div class="v-drives ks-sunk">
        <a class="ks-ic" href="#/cv">${icon('floppy')}<span>A: CV</span></a><a class="ks-ic" href="#/projects">${icon('folder')}<span>C: Projects</span></a>
        <button class="ks-ic" type="button" data-part="cdrom">${icon('cd')}<span>D: CD-ROM</span></button><a class="ks-ic" href="#/contact">${icon('modem')}<span>Dial-Up</span></a></div>
      <div class="v-head" aria-hidden="true"><span>Part</span><span>Installed</span></div>
      <div class="v-list ks-sunk">${ids.map((id, i) => `<button type="button" class="v-row" data-i="${i}" aria-current="${!i}"><span>${esc(HARDWARE[id].type)}</span><span>${esc(HARDWARE[id].name)}</span></button>`).join('')}</div>
      <div class="ks-doc ks-sunk">${ids.map((id, i) => { const h = HARDWARE[id]; return `<div data-p="${i}"${i ? ' hidden' : ''}><h3>${esc(h.name)}</h3><p>${h.specs.map(([k, v]) => `${esc(k)}: ${esc(v)}`).join(' · ')}</p>${h.note ? `<p class="dim">${esc(h.note)}</p>` : ''}</div>`; }).join('')}</div></div>
      ${wm.hooks.onDesk() ? '<div class="v-foot"><button class="ks-b" type="button" data-show>Show it on the desk</button></div>' : ''}`,
    status: `<span>${ids.length} parts</span>` });
  const box = el.querySelector('[data-pick]');
  const current = () => ids[box.querySelector('[aria-current="true"]').dataset.i];
  el.querySelector('[data-show]')?.addEventListener('click', e => { e.stopPropagation(); wm.hooks.showPart(current()); });
  el.querySelector('[data-part]').addEventListener('click', e => choose(box, ids.indexOf(e.currentTarget.dataset.part))?.scrollIntoView({ block: 'nearest' }));
}

/* ------------------------------------------------------------------ Programs */
export function openPrograms(wm, tools) {
  wm.open({ id: 'programs', ico: 'folder', title: 'Programs', x: 120, y: 60, w: 400, h: 'auto',
    body: `<div class="ks-explorer ks-sunk">${tools.map(t => `<button class="ks-ic" type="button" data-app="${t.id}">${icon(t.ico)}<span>${t.label}</span></button>`).join('')}</div>`,
    status: `<span>${tools.length} programs</span>` });
}

/* ------------------------------------------------------------------ Display settings: changes show at once, Cancel puts them back */
export const WALLS = [['teal', 'Teal'], ['night', 'Night'], ['brick', 'Bricks'], ['circuit', 'Circuit']];
export function openDisplay(wm, prefs) {
  const before = { ...prefs.get() }, crt = wm.root.parentElement.classList.contains('crt');
  const check = (key, label) => `<label class="v-check"><input type="checkbox" data-pref="${key}"${before[key] ? ' checked' : ''}><span>${label}</span></label>`;
  const el = wm.open({ id: 'display', ico: 'saver', title: 'Display Properties', x: 130, y: 30, w: 380, h: 'auto',
    body: `<div class="ks-doc ks-sunk"><h3>Wallpaper</h3><div class="v-walls">${WALLS.map(([id, name]) => `<button type="button" data-wall="${id}" aria-pressed="${before.wall === id}"><i class="wall-${id}"></i>${name}</button>`).join('')}</div>
      <h3>Screen saver</h3>${check('saver', 'Flying floppies, after 3 minutes on an empty desktop')}
      <h3>Monitor</h3>${crt ? check('lines', 'Scan lines') : ''}${check('big', 'Larger text')}</div>
      <div class="v-foot"><button class="ks-b" type="button" data-ok>OK</button><button class="ks-b" type="button" data-cancel>Cancel</button></div>` });
  el.addEventListener('click', e => {
    const w = e.target.closest('[data-wall]')?.dataset.wall;
    if (w) { sfx.click(); prefs.set({ wall: w }); el.querySelectorAll('[data-wall]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.wall === w))); }
    if (e.target.closest('[data-cancel]')) prefs.set(before);
    if (e.target.closest('[data-ok], [data-cancel]')) wm.close('display');
  });
  el.addEventListener('change', e => { const k = e.target.dataset.pref; if (k) prefs.set({ [k]: e.target.checked }); });
}

/* ------------------------------------------------------------------ About KS/OS */
export function openAboutOS(wm) {
  wm.open({ id: 'aboutos', ico: 'info', title: 'About KS/OS', x: 160, y: 120, w: 330, h: 'auto', cls: 'ks-dlg', modal: true,
    body: `<div class="ks-msg">${icon('ks')}<p><b>KS/OS 1.0</b><br>© 1997-${new Date().getFullYear()} ${esc(PROFILE.name)}<br>Three.js and plain JavaScript. No framework.<br>Press / to find anything.</p></div>
      <div class="ks-row"><a class="ks-b" href="${esc(PROFILE.github)}/ddxkalin.github.io" target="_blank" rel="noopener">Source</a><button class="ks-b" type="button" data-w-act="close">OK</button></div>` });
}
