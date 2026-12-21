// State and routing. The address (#/section or #/projects/slug) is the single source of truth.
import { PROFILE, SECTIONS, PROJECTS, HARDWARE } from './content.js';
import { createScreen } from './screen.js';
import { playIntro } from './intro.js';
import { sys, sfx } from './system.js';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const narrow = matchMedia('(max-width: 900px), (orientation: portrait) and (max-width: 1100px)');
narrow.addEventListener('change', () => location.reload());   // the scene is built for one layout (see index.html)

const stageEl = document.getElementById('stage');
const screenEl = document.getElementById('screen');
const tip = document.getElementById('tip');
const specEl = document.getElementById('spec');
const screen = createScreen(screenEl, { go: h => go(h), reboot: () => reboot(), render: () => render(), closer: () => lookCloser(), onDesk: () => !!view, showPart: id => showPart(id) });

let view = null;
let route = { section: null, project: null };
let dockedBefore = false;    // was the monitor already zoomed in when a project opened?
let skipClick = false;       // this click only skipped the boot: it must not zoom in as well
let kbd = false;             // last input was the keyboard: move focus into the screen
let booting = null;

/* ---------------------------------------------------------------- routing */
function parse() {
  const [a, b] = location.hash.replace(/^#\/?/, '').split('/');
  const section = SECTIONS.find(s => s.slug === a) || null;
  const project = section?.slug === 'projects' && b ? PROJECTS.find(p => p.slug === b) || null : null;
  return { section, project };
}
const go = hash => { if (location.hash === hash) apply(); else location.hash = hash; };

function render() {
  if (booting) return;
  const docked = !!view?.docked;
  document.body.classList.toggle('is-docked', docked);
  screen.desktop(route, { docked, dockable: !!view?.hasMonitor });
}

function apply() {
  stopBoot();
  const was = route;
  route = parse(); tip.classList.remove('on');
  if (view && !!route.project !== !!was.project) {              // projects are read up close; leaving one steps back
    if (route.project) { dockedBefore = view.docked; showSpec(null); view.setDock(true); }
    else view.setDock(dockedBefore);
  } else if (route.section && route.section !== was.section) lookCloser();
  render();
  document.title = route.project ? `${route.project.name} — ${PROFILE.name}`
    : route.section ? `${route.section.title} — ${PROFILE.name}` : `${PROFILE.name} — ${PROFILE.role}`;
  if (kbd && (route.section || route.project)) screen.focus();
}

function step(d) {
  if (route.project) {
    const i = PROJECTS.indexOf(route.project);
    go(`#/projects/${PROJECTS[(i + d + PROJECTS.length) % PROJECTS.length].slug}`);
  } else if (route.section) {
    const i = SECTIONS.indexOf(route.section);
    go(`#/${SECTIONS[(i + d + SECTIONS.length) % SECTIONS.length].slug}`);
  }
}
function back() {
  if (route.project) go('#/projects');
  else if (route.section) go('#/');
  else if (view?.docked) toggleDock();
}
function toggleDock() { if (!view) return; const on = !view.docked; if (on) showSpec(null); view.setDock(on); render(); }

/** Using the screen brings it up close, so windows open at a readable size. */
function lookCloser() { if (view?.hasMonitor && !view.docked && !screenOff) toggleDock(); }

/* ------------------------------------------------------------------ input */
addEventListener('hashchange', apply);
addEventListener('pointerdown', () => { kbd = false; skipClick = !!booting; }, true);
addEventListener('keydown', e => {
  kbd = true;
  if (booting) { if (!booting.locked) { stopBoot(); render(); } return; }
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === 'Escape' && spec) return showSpec(null);
  if (screen.key(e)) return;
  // arrows belong to whatever has focus on the desktop: icons, menus, the game, text fields
  if (e.key === 'Escape') return back();
  if (e.target.closest?.('.spec, input, textarea, select, .ks-icons, .ks-start, .ks-grid, .ks-explorer, .ks-drop')) return;
  if (e.key === 'ArrowRight') step(1);
  else if (e.key === 'ArrowLeft') step(-1);
});
screenEl.addEventListener('click', e => { if (!booting && !skipClick && !e.target.closest('[data-tray], .ks-overlay')) lookCloser(); }, true);
screenEl.addEventListener('click', e => {
  const act = e.target.closest('[data-act]')?.dataset.act;
  if (act === 'prev') step(-1);
  else if (act === 'next') step(1);
  else if (act === 'dock') toggleDock();
});
// things on the desk that do something; every other part shows its spec card
const ACTIONS = {
  turbo: { tip: () => `Turbo → ${sys.turbo ? 'on' : 'off'} · ${sys.mhz} MHz`, run: () => sys.setTurbo(!sys.turbo) },
  degauss: { tip: () => 'Degauss → fix the colours', run: () => screen.degauss() },
  monpower: { tip: () => (screenOff ? 'Monitor power → turn on' : 'Monitor power → turn off'), run: () => monitorPower() },
  dialup: { tip: () => 'U.S. Robotics Sportster 56K → Contact', run: () => go('#/contact') },
  cvdisk: { tip: () => 'Floppy disk → CV', run: () => go('#/cv') },
};
let cpuHeat = 0, cpuCool = 0;
const temp = () => 41 + cpuHeat * 6;
const partTip = id => `${HARDWARE[id].name}${id === 'cpu' && cpuHeat ? ` · ${temp()}°C` : ''}`;
function onHover(id, x, y) {
  tip.classList.toggle('on', !!id);
  if (!id) return;
  tip.textContent = id === 'monitor' ? (view.docked ? 'Monitor → step back' : 'Monitor → look closer') : ACTIONS[id] ? ACTIONS[id].tip() : partTip(id);
  tip.style.left = `${x}px`; tip.style.top = `${y}px`;
}
function onPick(id) {
  if (skipClick) return;
  if (ACTIONS[id]) { ACTIONS[id].run(); tip.textContent = ACTIONS[id].tip(); return; }
  if (id === 'cpu') {                                  // click the CPU ten times and it overheats
    cpuHeat++; clearTimeout(cpuCool); cpuCool = setTimeout(() => { cpuHeat = 0; }, 6000);
    tip.textContent = partTip(id);
    if (cpuHeat >= 10) { cpuHeat = 0; showSpec(null); sfx.boom(); screen.panic(); return; }
    if (cpuHeat > 2) return;                           // past the second click it is clearly about the heat
  }
  showSpec(spec === id ? null : id);
}

