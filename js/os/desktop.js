// KS/OS: the desktop that loads after the BIOS. Sections are icons; the address (#/section,
// #/projects/slug) decides which document window is open, so links, Back and Esc keep working.
// Extras (terminal, game, homepage, changelog, trash) are local windows that never touch the address.
import { PROFILE, SECTIONS, PROJECTS, GUIDE } from '../content.js';
import { sys, sfx, wait } from '../system.js';
import { icon } from './icons.js';
import { esc, blockHTML, projectMedia } from './blocks.js';
import { createTerminal } from './terminal.js';
import { openSweeper, openHomepage, openChangelog, openTrash } from './apps.js';

const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const TOOLS = [
  { id: 'terminal', ico: 'terminal', label: 'Terminal' },
  { id: 'sweeper', ico: 'bug', label: 'Bug Sweeper' },
  { id: 'homepage', ico: 'globe', label: 'Web 1.0' },
  { id: 'changelog', ico: 'log', label: 'CHANGES.LOG' },
  { id: 'trash', ico: 'trash', label: 'Trash' },
];
const MENU = '<span><u>F</u>ile</span><span><u>E</u>dit</span><span><u>S</u>earch</span><span><u>H</u>elp</span>';

// title-bar button glyphs, drawn on a 10 × 10 pixel grid so they stay sharp and centred
const glyph = d => `<svg viewBox="0 0 10 10" aria-hidden="true" shape-rendering="crispEdges"><path d="${d}"/></svg>`;
const GLYPH = {
  min: glyph('M1 7h6v2H1z'),
  max: glyph('M0 0h10v9H0zM1 2v6h8V2z'),
  close: glyph('M1 1h2v1h1v1h2V2h1V1h2v1H8v1H7v1H6v1h1v1h1v1h1v1H7V7H6V6H4v1H3v1H1V7h1V6h1V5h1V4H3V3H2V2H1z'),
};

