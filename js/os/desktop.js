// KS/OS: the desktop that loads after the BIOS. Sections are icons; the address (#/section,
// #/projects/slug) decides which document window is open, so links, Back and Esc keep working.
// Extras (terminal, game, homepage, changelog, trash) are local windows that never touch the address.
import { PROFILE, SECTIONS, PROJECTS, GUIDE } from '../content.js';
import { sys, sfx, wait } from '../system.js';
import { icon } from './icons.js';
import { esc, blockHTML, projectMedia, sectionText } from './blocks.js';
import { VIEWS, choose } from './views.js';
import { openFind, openMyPC, openPrograms, openDisplay, openAboutOS } from './tools.js';
import { createTerminal } from './terminal.js';
import { openSweeper, openHomepage, openChangelog, openTrash } from './apps.js';

const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
// what sits on the desktop besides the sections, and what the Programs folder holds
const EXTRAS = [
  { id: 'mypc', ico: 'tower', label: 'My PC' },
  { id: 'programs', ico: 'folder', label: 'Programs' },
  { id: 'trash', ico: 'trash', label: 'Trash' },
];
const TOOLS = [
  { id: 'terminal', ico: 'terminal', label: 'Terminal' },
  { id: 'sweeper', ico: 'bug', label: 'Bug Sweeper' },
  { id: 'homepage', ico: 'globe', label: 'Web 1.0' },
  { id: 'changelog', ico: 'log', label: 'CHANGES.LOG' },
  { id: 'saver', ico: 'saver', label: 'Screen saver' },
  { id: 'bios', ico: 'chip', label: 'BIOS setup' },
];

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
      ${EXTRAS.map(t => `<button class="ks-ic" type="button" data-app="${t.id}">${icon(t.ico)}<span>${t.label}</span></button>`).join('')}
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

  /* -------------------------------------------------------------- window manager */
  const W = {};
  let zTop = 10, cascade = 0;
  const compact = () => root.clientWidth < 600;
  function focusWin(w) {
    $$('.ks-w').forEach(x => x.classList.toggle('focus', x === w));
    if (w) { w.classList.remove('min'); w.style.zIndex = ++zTop; }
    arrange();
    $$('.ks-tasks .ks-b').forEach(b => b.classList.toggle('on', !!w && b.dataset.w === w.dataset.id));
  }
  /** Open (or refresh) a window. Route windows pass onClose to change the address instead. */
  function open({ id, title, ico, w = 470, h = 330, x, y, body, menu = '', menus = null, status = '', cls = '', modal = false, onClose = null }) {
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
    el.onClose = onClose; el.menus = menus;
    if (menus) menu = menus.map(([name], i) => `<span class="ks-m"><button type="button" data-menu="${i}" aria-haspopup="menu" aria-expanded="false"><u>${name[0]}</u>${name.slice(1)}</button></span>`).join('');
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
    arrange();
  });
  wins.addEventListener('dblclick', e => { const bar = e.target.closest('.ks-wbar'); if (bar && !e.target.closest('button')) { bar.parentElement.classList.toggle('max'); arrange(); } });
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
    bar.addEventListener('pointerup', () => { bar.removeEventListener('pointermove', mv); arrange(); }, { once: true });
  });
  tasks.addEventListener('click', e => {
    const b = e.target.closest('[data-w]'); if (!b) return; const w = W[b.dataset.w];
    if (w.classList.contains('focus') && !w.classList.contains('min')) { w.classList.add('min'); w.classList.remove('focus'); b.classList.remove('on'); arrange(); }
    else focusWin(w);
  });

  // Floppy stands in the bottom-right corner; when a window needs that corner he waits on the taskbar
  function arrange() {
    const W0 = root.clientWidth, H0 = root.clientHeight;
    const covered = $$('.ks-w:not(.min)').some(w => w.offsetLeft + w.offsetWidth > W0 - 100 && w.offsetTop + w.offsetHeight > H0 - 116);
    screenEl.classList.toggle('guide-parked', covered);
    if (covered) screenEl.style.setProperty('--tray', `${$('.ks-tray').offsetWidth + 8}px`);
  }
  new ResizeObserver(arrange).observe(root);

  /* lists with details: a click shows the matching pane, and so does pointing where a click opens something */
  wins.addEventListener('click', e => { const b = e.target.closest('[data-pick] [data-i]'); if (b) { choose(b.closest('[data-pick]'), b.dataset.i); if (b.matches('button')) sfx.click(); } });
  const peek = e => { const b = e.target.closest('[data-hover] [data-i]'); if (b && b.getAttribute('aria-current') !== 'true') choose(b.closest('[data-pick]'), b.dataset.i); };
  wins.addEventListener('pointerover', peek);
  wins.addEventListener('focusin', peek);
  wins.addEventListener('keydown', e => {
    const at = e.target.closest('.v-row, .v-tab, summary'), d = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (!at || !d) return;
    const all = [...at.closest('.v').querySelectorAll('.v-row, .v-tab, summary')].filter(x => x.offsetParent), next = all[all.indexOf(at) + d];
    e.preventDefault(); if (next) { next.focus(); if (next.matches('[data-pick] button[data-i]')) choose(next.closest('[data-pick]'), next.dataset.i); }
  });

  /* window menus: [[name, () => [[label, action, ticked?], …]], …] */
  function closeMenus() { const d = $('.ks-drop'); if (!d) return false; d.previousElementSibling.setAttribute('aria-expanded', 'false'); d.remove(); return true; }
  function openMenu(b) {
    closeMenus();
    const items = b.closest('.ks-w').menus[b.dataset.menu][1](), drop = document.createElement('div');
    drop.className = 'ks-drop'; drop.setAttribute('role', 'menu');
    const ticks = items.some(i => i.length > 2);
    items.forEach(([label, run, on]) => {
      const m = document.createElement('button'); m.type = 'button'; m.setAttribute('role', ticks ? 'menuitemcheckbox' : 'menuitem');
      if (ticks) { m.setAttribute('aria-checked', String(!!on)); m.dataset.tick = on ? '✓' : ''; }
      m.append(label); m.addEventListener('click', e => { e.stopPropagation(); closeMenus(); sfx.click(); run(); });
      drop.append(m);
    });
    b.after(drop); b.setAttribute('aria-expanded', 'true'); drop.firstChild.focus({ preventScroll: true });
  }
  root.addEventListener('click', e => {
    const b = e.target.closest('[data-menu]'); if (!b) return closeMenus();
    if (b.getAttribute('aria-expanded') === 'true') closeMenus(); else openMenu(b);
  });
  wins.addEventListener('pointerover', e => { const b = e.target.closest('[data-menu]'), d = $('.ks-drop'); if (b && d && d.previousElementSibling !== b && b.closest('.ks-w') === d.closest('.ks-w')) openMenu(b); });
  wins.addEventListener('keydown', e => {
    const m = e.target.closest('.ks-drop button'), d = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (!m) return;
    if (d) { e.preventDefault(); const all = [...m.parentElement.children]; all[(all.indexOf(m) + d + all.length) % all.length].focus(); }
  });

  /* display settings, remembered between visits */
  const prefs = {
    now: { wall: sys.store.get('wall') || 'teal', saver: sys.store.get('saver') !== 'off', lines: sys.store.get('lines') !== 'off', big: sys.store.get('big') === 'on' },
    get: () => prefs.now,
    set(p) {
      Object.assign(prefs.now, p); const { wall, saver, lines, big } = prefs.now;
      root.dataset.wall = wall; root.classList.toggle('ks-big', big); screenEl.classList.toggle('no-lines', !lines);
      sys.store.set('wall', wall); sys.store.set('saver', saver ? 'on' : 'off'); sys.store.set('lines', lines ? 'on' : 'off'); sys.store.set('big', big ? 'on' : 'off');
    },
  };
  prefs.set({});

  /* -------------------------------------------------------------- route windows */
  const shown = { doc: undefined, proj: undefined };
  const goHome = () => hooks.go('#/');
  let plain = false;                 // View → Plain text: every section as a Notepad file
  let want = null;                   // Find asked for one entry: { slug, i }
  const LARGER = () => ['Larger text', () => prefs.set({ big: !prefs.now.big }), prefs.now.big];
  const sectionMenus = s => [
    ['File', () => [['Save as text', () => saveText(s)], ['Print', () => printText(s)], ['Close', goHome]]],
    ['View', () => [['Normal', () => setPlain(s, false), !plain], ['Plain text', () => setPlain(s, true), plain], LARGER()]],
    ['Help', () => [['Ask Floppy', hooks.askGuide], ['About KS/OS', () => openAboutOS(wm)]]],
  ];
  const asText = s => `${PROFILE.name} - ${s.title}\n${s.heading}\n\n${sectionText(s).trim()}\n`;
  function setPlain(s, on) { if (plain !== on) { plain = on; openDoc(s); } }
  function saveText(s) {
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([asText(s)], { type: 'text/plain' })); a.download = `${s.slug}.txt`;
    a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }
  function printText(s) {
    const f = document.createElement('iframe'); f.hidden = true;
    f.srcdoc = `<title>${esc(PROFILE.name)} - ${esc(s.title)}</title><pre style="white-space:pre-wrap;font:12pt/1.45 Courier New,monospace">${esc(asText(s))}</pre>`;
    f.onload = () => { f.contentWindow.onafterprint = () => f.remove(); f.contentWindow.print(); };
    document.body.append(f);
  }
  const pager = s => `<span><button type="button" data-act="prev">◂ Prev</button> ${SECTIONS.indexOf(s) + 1} / ${SECTIONS.length} <button type="button" data-act="next">Next ▸</button></span>`;
  function openDoc(s) {
    if (dialing) { dialing++; W.doc?.classList.remove('up'); sys.emit('modem', false); }     // leaving Contact hangs up, even mid-dial
    const base = { id: 'doc', ico: s.desk.icon, menus: sectionMenus(s), onClose: goHome };
    if (plain) return open({ ...base, title: `${s.desk.file} - Notepad`, x: 60, y: 14, w: 520, h: 410, status: pager(s),
      body: `<div class="ks-doc ks-sunk" tabindex="0"><h2 tabindex="-1">${esc(s.heading)}</h2><pre class="v-plain">${esc(sectionText(s).trim())}</pre></div>` });
    if (s.slug === 'contact') return openDialUp(s, base);
    const v = VIEWS[s.slug]?.(s) || { title: s.view.title, x: 64, y: 4, w: s.view.w, h: 'auto',
      body: `<div class="ks-doc ks-sunk" tabindex="0"><h2 tabindex="-1">${esc(s.heading)}</h2>${s.blocks.map(blockHTML).join('')}</div>` };
    const el = open({ ...base, ...v, status: `${pager(s)}${v.status ? `<span>${v.status}</span>` : ''}` });
    if (want?.slug === s.slug) showWanted(el);
  }
  function showWanted(el) {
    const box = el.querySelector('[data-pick]'), i = want.i; want = null;
    if (box && i != null) choose(box, i)?.scrollIntoView({ block: 'nearest' });
  }
  /** Go to an address and select one entry in the window that opens there (used by Find). */
  function jump(hash, i) {
    const slug = hash.split('/')[1]; want = { slug, i };
    hooks.go(hash);                  // sync() below selects the entry, also when that window is already open
  }
  function openProject(p) {
    const i = PROJECTS.indexOf(p);
    const facts = [p.role, p.status].filter(Boolean).map(esc).join(' · ');
    const btns = `${p.url ? `<a class="ks-btn" href="${esc(p.url)}" target="_blank" rel="noopener">${esc(p.urlLabel || 'Open live site')}</a>` : ''}${(p.links || []).map(([l, h]) => `<a class="ks-btn" href="${esc(h)}" target="_blank" rel="noopener">${esc(l)}</a>`).join('')}`;
    const el = open({ id: 'proj', ico: 'globe', title: `${p.name} - KS Navigator`, x: 22, y: 6, w: 596, h: 436, onClose: () => hooks.go('#/projects'),
      menu: '<button class="ks-b" type="button" data-act="prev" aria-label="Previous project">◂ Back</button><button class="ks-b" type="button" data-act="next" aria-label="Next project">Forward ▸</button>',
      body: `<div class="ks-addr"><span>Location:</span><span class="ks-sunk">${p.url ? esc(p.url) : `C:\\PROJECTS\\${esc(p.slug.toUpperCase())}`}</span></div>
        <div class="ks-view ks-sunk" tabindex="0" aria-label="About ${esc(p.name)}"><div class="ks-page">${projectMedia(p)}</div>
        <div class="ks-doc ks-readme">
          <div class="ks-top"><h2 tabindex="-1">${esc(p.name)}</h2>${btns ? `<p class="ks-links">${btns}</p>` : ''}</div>${facts ? `<p class="dim">${facts}</p>` : ''}
          ${p.install ? `<p><code class="ks-install">$ ${esc(p.install)}</code></p>` : ''}
          <p class="lead">${esc(p.summary || 'Description to be added.')}</p>${p.about ? `<p>${esc(p.about)}</p>` : ''}
          ${p.did?.length ? `<h3>What I did</h3><ul>${p.did.map(d => `<li>${esc(d)}</li>`).join('')}</ul>` : ''}
          ${p.stack?.length ? `<h3>Stack</h3><p class="ks-tags">${p.stack.map(t => `<span>${esc(t)}</span>`).join('')}</p>` : ''}
        </div></div>`,
      status: `<span>Document: Done</span><span>${i + 1} / ${PROJECTS.length}</span>` });
    el.querySelector('video')?.play?.().catch(() => {});
    // a live site is laid out at 1280 px, then scaled to the width of the window
    const page = el.querySelector('.ks-page'), fit = new ResizeObserver(() => page.style.setProperty('--fit', page.clientWidth / 1280));
    if (page.querySelector('iframe')) fit.observe(page);
  }

  // Contact: the modem dials before the links appear, once per visit
  let dialing = 0, dialed = still;
  async function openDialUp(s, base) {
    const me = ++dialing;
    const ML = ['HS', 'AA', 'CD', 'OH', 'RD', 'SD', 'TR', 'MR'];
    const el = open({ ...base, title: 'Dial-Up Networking - KALIN', x: 104, y: 26, w: 432, h: 'auto',
      body: `<div class="ks-doc ks-sunk"><h2 class="ks-sr" tabindex="-1">${esc(s.heading)}</h2><div class="ks-modem">${ML.map(l => `<span><i data-l="${l}"></i>${l}</span>`).join('')}</div>
        <p class="ks-dial">ATDT KALIN<span class="cursor"></span></p><div class="ks-dialout" hidden>${s.blocks.slice(1).map(blockHTML).join('')}</div></div>`,
      status: `${pager(s)}<span class="ks-dialst">Dialing...</span>` });
    el.addEventListener('closed', () => { if (dialing === me) sys.emit('modem', false); });
    sys.emit('modem', true); if (!dialed) sfx.handshake();
    const leds = setInterval(() => {
      if (!el.isConnected || dialing !== me) return clearInterval(leds);
      el.querySelectorAll('[data-l]').forEach(i => i.classList.toggle('on', ['HS', 'OH', 'TR', 'MR'].includes(i.dataset.l)
        || (['CD', 'AA'].includes(i.dataset.l) && el.classList.contains('up')) || (['SD', 'RD'].includes(i.dataset.l) && Math.random() > 0.45)));
    }, 90 * sys.spd);
    if (!dialed) for (const [st, big] of [['Dialing...', 'ATDT KALIN'], ['Verifying user name and password...', 'Handshaking'], ['Logging on to network...', 'CONNECT 56000']]) {
      if (dialing !== me || !el.isConnected) return;
      el.querySelector('.ks-dialst').textContent = st; el.querySelector('.ks-dial').innerHTML = `${big}<span class="cursor"></span>`;
      await wait(850);
    }
    if (dialing !== me || !el.isConnected) return;
    dialed = true; el.classList.add('up');
    el.querySelector('.ks-dialst').textContent = 'Connected at 56,000 bps';
    el.querySelector('.ks-dial').textContent = s.blocks[0]?.p || 'CONNECT 56000';
    el.querySelector('.ks-dialout').hidden = false;
  }

  /* -------------------------------------------------------------- local apps */
  const wm = { open, close, focusWin, W, busy, root, jump, hooks, larger: LARGER, about: () => ['About KS/OS', () => openAboutOS(wm)] };
  let term = null;
  function openApp(id, arg) {
    closeStart(); busy();
    if (id === 'find') return openFind(wm, arg);
    if (id === 'mypc') return openMyPC(wm);
    if (id === 'programs') return openPrograms(wm, TOOLS);
    if (id === 'display') return openDisplay(wm, prefs);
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
  const menuApp = (id, ico, label) => `<li><button class="ks-mi" type="button" role="menuitem" data-app="${id}">${icon(ico)}${label}</button></li>`;
  function renderStart() {
    start.innerHTML = `<div class="ks-band"><b>KS</b>/OS 1.0${sys.cheat ? ' · +30 lives' : ''}</div><ul>
      ${menuApp('find', 'zoom', 'Find anything...')}
      <li><button class="ks-mi" type="button" role="menuitem" data-sub>${icon('folder')}Sections<i>▸</i></button>
        <div class="ks-sub" hidden><ul>${SECTIONS.map(s => `<li><a class="ks-mi" role="menuitem" href="#/${s.slug}">${icon(s.desk.icon)}${esc(s.title)}</a></li>`).join('')}</ul></div></li>
      <li><button class="ks-mi" type="button" role="menuitem" data-sub>${icon('chip')}Programs<i>▸</i></button>
        <div class="ks-sub" hidden><ul>${TOOLS.map(t => menuApp(t.id, t.ico, t.label)).join('')}</ul></div></li>
      ${menuApp('mypc', 'tower', 'My PC')}
      ${menuApp('display', 'saver', 'Display settings')}
      <li><a class="ks-mi" role="menuitem" href="${esc(PROFILE.cv)}" download>${icon('floppy')}Download CV</a></li>
      <li class="ks-sep" role="separator"></li>
      ${menuApp('shutdown', 'bolt', 'Shut down...')}</ul>`;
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

  /* screen saver: flying floppies after three quiet minutes, never over an open window */
  const saver = $('.ks-saver');
  let saverRaf = 0, idleT = 0, saving = false;
  const idle = () => { clearTimeout(idleT); if (!still) idleT = setTimeout(() => (prefs.now.saver && !$('.ks-w:not(.min)') ? startSaver() : idle()), 180000); };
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
    /** Match the windows to the address. */
    sync(route, { docked = false, dockable = false } = {}) {
      const tray = $('[data-tray="zoom"]'); tray.hidden = !dockable; tray.title = docked ? 'Zoom out' : 'Zoom in';
      tray.setAttribute('aria-label', docked ? 'Zoom out from the monitor' : 'Zoom in on the monitor');
      $$('.ks-icons [data-slug]').forEach(a => a.classList.toggle('sel', a.dataset.slug === route.section?.slug));
      const doc = route.section?.slug || null, proj = route.project?.slug || null;
      if (doc !== shown.doc) {
        shown.doc = doc;
        if (doc) openDoc(route.section); else close('doc');
      } else if (want?.slug === doc && W.doc && !proj) { focusWin(W.doc); showWanted(W.doc); }
      if (proj !== shown.proj) { shown.proj = proj; if (proj) openProject(route.project); else close('proj'); }
      else if (proj && W.doc && W.proj) focusWin(W.proj);
    },
    /** Esc and friends. Returns true when the desktop handled the key. */
    key(e) {
      if (root.hidden) return false;
      if (overlayKind) { hooks.reboot(); return true; }
      if (e.key === '/' && !e.target.closest?.('input, textarea')) { e.preventDefault(); hooks.closer(); openApp('find'); return true; }
      if (e.key !== 'Escape') return false;
      if (closeMenus()) return true;
      if (!start.hidden) { closeStart(); bootBtn.focus(); return true; }
      const top = $$('.ks-w:not(.min)').sort((a, b) => b.style.zIndex - a.style.zIndex)[0];
      if (top && !top.onClose) { close(top.dataset.id); return true; }
      return false;
    },
    focus() {
      const top = $$('.ks-w:not(.min)').sort((a, b) => b.style.zIndex - a.style.zIndex)[0];
      if (top?.contains(document.activeElement)) return;          // already in use: do not move the cursor
      (top?.querySelector('h2[tabindex]') || top?.querySelector('input') || top?.querySelector('button') || $('.ks-ic'))?.focus({ preventScroll: true });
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
