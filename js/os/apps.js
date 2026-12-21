// The small programs on the KS/OS desktop: Bug Sweeper, the 1999 homepage, CHANGES.LOG and the Trash.
import { PROFILE, DESKTOP } from '../content.js';
import { sfx } from '../system.js';
import { icon } from './icons.js';
import { esc } from './blocks.js';

/* ------------------------------------------------------------------ Bug Sweeper: an original grid game */
export function openSweeper(wm) {
  const N = 9, BUGS = 10;
  let best = +localStorage.getItem('ks-sweeper-best') || 0;
  const el = wm.open({ id: 'sweeper', ico: 'bug', title: 'Bug Sweeper', x: 190, y: 30, w: 240, h: 'auto',
    menus: [['Game', () => [['New game', () => reset()], ['Close', () => wm.close('sweeper')]]], ['Help', () => [['How to play', () => { note.textContent = 'Open every square without a bug. A number says how many bugs touch it. Right-click or long-press flags one.'; }]]]],
    body: `<div class="ks-sweep"><div class="ks-hud ks-sunk"><span class="ks-seg" data-left>010</span><button class="ks-b ks-face" type="button" data-new aria-label="New game">${icon('coffee')}</button><span class="ks-seg" data-time>000</span></div>
      <div class="ks-grid ks-sunk" role="grid" aria-label="Bug Sweeper board"></div><span class="ks-note" aria-live="polite">${best ? `Best: ${best} s` : 'Right-click or long-press flags a bug'}</span></div>` });
  const grid = el.querySelector('.ks-grid'), note = el.querySelector('.ks-note'), left = el.querySelector('[data-left]'), time = el.querySelector('[data-time]');
  let g;
  const nb = i => { const x = i % N, yy = Math.floor(i / N), r = []; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const X = x + dx, Y = yy + dy; if ((dx || dy) && X >= 0 && X < N && Y >= 0 && Y < N) r.push(Y * N + X); } return r; };
  const cellEl = i => grid.children[i];
  function reset() {
    clearInterval(g?.t);
    g = { cells: Array.from({ length: N * N }, () => ({ bug: false, open: false, flag: false, n: 0 })), started: false, over: false, time: 0, t: 0, left: BUGS };
    grid.innerHTML = g.cells.map((_, i) => `<button class="ks-cell" type="button" data-c="${i}" aria-label="Row ${Math.floor(i / N) + 1}, column ${i % N + 1}"></button>`).join('');
    left.textContent = String(BUGS).padStart(3, '0'); time.textContent = '000';
  }
  function seed(safe) {
    const keep = new Set([safe, ...nb(safe)]); let k = 0;
    while (k < BUGS) { const i = Math.floor(Math.random() * N * N); if (!keep.has(i) && !g.cells[i].bug) { g.cells[i].bug = true; k++; } }
    g.cells.forEach((c, i) => { c.n = nb(i).filter(j => g.cells[j].bug).length; });
    g.started = true;
    g.t = setInterval(() => { if (!el.isConnected) return clearInterval(g.t); g.time = Math.min(999, g.time + 1); time.textContent = String(g.time).padStart(3, '0'); }, 1000);
  }
  function reveal(i) {
    const c = g.cells[i], b = cellEl(i); if (c.open || c.flag) return;
    c.open = true; b.classList.add('open'); b.setAttribute('aria-disabled', 'true');
    if (c.bug) return;
    if (c.n) { b.textContent = c.n; b.classList.add(`n${c.n}`); } else nb(i).forEach(reveal);
  }
  function flag(i) {
    const c = g.cells[i]; if (g.over || c.open) return;
    c.flag = !c.flag; cellEl(i).innerHTML = c.flag ? icon('flag') : ''; g.left += c.flag ? -1 : 1;
    left.textContent = String(g.left).padStart(3, '0'); sfx.key();
  }
  function hit(i) {
    if (g.over) return; const c = g.cells[i];
    if (!g.started) seed(i);
    if (c.flag || c.open) return;
    if (c.bug) {
      g.over = true; clearInterval(g.t); sfx.boom();
      g.cells.forEach((d, j) => { if (d.bug) { const b = cellEl(j); b.innerHTML = icon('bug'); b.classList.add('open'); if (j === i) b.classList.add('boom'); } });
      note.textContent = 'A bug got into production.'; return;
    }
    sfx.key(); reveal(i);
    if (g.cells.filter(d => !d.open).length === BUGS) {
      g.over = true; clearInterval(g.t); sfx.ding();
      const record = !best || g.time < best;
      if (record) { best = g.time; try { localStorage.setItem('ks-sweeper-best', best); } catch {} }
      note.textContent = `All bugs found in ${g.time} s.${record ? ' New best!' : ''} Ship it.`;
    }
  }
  let press = 0, pressed = false;
  grid.addEventListener('pointerdown', e => { const c = e.target.closest('[data-c]'); if (!c || e.button) return; pressed = false; press = setTimeout(() => { pressed = true; flag(+c.dataset.c); }, 450); });
  grid.addEventListener('pointerup', () => clearTimeout(press));
  grid.addEventListener('click', e => { const c = e.target.closest('[data-c]'); if (!c || pressed) return; e.shiftKey ? flag(+c.dataset.c) : hit(+c.dataset.c); });
  grid.addEventListener('contextmenu', e => { const c = e.target.closest('[data-c]'); if (c) { e.preventDefault(); clearTimeout(press); if (!pressed) flag(+c.dataset.c); pressed = false; } });
  el.querySelector('[data-new]').addEventListener('click', reset);
  reset();
}