export function createDesktop(screenEl, hooks) {
  const root = document.createElement('div');
  root.className = 'ks'; root.hidden = true;
  root.innerHTML = `
    <div class="ks-wall" aria-hidden="true">KS/OS<small>VERSION 1.0</small></div>
    <nav class="ks-icons" aria-label="Desktop">
      ${SECTIONS.map(s => `<a class="ks-ic" href="#/${s.slug}" data-slug="${s.slug}" title="${esc(s.title)}">${icon(s.desk.icon)}<span>${s.desk.label}</span></a>`).join('')}
      ${TOOLS.map(t => `<button class="ks-ic" type="button" data-app="${t.id}">${icon(t.ico)}<span>${t.label}</span></button>`).join('')}
    </nav>
    <div class="ks-wins"></div>
    <div class="ks-start" role="menu" aria-label="Boot menu" hidden></div>
    <div class="ks-bar">
      <button class="ks-b ks-bootbtn" type="button" aria-haspopup="menu" aria-expanded="false">${icon('ks')}Boot</button>
      <div class="ks-tasks"></div>
      <div class="ks-tray">
        <button type="button" data-tray="modem" title="Dial-Up: not connected" aria-label="Dial-Up status">${icon('net')}</button>
        <button type="button" data-tray="sound" title="Sound is off: click to turn it on" aria-pressed="false" aria-label="Sound">${icon('mute')}</button>
        <button type="button" data-act="dock" data-tray="zoom" title="Zoom in" aria-label="Zoom in on the monitor" hidden>${icon('zoom')}</button>
        <span class="ks-clock"></span>
      </div>
    </div>
    <canvas class="ks-saver" aria-hidden="true"></canvas>
    <div class="ks-overlay" hidden></div>`;
  screenEl.append(root);
  const $ = s => root.querySelector(s), $$ = s => [...root.querySelectorAll(s)];
  const wins = $('.ks-wins'), tasks = $('.ks-tasks'), start = $('.ks-start'), bootBtn = $('.ks-bootbtn'), overlay = $('.ks-overlay');
  $$('.ks-icons .ks-ic')[SECTIONS.length + TOOLS.length - 1].classList.add('ks-trash');

  /* -------------------------------------------------------------- window manager */
  const W = {};
  let zTop = 10, cascade = 0;
  const compact = () => root.clientWidth < 600;
  function focusWin(w) {
    $$('.ks-w').forEach(x => x.classList.toggle('focus', x === w));
    if (w) { w.classList.remove('min'); w.style.zIndex = ++zTop; }
    $$('.ks-tasks .ks-b').forEach(b => b.classList.toggle('on', !!w && b.dataset.w === w.dataset.id));
  }
  /** Open (or refresh) a window. Route windows pass onClose to change the address instead. */
  function open({ id, title, ico, w = 470, h = 330, x, y, body, menu = '', status = '', cls = '', modal = false, onClose = null }) {
    let el = W[id];
    if (!el) {
      el = document.createElement('section');
      el.className = `ks-w ${cls}`; el.dataset.id = id;
      el.setAttribute('role', modal ? 'alertdialog' : 'dialog');
      if (x == null) { x = 60 + (cascade % 6) * 22; y = 12 + (cascade % 6) * 16; cascade++; }
      const maxW = root.clientWidth || 640;
      Object.assign(el.style, { left: `${Math.max(0, Math.min(x, maxW - w))}px`, top: `${y}px`, width: `${Math.min(w, maxW)}px`, height: h === 'auto' ? 'auto' : `${h}px` });
      wins.append(el); W[id] = el;
      if (!modal) { const b = document.createElement('button'); b.className = 'ks-b'; b.type = 'button'; b.dataset.w = id; tasks.append(b); }
    }
    else if (el.dataset.kind !== title) {                 // the doc slot switching sections: take the new size
      const maxW = root.clientWidth || 640;
      Object.assign(el.style, { width: `${Math.min(w, maxW)}px`, height: h === 'auto' ? 'auto' : `${h}px` });
      if (x != null) Object.assign(el.style, { left: `${Math.max(0, Math.min(x, maxW - w))}px`, top: `${y}px` });
    }
    el.dataset.kind = title;
    el.classList.toggle('max', compact() && !modal);
    el.setAttribute('aria-label', title);
    el.onClose = onClose;
    el.innerHTML = `<div class="ks-wbar">${icon(ico)}<b>${esc(title)}</b>${modal ? '' : `<button class="ks-wb" type="button" data-w-act="min" aria-label="Minimise">${GLYPH.min}</button><button class="ks-wb" type="button" data-w-act="max" aria-label="Maximise">${GLYPH.max}</button>`}<button class="ks-wb" type="button" data-w-act="close" aria-label="Close">${GLYPH.close}</button></div>${menu ? `<div class="ks-wmenu">${menu}</div>` : ''}<div class="ks-wbody">${body}</div>${status ? `<div class="ks-wstatus">${status}</div>` : ''}`;
    const tb = tasks.querySelector(`[data-w="${id}"]`); if (tb) tb.innerHTML = `${icon(ico)}<span>${esc(title)}</span>`;
    focusWin(el);
    return el;
  }
  function close(id, user = false) {
    const el = W[id]; if (!el) return;
    if (user && el.onClose) return el.onClose();          // route windows: change the address, sync closes them
    el.remove(); delete W[id]; tasks.querySelector(`[data-w="${id}"]`)?.remove();
    el.dispatchEvent(new Event('closed'));
    const top = $$('.ks-w:not(.min)').sort((a, b) => b.style.zIndex - a.style.zIndex)[0];
    focusWin(top || null);
  }
  const busy = () => { screenEl.classList.add('is-busy'); setTimeout(() => screenEl.classList.remove('is-busy'), 380 * sys.spd); sfx.seek(); };

  wins.addEventListener('click', e => {
    const b = e.target.closest('[data-w-act]'); if (!b) return;
    const w = b.closest('.ks-w'), a = b.dataset.wAct;
    if (a === 'close') close(w.dataset.id, true);
    if (a === 'min') { w.classList.add('min'); w.classList.remove('focus'); tasks.querySelector(`[data-w="${w.dataset.id}"]`)?.classList.remove('on'); }
    if (a === 'max') w.classList.toggle('max');
  });
  wins.addEventListener('dblclick', e => { const bar = e.target.closest('.ks-wbar'); if (bar && !e.target.closest('button')) bar.parentElement.classList.toggle('max'); });
  wins.addEventListener('pointerdown', e => {
    const w = e.target.closest('.ks-w'); if (!w) return;
    if (!w.classList.contains('focus')) focusWin(w);
    const bar = e.target.closest('.ks-wbar'); if (!bar || e.target.closest('button') || w.classList.contains('max')) return;
    // the screen may be scaled and tilted in 3D: convert pointer movement back to screen pixels
    const r = screenEl.getBoundingClientRect(), sx = r.width / screenEl.offsetWidth || 1, sy = r.height / screenEl.offsetHeight || 1;
    const x0 = e.clientX, y0 = e.clientY, l0 = w.offsetLeft, t0 = w.offsetTop, maxX = root.clientWidth - 60, maxY = root.clientHeight - 60;
    bar.setPointerCapture(e.pointerId);
    const mv = ev => {
      w.style.left = `${Math.max(60 - w.offsetWidth, Math.min(maxX, l0 + (ev.clientX - x0) / sx))}px`;
      w.style.top = `${Math.max(0, Math.min(maxY, t0 + (ev.clientY - y0) / sy))}px`;
    };
    bar.addEventListener('pointermove', mv);
    bar.addEventListener('pointerup', () => bar.removeEventListener('pointermove', mv), { once: true });
  });
  tasks.addEventListener('click', e => {
    const b = e.target.closest('[data-w]'); if (!b) return; const w = W[b.dataset.w];
    if (w.classList.contains('focus') && !w.classList.contains('min')) { w.classList.add('min'); w.classList.remove('focus'); b.classList.remove('on'); }
    else focusWin(w);
  });

  /* -------------------------------------------------------------- route windows */
  const shown = { doc: undefined, proj: undefined };
  let askedA = false;
  const goHome = () => hooks.go('#/');
  function openDoc(s, fromUser) {
    if (s.slug === 'projects') return openExplorer(s);
    if (s.slug === 'contact') return openDialUp(s);
    if (s.slug === 'cv') return openDriveA(s, fromUser);
    if (s.view?.player) return openPlayer(s);
    const own = s.view ? { title: s.view.title, x: 64, y: 12, w: s.view.w, h: 'auto' } : { title: `${s.desk.file} - Notepad`, x: 84, y: 14, w: 462, h: 384, menu: MENU };
    open({ id: 'doc', ico: s.desk.icon, ...own, onClose: goHome,
      body: `<div class="ks-doc ks-sunk" tabindex="0"><h2 tabindex="-1">${esc(s.heading)}</h2>${s.blocks.map(blockHTML).join('')}</div>`,
      status: pager(s) });
  }
  const pager = s => `<span><button type="button" data-act="prev">◂ Prev</button> ${SECTIONS.indexOf(s) + 1} / ${SECTIONS.length} <button type="button" data-act="next">Next ▸</button></span>`;
  // Interests: a CD player. The display counts and moves on by itself; there is no audio.
  function openPlayer(s) {
    const list = s.blocks.find(b => b.tracks).tracks, two = n => String(n).padStart(2, '0');
    const el = open({ id: 'doc', ico: 'cd', title: 'CD Player', x: 84, y: 14, w: 420, h: 'auto', onClose: goHome,
      body: `<div class="ks-cd"><div class="ks-lcd ks-sunk"><h2 tabindex="-1">${esc(s.heading)}</h2><b data-cd="no"></b><span data-cd="time"></span><p data-cd="name"></p>
          <div class="ks-eq" aria-hidden="true">${Array.from({ length: 14 }, (_, i) => `<i style="animation-delay:${-(i * 7 % 10) / 10}s;animation-duration:${0.7 + (i * 5 % 6) / 10}s"></i>`).join('')}</div></div>
        <div class="ks-cdbtns"><button class="ks-b" type="button" data-cdb="-1" aria-label="Previous track">|◂◂</button><button class="ks-b" type="button" data-cdb="0"></button><button class="ks-b" type="button" data-cdb="1" aria-label="Next track">▸▸|</button></div>
        <ol class="ks-tracks ks-sunk">${list.map(([ico, t, d], i) => `<li><button type="button" data-track="${i}"><span class="n">${two(i + 1)}</span>${icon(ico)}<span><b>${esc(t)}</b><br><small>${esc(d)}</small></span></button></li>`).join('')}</ol></div>`,
      status: pager(s) });
    const cd = el.querySelector('.ks-cd'), part = k => cd.querySelector(`[data-cd="${k}"]`), pause = cd.querySelector('[data-cdb="0"]');
    let at = 0, sec = 0, playing = !still;
    const draw = () => {
      part('no').textContent = `[${two(at + 1)}]`; part('time').textContent = `00:${two(sec)}`; part('name').textContent = list[at][1];
      pause.textContent = playing ? 'Pause' : 'Play'; cd.classList.toggle('paused', !playing);
      cd.querySelectorAll('[data-track]').forEach((b, i) => b.setAttribute('aria-current', String(i === at)));
    };
    const pick = i => { at = (i + list.length) % list.length; sec = 0; draw(); };
    cd.addEventListener('click', e => {
      const t = e.target.closest('[data-track]'), b = e.target.closest('[data-cdb]'); if (!t && !b) return;
      sfx.click();
      if (t) pick(+t.dataset.track); else if (+b.dataset.cdb) pick(at + +b.dataset.cdb); else { playing = !playing; draw(); }
    });
    draw();
    const tick = setInterval(() => { if (!cd.isConnected) return clearInterval(tick); if (!playing) return; if (++sec > 20) pick(at + 1); else draw(); }, 1000);
  }
  function openExplorer(s) {
    open({ id: 'doc', ico: 'folder', title: 'C:\\PROJECTS', x: 70, y: 18, w: 500, h: 360, menu: MENU.replace('<u>S</u>earch', '<u>V</u>iew'), onClose: goHome,
      body: `<div class="ks-explorer ks-sunk"><h2 class="ks-sr" tabindex="-1">${esc(s.heading)}</h2>${PROJECTS.map(p => `<a class="ks-ic" href="#/projects/${p.slug}">${icon('folder')}<span>${esc(p.name)}</span></a>`).join('')}</div>`,
      status: `<span>${PROJECTS.length} object(s)</span><span>Open a folder to see the product</span>` });
  }
  function openProject(p) {
    const i = PROJECTS.indexOf(p);
    const facts = [p.role, p.status].filter(Boolean).map(esc).join(' · ');
    const btns = `${p.url ? `<a class="ks-btn" href="${esc(p.url)}" target="_blank" rel="noopener">${esc(p.urlLabel || 'Open live site')}</a>` : ''}${(p.links || []).map(([l, h]) => `<a class="ks-btn" href="${esc(h)}" target="_blank" rel="noopener">${esc(l)}</a>`).join('')}`;
    open({ id: 'proj', ico: 'globe', title: `${p.name} - KS Navigator`, x: 22, y: 6, w: 596, h: 436, onClose: () => hooks.go('#/projects'),
      menu: '<button class="ks-b" type="button" data-act="prev" aria-label="Previous project">◂ Back</button><button class="ks-b" type="button" data-act="next" aria-label="Next project">Forward ▸</button>',
      body: `<div class="ks-addr"><span>Location:</span><span class="ks-sunk">${p.url ? esc(p.url) : `C:\\PROJECTS\\${esc(p.slug.toUpperCase())}`}</span></div>
        <div class="ks-page ks-sunk">${projectMedia(p)}</div>
        <div class="ks-doc ks-sunk ks-readme" tabindex="0" aria-label="About ${esc(p.name)}">
          <h2 tabindex="-1">${esc(p.name)}</h2>${facts ? `<p class="dim">${facts}</p>` : ''}${btns ? `<p class="ks-links">${btns}</p>` : ''}
          ${p.install ? `<p><code class="ks-install">$ ${esc(p.install)}</code></p>` : ''}
          <p class="lead">${esc(p.summary || 'Description to be added.')}</p>${p.about ? `<p>${esc(p.about)}</p>` : ''}
          ${p.did?.length ? `<h3>What I did</h3><ul>${p.did.map(d => `<li>${esc(d)}</li>`).join('')}</ul>` : ''}
          ${p.stack?.length ? `<h3>Stack</h3><p class="ks-tags">${p.stack.map(t => `<span>${esc(t)}</span>`).join('')}</p>` : ''}
        </div>`,
      status: `<span>Document: Done</span><span>${i + 1} / ${PROJECTS.length}</span>` }).querySelector('video')?.play?.().catch(() => {});
  }

  // Contact: the modem dials before the links appear
  let dialing = 0;
  async function openDialUp(s) {
    const me = ++dialing;
    const ML = ['HS', 'AA', 'CD', 'OH', 'RD', 'SD', 'TR', 'MR'];
    const el = open({ id: 'doc', ico: 'modem', title: 'Dial-Up Networking - KALIN', x: 104, y: 26, w: 432, h: 'auto', onClose: goHome,
      body: `<div class="ks-doc ks-sunk"><h2 class="ks-sr" tabindex="-1">${esc(s.heading)}</h2><div class="ks-modem">${ML.map(l => `<span><i data-l="${l}"></i>${l}</span>`).join('')}</div>
        <p class="ks-dial">ATDT KALIN<span class="cursor"></span></p><div class="ks-dialout" hidden>${s.blocks.slice(1).map(blockHTML).join('')}</div></div>`,
      status: '<span class="ks-dialst">Dialing...</span><span>COM2</span>' });
    el.addEventListener('closed', () => { if (dialing === me) sys.emit('modem', false); });
    sys.emit('modem', true); sfx.handshake();
    const leds = setInterval(() => {
      if (!el.isConnected) return clearInterval(leds);
      el.querySelectorAll('[data-l]').forEach(i => i.classList.toggle('on', ['HS', 'OH', 'TR', 'MR'].includes(i.dataset.l)
        || (['CD', 'AA'].includes(i.dataset.l) && el.classList.contains('up')) || (['SD', 'RD'].includes(i.dataset.l) && Math.random() > 0.45)));
    }, 90 * sys.spd);
    for (const [st, big] of [['Dialing...', 'ATDT KALIN'], ['Verifying user name and password...', 'Handshaking'], ['Logging on to network...', 'CONNECT 56000']]) {
      if (dialing !== me || !el.isConnected) return;
      el.querySelector('.ks-dialst').textContent = st; el.querySelector('.ks-dial').innerHTML = `${big}<span class="cursor"></span>`;
      await wait(still ? 0 : 850);
    }
    if (dialing !== me || !el.isConnected) return;
    el.classList.add('up');
    el.querySelector('.ks-dialst').textContent = 'Connected at 56,000 bps';
    el.querySelector('.ks-dial').textContent = s.blocks[0]?.p || 'CONNECT 56000';
    el.querySelector('.ks-dialout').hidden = false;
  }

  // CV: drive A: is not ready the first time you open it from the desktop
  function openDriveA(s, fromUser) {
    const show = note => open({ id: 'doc', ico: 'floppy', title: 'A:\\', x: 140, y: 60, w: 360, h: 'auto', onClose: goHome,
      body: `<div class="ks-doc ks-sunk">${note ? `<p class="dim">${note}</p>` : ''}<h2 tabindex="-1">${esc(s.heading)}</h2>${s.blocks.map(blockHTML).join('')}</div>`,
      status: '<span>1 object · 1.44 MB disk</span>' });
    if (!fromUser || askedA) return show();
    askedA = true; sfx.seek(); setTimeout(sfx.ding, 300 * sys.spd);
    const d = open({ id: 'drivea', ico: 'floppy', title: 'Drive A:', x: 150, y: 140, w: 340, h: 'auto', cls: 'ks-dlg', modal: true, onClose: goHome,
      body: `<div class="ks-msg">${icon('warn')}<p>Not ready reading drive A:<br>The CV disk is half out of the drive.</p></div>
        <div class="ks-row"><button class="ks-b" type="button" data-a="abort">Abort</button><button class="ks-b" type="button" data-a="retry">Retry</button><button class="ks-b" type="button" data-a="fail">Fail</button></div>` });
    d.addEventListener('click', e => {
      const a = e.target.closest('[data-a]')?.dataset.a; if (!a) return;
      close('drivea');
      if (a === 'abort') return goHome();
      sfx.seek(); show(a === 'fail' ? 'Drive A: failed successfully. Pushed the disk in anyway.' : '');
    });
    setTimeout(() => d.querySelector('[data-a="retry"]')?.focus(), 30);
  }

  /* -------------------------------------------------------------- local apps */
  const wm = { open, close, focusWin, W, busy, root };
  let term = null;
  function openApp(id) {
    closeStart(); busy();
    if (id === 'terminal') {
      if (W.term) return focusWin(W.term);
      const el = open({ id: 'term', ico: 'terminal', title: 'MS-KS Prompt', x: 40, y: 22, w: 556, h: 362, body: '<div class="ks-term ks-sunk"></div>' });
      term = createTerminal(el.querySelector('.ks-term'), { go: hooks.go, open: openApp, close: () => close('term'), degauss, shutdown, reboot: hooks.reboot, classic: hooks.classic });
      el.addEventListener('closed', () => { term = null; });
      return;
    }
    if (id === 'sweeper') return openSweeper(wm);
    if (id === 'homepage') return openHomepage(wm);
    if (id === 'changelog') return openChangelog(wm);
    if (id === 'trash') return openTrash(wm);
    if (id === 'saver') return startSaver(true);
    if (id === 'bios') return hooks.classic();
    if (id === 'shutdown') return shutdown();
  }
  root.addEventListener('click', e => {
    const app = e.target.closest('[data-app]');
    if (app) { e.preventDefault(); return openApp(app.dataset.app); }
    const ic = e.target.closest('.ks-ic');
    if (ic) { $$('.ks-icons .ks-ic').forEach(x => x.classList.toggle('sel', x === ic)); if (ic.matches('a')) busy(); }
    if (!e.target.closest('.ks-start, .ks-bootbtn')) closeStart();
  });
  // arrow keys move between desktop icons (6 per column)
  $('.ks-icons').addEventListener('keydown', e => {
    const all = $$('.ks-icons .ks-ic'), i = all.indexOf(document.activeElement);
    const step = { ArrowDown: 1, ArrowUp: -1, ArrowRight: 6, ArrowLeft: -6 }[e.key];
    if (step && i >= 0) { e.preventDefault(); all[Math.max(0, Math.min(all.length - 1, i + step))].focus(); }
  });

  /* -------------------------------------------------------------- Boot menu */
  function renderStart() {
    start.innerHTML = `<div class="ks-band"><b>KS</b>/OS 1.0${sys.cheat ? ' · +30 lives' : ''}</div><ul>
      <li><button class="ks-mi" type="button" role="menuitem" data-sub>${icon('folder')}Sections<i>▸</i></button>
        <div class="ks-sub" hidden><ul>${SECTIONS.map(s => `<li><a class="ks-mi" role="menuitem" href="#/${s.slug}">${icon(s.desk.icon)}${esc(s.title)}</a></li>`).join('')}</ul></div></li>
      <li><button class="ks-mi" type="button" role="menuitem" data-sub>${icon('chip')}Programs<i>▸</i></button>
        <div class="ks-sub" hidden><ul>${TOOLS.map(t => `<li><button class="ks-mi" type="button" role="menuitem" data-app="${t.id}">${icon(t.ico)}${t.label}</button></li>`).join('')}
          <li><button class="ks-mi" type="button" role="menuitem" data-app="saver">${icon('saver')}Screen saver</button></li></ul></div></li>
      <li><button class="ks-mi" type="button" role="menuitem" data-app="terminal">${icon('terminal')}Terminal</button></li>
      <li><a class="ks-mi" role="menuitem" href="${esc(PROFILE.cv)}" download>${icon('floppy')}Download CV</a></li>
      <li class="ks-sep" role="separator"></li>
      <li><button class="ks-mi" type="button" role="menuitem" data-app="bios">${icon('chip')}BIOS setup (classic menu)</button></li>
      <li><button class="ks-mi" type="button" role="menuitem" data-app="shutdown">${icon('bolt')}Shut down...</button></li></ul>`;
  }
  function closeStart() { start.hidden = true; bootBtn.classList.remove('on'); bootBtn.setAttribute('aria-expanded', 'false'); }
  bootBtn.addEventListener('click', e => {
    e.stopPropagation();
    if (!start.hidden) return closeStart();
    renderStart(); start.hidden = false; bootBtn.classList.add('on'); bootBtn.setAttribute('aria-expanded', 'true'); sfx.key();
    start.querySelector('.ks-mi').focus();
  });
  const openSub = mi => {
    start.querySelectorAll(':scope > ul > li > .ks-sub').forEach(s => { s.hidden = s.previousElementSibling !== mi; });
    start.querySelectorAll(':scope > ul > li > .ks-mi').forEach(m => m.classList.toggle('open', m === mi && mi.hasAttribute('data-sub')));
  };
  start.addEventListener('pointerover', e => { const mi = e.target.closest('.ks-mi'); if (mi && !mi.closest('.ks-sub')) openSub(mi.hasAttribute('data-sub') ? mi : null); });
  start.addEventListener('click', e => {
    const mi = e.target.closest('.ks-mi'); if (!mi) return;
    if (mi.hasAttribute('data-sub')) { e.stopPropagation(); openSub(mi); mi.nextElementSibling.querySelector('.ks-mi')?.focus(); return; }
    if (!mi.dataset.app) closeStart();
  });
  start.addEventListener('keydown', e => {
    const items = [...start.querySelectorAll('.ks-mi')].filter(m => m.offsetParent), i = items.indexOf(document.activeElement);
    if (e.key === 'ArrowDown') { e.preventDefault(); items[(i + 1) % items.length]?.focus(); }
    if (e.key === 'ArrowUp') { e.preventDefault(); items[(i - 1 + items.length) % items.length]?.focus(); }
    if (e.key === 'ArrowRight' && document.activeElement?.hasAttribute('data-sub')) { e.preventDefault(); document.activeElement.click(); }
  });

  /* -------------------------------------------------------------- tray */
  const tick = () => { $('.ks-clock').textContent = new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }); };
  tick(); setInterval(tick, 10000);
  const trayModem = $('[data-tray="modem"]'), traySound = $('[data-tray="sound"]');
  sys.on('modem', on => { trayModem.classList.toggle('act', on); trayModem.title = on ? 'Dial-Up: connected at 56,000 bps' : 'Dial-Up: not connected'; });
  const soundIcon = () => { traySound.innerHTML = icon(sys.sound ? 'speaker' : 'mute'); traySound.setAttribute('aria-pressed', String(sys.sound)); traySound.title = sys.sound ? 'Sound is on: click to mute' : 'Sound is off: click to turn it on'; };
  sys.on('sound', soundIcon);
  traySound.addEventListener('click', () => sys.setSound(!sys.sound));
  trayModem.addEventListener('click', () => hooks.go('#/contact'));
  sys.on('cheat', () => {
    if (root.hidden) return;
    open({ id: 'cheat', ico: 'info', title: 'Cheat enabled', x: 170, y: 150, w: 300, h: 'auto', cls: 'ks-dlg', modal: true,
      body: `<div class="ks-msg">${icon('info')}<p><b>+30 lives.</b><br>CPU overclocked to 300 MHz. The BIOS will remember.</p></div><div class="ks-row"><button class="ks-b" type="button" data-w-act="close">Sweet</button></div>` });
  });

  /* -------------------------------------------------------------- effects */
  function degauss() { screenEl.classList.remove('is-wobble'); void screenEl.offsetWidth; screenEl.classList.add('is-wobble'); sfx.thunk(); sys.emit('degauss'); }
  screenEl.addEventListener('animationend', e => { if (e.animationName === 'ks-degauss') screenEl.classList.remove('is-wobble'); });

  let overlayKind = null;
  function showOverlay(kind, html) {
    overlayKind = kind; overlay.className = `ks-overlay ks-${kind}`; overlay.innerHTML = html; overlay.hidden = false;
    screenEl.classList.add('is-overlay'); closeStart();
  }
  function panic() {
    if (root.hidden) return;
    sfx.ding();
    showOverlay('panic', `<p><span class="ks-inv">KS/OS</span></p><p>A fatal exception 0E has occurred at 0028:C0FFEE36 in VxD CAFFEINE(01). The CPU reached ${101 + Math.floor(Math.random() * 9)}°C.</p>
      <p>Cause: the developer ran out of coffee.</p><p>* Press any key to reboot.<br>* Unsaved work will be lost, as usual.</p><p>Press any key to continue <span class="cursor"></span></p>`);
  }
  function shutdown() {
    sfx.thunk();
    showOverlay('off', '<p>It’s now safe to turn off<br>your computer.</p><small>Press any key to start it again.</small>');
  }
  overlay.addEventListener('click', () => { if (overlayKind) hooks.reboot(); });

  /* screen saver: flying floppies after a minute of quiet */
  const saver = $('.ks-saver');
  let saverRaf = 0, idleT = 0, saving = false;
  const idle = () => { clearTimeout(idleT); if (!still) idleT = setTimeout(() => startSaver(), 60000); };
  ['pointermove', 'keydown', 'pointerdown', 'wheel', 'touchstart'].forEach(t => addEventListener(t, () => { if (!saving) idle(); }, { passive: true, capture: true }));
  function startSaver(manual) {
    if (still || saving || root.hidden || overlayKind || screenEl.classList.contains('is-off')) return;
    const r = screenEl.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return idle();
    saving = true; saver.classList.add('on'); screenEl.classList.add('is-overlay');
    const g = saver.getContext('2d'), Wd = saver.width = root.clientWidth, Ht = saver.height = root.clientHeight;
    const stars = Array.from({ length: 160 }, () => ({ x: Math.random() * Wd - Wd / 2, y: Math.random() * Ht - Ht / 2, z: Math.random() * Wd }));
    const cols = ['#1d4fd8', '#e3221b', '#222', '#d8cdb0', '#3ddc68'];
    const disks = Array.from({ length: 9 }, (_, i) => ({ x: Math.random() * Wd, y: Math.random() * Ht, v: 0.6 + Math.random() * 1.3, c: cols[i % 5], a: Math.random() * 6 }));
    g.fillStyle = '#000'; g.fillRect(0, 0, Wd, Ht);
    const frame = () => {
      g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, 0, Wd, Ht);
      for (const s of stars) { s.z -= 4 / sys.spd; if (s.z < 1) s.z = Wd; const k = 160 / s.z, sz = k > 1.4 ? 2 : 1; g.fillStyle = '#fff'; g.fillRect(Wd / 2 + s.x * k, Ht / 2 + s.y * k, sz, sz); }
      for (const d of disks) {
        d.x -= d.v * 1.6 / sys.spd; d.y += d.v / sys.spd; d.a += 0.012;
        if (d.x < -40) d.x = Wd + 40; if (d.y > Ht + 40) d.y = -40;
        g.save(); g.translate(d.x, d.y); g.rotate(Math.sin(d.a) * 0.35);
        g.fillStyle = d.c; g.fillRect(-18, -18, 36, 36); g.fillStyle = '#c0c4c8'; g.fillRect(-9, -18, 18, 11); g.fillStyle = d.c; g.fillRect(1, -16, 4, 7);
        g.fillStyle = '#f4f0e2'; g.fillRect(-13, 2, 26, 14); g.fillStyle = '#d14b3c'; g.fillRect(-11, 13, 22, 1.5); g.restore();
      }
      g.fillStyle = 'rgba(255,255,85,.85)'; g.font = '22px VT323, monospace'; g.fillText('KS/OS · move the mouse to wake me up', 14, Ht - 14);
      saverRaf = requestAnimationFrame(frame);
    };
    frame();
    const stop = () => {
      cancelAnimationFrame(saverRaf); saving = false; saver.classList.remove('on'); if (!overlayKind) screenEl.classList.remove('is-overlay');
      ['pointermove', 'keydown', 'pointerdown', 'touchstart'].forEach(t => removeEventListener(t, stop, true)); idle();
    };
    setTimeout(() => ['pointermove', 'keydown', 'pointerdown', 'touchstart'].forEach(t => addEventListener(t, stop, true)), manual ? 700 : 100);
  }

  /* -------------------------------------------------------------- public */
  return {
    el: root,
    show(on) { root.hidden = !on; if (on) idle(); },
    /** Match the windows to the address. fromUser: false on the first render (deep links skip the drive A: joke). */
    sync(route, { docked = false, dockable = false, fromUser = true } = {}) {
      const tray = $('[data-tray="zoom"]'); tray.hidden = !dockable; tray.title = docked ? 'Zoom out' : 'Zoom in';
      tray.setAttribute('aria-label', docked ? 'Zoom out from the monitor' : 'Zoom in on the monitor');
      $$('.ks-icons [data-slug]').forEach(a => a.classList.toggle('sel', a.dataset.slug === route.section?.slug));
      const doc = route.section?.slug || null, proj = route.project?.slug || null;
      if (doc !== shown.doc) {
        shown.doc = doc;
        if (W.drivea) close('drivea');
        if (doc) openDoc(route.section, fromUser); else close('doc');
      }
      if (proj !== shown.proj) { shown.proj = proj; if (proj) openProject(route.project); else close('proj'); }
      else if (proj && W.doc && W.proj) focusWin(W.proj);
    },
    /** Esc and friends. Returns true when the desktop handled the key. */
    key(e) {
      if (root.hidden) return false;
      if (overlayKind) { hooks.reboot(); return true; }
      if (e.key !== 'Escape') return false;
      if (!start.hidden) { closeStart(); bootBtn.focus(); return true; }
      const top = $$('.ks-w:not(.min)').sort((a, b) => b.style.zIndex - a.style.zIndex)[0];
      if (top && !top.onClose) { close(top.dataset.id); return true; }
      return false;
    },
    focus() {
      const top = $$('.ks-w:not(.min)').sort((a, b) => b.style.zIndex - a.style.zIndex)[0];
      (top?.querySelector('h2[tabindex]') || top?.querySelector('input, button') || $('.ks-ic'))?.focus({ preventScroll: true });
    },
    reset() {
      Object.keys(W).forEach(id => { W[id].remove(); delete W[id]; });
      tasks.innerHTML = ''; closeStart(); cascade = 0; shown.doc = shown.proj = undefined; dialing++;
      overlay.hidden = true; overlayKind = null; screenEl.classList.remove('is-overlay'); sys.emit('modem', false);
    },
    panic, degauss, shutdown, openApp,
    get guideLine() { return GUIDE.desktop; },
  };
}