/* the hardware tour: a clicked part lifts out and a card says what it is. The monitor and the address stay as they are. */
let spec = null;
function showSpec(id) {
  if (id === spec) return;
  spec = id; view?.select(id);
  specEl.hidden = !id;
  if (id) {
    const h = HARDWARE[id];
    specEl.innerHTML = `<div class="spec-head"><span>${h.type}</span><button type="button" data-spec="close" aria-label="Put the part back">×</button></div>
      <h2>${h.name}</h2><dl>${h.specs.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl>${h.note ? `<p>${h.note}</p>` : ''}
      <div class="spec-nav"><button type="button" data-spec="prev">◂ Previous</button><button type="button" data-spec="next">Next part ▸</button></div>`;
  }
  render();
}
/** My PC → Show it on the desk: step back from the monitor and lift the part out. */
function showPart(id) {
  spec = null; showSpec(id);
  if (!view?.hasMonitor) stageEl.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
}
specEl.addEventListener('click', e => {
  const act = e.target.closest('[data-spec]')?.dataset.spec; if (!act) return;
  if (act === 'close') return showSpec(null);
  const ids = Object.keys(HARDWARE);
  showSpec(ids[(ids.indexOf(spec) + (act === 'next' ? 1 : -1) + ids.length) % ids.length]);
  specEl.querySelector(`[data-spec="${act}"]`).focus();
});

/* the monitor's own power button: the tube goes dark; on again, the machine posts */
let screenOff = false;
function monitorPower() {
  if (screenOff) { screenOff = false; return reboot(); }
  if (booting) stopBoot();
  screenOff = true; sfx.thunk();
  screen.power('off'); view?.power(true, false);
}

/* ------------------------------------------------------------------- boot */
// The opening: eyes open, glasses on, a hand presses the power button, the tube warms up, the BIOS posts.
// Any key or click skips straight to the menu.
const MEM = 65536, memLine = kb => `Memory test ........ <span class="wh">${kb}K${kb >= MEM ? ' OK' : ''}</span>`;
function post(b, at) {
  const shown = [];
  const later = (fn, wait) => b.timers.push(setTimeout(fn, at += wait * sys.spd));   // turbo off: the POST takes twice as long
  const say = line => { shown.push(line); screen.boot(shown); };
  later(() => { sfx.post(); say(`<span class="wh">${PROFILE.name.toUpperCase()} BIOS</span> v4.51, 1997${sys.cheat ? ' <span class="hi">+30 lives</span>' : ''}`); }, 250);
  later(() => say(`Operator ........... <span class="wh">${PROFILE.role}</span>`), 380);
  later(() => say(`Main processor ..... <span class="wh">Pentium MMX ${sys.mhz} MHz</span>${sys.turbo ? ' (TURBO)' : ''}`), 300);
  later(() => say(memLine(0)), 320);
  for (let i = 1; i <= 16; i++) later(() => { shown[shown.length - 1] = memLine(MEM / 16 * i); screen.boot(shown); }, 45);   // counting up
  later(() => { sfx.seek(); say('Primary master ..... <span class="wh">Quantum Fireball 4.3 GB</span>'); }, 340);
  later(() => say('Floppy drive A: .... <span class="wh">CV, 1.44 MB</span>'), 320);
  later(() => say('Modem COM2 ......... <span class="wh">Sportster 56K</span>'), 300);
  later(() => say(`<span class="hi">${Object.keys(HARDWARE).length} components detected.</span>`), 320);
  const bar = k => `Starting KS/OS... <span class="loadbar"><i style="width:${k * 10}%"></i></span>`;
  later(() => say(bar(0)), 500);
  for (let k = 1; k <= 10; k++) later(() => { shown[shown.length - 1] = bar(k); screen.boot(shown); if (k % 4 === 0) sfx.seek(); }, 80);
  later(() => { stopBoot(); render(); }, 350);
}
async function opening() {
  const mine = booting = { timers: [] };
  const alive = () => booting === mine;
  screen.boot([]); screen.power('off'); view?.power(false);
  if (view) {
    const ok = await playIntro({ onPose: k => view.pov(k), focus: stageEl })
      && alive() && await view.pressPower({ alive });
    if (!ok || !alive()) { view.homeNow(); return; }
    view.home();                                            // lean back while the monitor comes on
  }
  mine.timers.push(setTimeout(() => { screen.power('warm'); view?.power(true); }, 350));
  post(mine, 350 + 1150);
}
function stopBoot() {
  if (!booting) return;
  booting.timers.forEach(clearTimeout); booting = null;
  screenOff = false; screen.power('on'); view?.power(true);
}
addEventListener('pointerdown', () => { if (booting && !booting.locked) { stopBoot(); render(); } });