/* ------------------------------------------------------------------ Web 1.0: a personal homepage from 1999 */
export function openHomepage(wm) {
  const H = DESKTOP.homepage;
  // an honest odometer: days since the turn of the millennium
  const visitor = String(Math.floor((Date.now() - Date.UTC(2000, 0, 1)) / 864e5)).padStart(6, '0');
  const el = wm.open({ id: 'homepage', ico: 'globe', title: 'Kalin’s Homepage - KS Navigator', x: 34, y: 8, w: 572, h: 424,
    body: `<div class="ks-addr"><span>Location:</span><span class="ks-sunk">http://members.ks-online.net/~kalin/index.htm</span></div>
    <div class="ks-web1 ks-sunk" tabindex="0">
      <h1>${esc(H.title)}</h1>
      <div class="ks-marq"><span>${esc(H.marquee)}</span></div>
      <div class="ks-uc" aria-hidden="true"></div>
      <p><b>This page is UNDER CONSTRUCTION</b> (since 1999)</p>
      <p>You are visitor number <span class="ks-odo">${[...visitor].map(d => `<b>${d}</b>`).join('')}</span><br><small>(days since Y2K did not end the world)</small></p>
      <table><tr><td><a href="${esc(PROFILE.github)}" target="_blank" rel="noopener">My code</a> <span class="ks-new">NEW!</span></td><td><a href="${esc(PROFILE.devto)}" target="_blank" rel="noopener">My writing</a></td><td><a href="${esc(PROFILE.linkedin)}" target="_blank" rel="noopener">My CV online</a></td></tr></table>
      <hr>
      <p><b>Guestbook</b><br>${esc(H.guestbook)}</p>
      <form class="ks-gb"><input name="n" placeholder="Your name" maxlength="60" aria-label="Your name" required><textarea name="m" rows="2" placeholder="Your message" maxlength="400" aria-label="Your message" required></textarea><button class="ks-b" type="submit">Sign the guestbook</button></form>
      <p class="ks-gbout" aria-live="polite"></p>
      <hr>
      <div class="ks-ring"><b>${esc(H.ring.name)}</b><br>${esc(H.ring.about)}
        <p class="ks-ringsite" aria-live="polite"></p>
        <button class="ks-b" type="button" data-ring="-1">&lt;&lt; Prev</button> <button class="ks-b" type="button" data-ring="0">Random</button> <button class="ks-b" type="button" data-ring="1">Next &gt;&gt;</button></div>
      <hr>
      <p><small>Made with Notepad. Best viewed with any browser. © ${esc(PROFILE.name)}</small></p>
    </div>`, status: '<span>Document: Done</span><span>Secure: no, it is 1999</span>' });
  const sites = H.ring.sites, stop = el.querySelector('.ks-ringsite');
  let at = 0;
  const showSite = () => { const [name, url, line] = sites[at]; stop.innerHTML = `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(name)}</a><br><small>${esc(line)} · site ${at + 1} of ${sites.length}</small>`; };
  showSite();
  el.querySelector('.ks-ring').addEventListener('click', e => {
    const b = e.target.closest('[data-ring]'); if (!b) return;
    const d = +b.dataset.ring || 1 + Math.floor(Math.random() * Math.max(1, sites.length - 1));      // random never lands on the same site
    at = (at + d + sites.length) % sites.length; sfx.click(); showSite();
  });
  el.querySelector('.ks-gb').addEventListener('submit', e => {
    e.preventDefault();
    const f = new FormData(e.target), name = String(f.get('n') || '').trim(), msg = String(f.get('m') || '').trim();
    if (!PROFILE.email) return;
    location.href = `mailto:${PROFILE.email}?subject=${encodeURIComponent(`Guestbook: ${name}`)}&body=${encodeURIComponent(`${msg}\n\n— ${name}`)}`;
    el.querySelector('.ks-gbout').textContent = 'Thanks! Your mail program should open with the entry ready to send.';
    sfx.ding();
  });
}

/* ------------------------------------------------------------------ CHANGES.LOG: this site's real git history */
let commits = null;
const repo = 'https://github.com/ddxkalin/ddxkalin.github.io';
export async function openChangelog(wm) {
  const el = wm.open({ id: 'changelog', ico: 'log', title: 'CHANGES.LOG - Notepad', x: 56, y: 36, w: 540, h: 362,
    menus: [['File', () => [['Open on GitHub', () => window.open(`${repo}/commits/master`, '_blank', 'noopener')], ['Close', () => wm.close('changelog')]]], ['View', () => [wm.larger()]], ['Help', () => [wm.about()]]],
    body: '<div class="ks-doc ks-sunk" tabindex="0"><h2>CHANGES.LOG · ddxkalin.github.io</h2><p class="dim">Reading the change history<span class="cursor"></span></p></div>',
    status: '<span>git log --oneline</span>' });
  const doc = el.querySelector('.ks-doc');
  try {
    commits ||= await fetch('https://api.github.com/repos/ddxkalin/ddxkalin.github.io/commits?per_page=30', { headers: { Accept: 'application/vnd.github+json' } })
      .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); });
    if (!el.isConnected) return;
    const fmt = d => { const t = new Date(d); return `${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}-${String(t.getFullYear()).slice(2)}`; };
    doc.innerHTML = `<h2>CHANGES.LOG · ddxkalin.github.io</h2><p class="dim">This site's own history, newest first.</p>
      ${commits.map(c => `<p><b>${fmt(c.commit.author.date)}</b> <a href="${esc(c.html_url)}" target="_blank" rel="noopener">${esc(c.sha.slice(0, 7))}</a> ${esc(c.commit.message.split('\n')[0])}</p>`).join('')}
      <p class="dim">Older entries: <a href="${repo}/commits/master" target="_blank" rel="noopener">github.com/ddxkalin/ddxkalin.github.io</a></p>`;
    el.querySelector('.ks-wstatus span').textContent = `${commits.length} entries`;
  } catch {
    if (!el.isConnected) return;
    doc.innerHTML = `<h2>CHANGES.LOG · ddxkalin.github.io</h2><p>Error reading drive C: the change log is on GitHub today.</p><p><a href="${repo}/commits/master" target="_blank" rel="noopener">Read the history on GitHub</a></p>`;
  }
}

/* ------------------------------------------------------------------ Trash */
export function openTrash(wm) {
  const el = wm.open({ id: 'trash', ico: 'trash', title: 'Trash', x: 150, y: 86, w: 390, h: 'auto',
    body: `<div class="ks-doc ks-sunk"><ul class="rows">${DESKTOP.trash.map(([f, s]) => `<li><span>${esc(f)}</span><span>${esc(s)}</span></li>`).join('')}</ul>
      <p><button class="ks-b" type="button" data-empty>Empty Trash</button></p><p class="dim" aria-live="polite" data-out></p></div>`,
    status: `<span>${DESKTOP.trash.length} objects</span>` });
  el.querySelector('[data-empty]').addEventListener('click', () => { sfx.ding(); el.querySelector('[data-out]').textContent = DESKTOP.trashEmpty; });
}