/* reboot: after a crash, Shut down or the monitor power button. No intro; straight to the POST. */
function reboot() {
  if (booting) stopBoot();
  screen.reset();
  const mine = booting = { timers: [], locked: true };          // a moment of black that a stray key cannot skip
  screen.boot([]); screen.power('off'); view?.power(true, false);
  mine.timers.push(setTimeout(() => { mine.locked = false; screen.power('warm'); view?.power(true); }, 600));
  post(mine, 600 + 1150);
}
sys.on('turbo', on => view?.turbo(on, sys.mhz));
sys.on('modem', on => view?.modem(on));

/* ---------------------------------------- a word for whoever opens devtools */
console.log(`%c KS/OS 1.0 %c Hi, fellow developer.

Three.js, plain ES modules, no framework and no bundler.
Try: ↑ ↑ ↓ ↓ ← → ← → B A, the Turbo button, or "dir /s" in the Terminal.

Code   ${PROFILE.github}/ddxkalin.github.io
Hello  ${PROFILE.email}`, 'background:#0000aa;color:#ffff55;font:700 14px monospace;padding:2px 6px', 'font:13px/1.5 monospace');

/* ------------------------------------------------- diagnostics (?debug) */
if (new URLSearchParams(location.search).has('debug')) {
  const box = document.createElement('pre');
  box.style.cssText = 'position:fixed;left:8px;top:80px;z-index:9;max-width:60vw;margin:0;padding:6px;background:#000c;color:#0f0;font:12px monospace;white-space:pre-wrap;pointer-events:none';
  document.body.append(box);
  const lines = [];
  window.__log = m => { lines.push(String(m)); box.textContent = lines.slice(-14).join('\n'); };
  addEventListener('error', e => __log('ERR ' + e.message + ' @' + e.filename?.split('/').pop() + ':' + e.lineno));
  addEventListener('unhandledrejection', e => __log('REJ ' + (e.reason?.stack || e.reason)));
  const ce = console.error; console.error = (...a) => { __log('CE ' + a.map(x => x?.stack || x).join(' ')); ce(...a); };
  const cw = console.warn; console.warn = (...a) => { __log('CW ' + a.join(' ')); cw(...a); };
}

/* ------------------------------------------------------------------ start */
async function start() {
  try {
    // the room's poster and sticky note use VT323: wait briefly so canvas text gets the right face
    await Promise.race([Promise.all([document.fonts.load('52px VT323'), document.fonts.load('600 22px "IBM Plex Sans"')]), new Promise(r => setTimeout(r, 1500))]).catch(() => {});
    const load = () => import('./scene/stage.js');
    const { createStage } = await load().catch(load);          // one retry for a dropped request
    view = createStage(stageEl, screenEl, {
      flat: narrow.matches, reduce, onHover, onPick,
      onMonitor: () => { if (skipClick) return; if (route.project) go('#/projects'); else toggleDock(); },
    });
    view.turbo(sys.turbo, sys.mhz);
  } catch (err) {
    console.error(err);
    document.body.classList.add('no-gl');
    stageEl.remove();
  }
  const touch = matchMedia('(pointer: coarse)').matches;
  const hint = stageEl.querySelector('.hint');
  if (hint) hint.textContent = [touch ? 'Drag to turn' : 'Drag to rotate', touch ? 'Pinch to zoom' : 'Scroll to zoom',
    `${touch ? 'Tap' : 'Click'} a part${view?.hasMonitor ? ' or the monitor' : ''}`].join(' · ');
  // Landing on the home view: open your eyes, put your glasses on, press power, the machine boots.
  // Deep links and reduced motion go straight to the content.
  const landing = !location.hash || location.hash === '#/' || location.hash === '#';
  if (landing && !reduce) {
    route = parse(); opening();
  } else apply();
}
start();
