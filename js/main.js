// State and routing. The address (#/section or #/projects/slug) is the single source of truth.
import { PROFILE, SECTIONS, PROJECTS } from './content.js';
import { createScreen } from './screen.js';
import { playIntro } from './intro.js';
import { sys, sfx } from './system.js';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const narrow = matchMedia('(max-width: 900px), (orientation: portrait) and (max-width: 1100px)');
narrow.addEventListener('change', () => location.reload());   // the scene is built for one layout (see index.html)

const stageEl = document.getElementById('stage');
const screenEl = document.getElementById('screen');
const tip = document.getElementById('tip');
const byId = Object.fromEntries(SECTIONS.map(s => [s.id, s]));
const screen = createScreen(screenEl, { go: h => go(h), reboot: () => reboot(), render: () => render() });

let view = null;
let route = { section: null, project: null };
let preview = null;          // section shown while hovering a part with nothing open
let kbd = false;             // last input was the keyboard: move focus into the screen
let booting = null;
let firstRender = true;      // a deep link opens its window directly (no drive A: joke on arrival)

/* ---------------------------------------------------------------- routing */
function parse() {
  const [a, b] = location.hash.replace(/^#\/?/, '').split('/');
  const section = SECTIONS.find(s => s.slug === a) || null;
  const project = section?.id === 'hdd' && b ? PROJECTS.find(p => p.slug === b) || null : null;
  return { section, project };
}
const go = hash => { if (location.hash === hash) apply(); else location.hash = hash; };

function render() {
  if (booting) return;
  const docked = !!view?.docked;
  document.body.classList.toggle('is-docked', docked);
  screen.desktop(route, { preview, docked, dockable: !!view?.hasMonitor, fromUser: !firstRender });
  firstRender = false;
}

function apply() {
  stopBoot();
  const was = route;
  route = parse(); preview = null;
  if (view) {
    const dock = route.project ? true : was.project ? false : view.docked;   // leaving a project steps back
    view.show(route.section?.id ?? null, { dock });
  }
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
function toggleDock() { view?.setDock(!view.docked); render(); }

/* ------------------------------------------------------------------ input */
addEventListener('hashchange', apply);
addEventListener('pointerdown', () => { kbd = false; }, true);
addEventListener('keydown', e => {
  kbd = true;
  if (booting) { if (!booting.locked) { stopBoot(); render(); } return; }
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (screen.key(e)) return;
  // arrows belong to whatever has focus on the desktop: icons, menus, the game, text fields
  if (e.key === 'Escape') return back();
  if (e.target.closest?.('input, textarea, select, .ks-icons, .ks-start, .ks-grid, .ks-explorer')) return;
  else if (e.key === 'ArrowRight') step(1);
  else if (e.key === 'ArrowLeft') step(-1);
});
screenEl.addEventListener('click', e => {
  const act = e.target.closest('[data-act]')?.dataset.act;
  if (act === 'prev') step(-1);
  else if (act === 'next') step(1);
  else if (act === 'dock') toggleDock();
});
const hintFrom = e => view?.hint(e.target.closest('[data-part]')?.dataset.part);
screenEl.addEventListener('pointerover', hintFrom);
screenEl.addEventListener('focusin', hintFrom);
screenEl.addEventListener('pointerleave', () => view?.hint(null));

// things on the desk that do something instead of opening a section
const ACTIONS = {
  turbo: { tip: () => `Turbo → ${sys.turbo ? 'on' : 'off'} · ${sys.mhz} MHz`, run: () => sys.setTurbo(!sys.turbo) },
  degauss: { tip: () => 'Degauss → fix the colours', run: () => screen.degauss() },
  monpower: { tip: () => (screenOff ? 'Monitor power → turn on' : 'Monitor power → turn off'), run: () => monitorPower() },
  dialup: { tip: () => 'External modem → Contact', run: () => go('#/contact') },
};
let cpuHeat = 0, cpuCool = 0;
const temp = () => 41 + cpuHeat * 6;
function onHover(id, x, y) {
  tip.classList.toggle('on', !!id);
  if (id) {
    tip.textContent = id === 'monitor' ? (view.docked ? 'Monitor → step back' : 'Monitor → look closer')
      : ACTIONS[id] ? ACTIONS[id].tip()
      : `${byId[id].part} → ${byId[id].title}${id === 'cpu' && cpuHeat ? ` · ${temp()}°C` : ''}`;
    tip.style.left = `${x}px`; tip.style.top = `${y}px`;
  }
  const next = id && byId[id] && !route.section && !view.docked && !booting ? byId[id] : null;
  if (next !== preview) { preview = next; render(); }
}
function onPick(id) {
  if (ACTIONS[id]) { ACTIONS[id].run(); tip.textContent = ACTIONS[id].tip(); return; }
  if (id === 'cpu') {                                  // click the CPU ten times and it overheats
    cpuHeat++; clearTimeout(cpuCool); cpuCool = setTimeout(() => { cpuHeat = 0; }, 6000);
    tip.textContent = `${byId.cpu.part} → ${byId.cpu.title} · ${temp()}°C`;
    if (cpuHeat >= 10) { cpuHeat = 0; sfx.boom(); screen.panic(); return; }
    if (cpuHeat > 2) return;                           // past the second click it is clearly about the heat
  }
  go(route.section?.id === id && !route.project ? '#/' : `#/${byId[id].slug}`);
}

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
const MEM = 32768, memLine = kb => `Memory test ........ <span class="wh">${kb}K${kb >= MEM ? ' OK' : ''}</span>`;
function post(b, at) {
  const shown = [];
  const later = (fn, wait) => b.timers.push(setTimeout(fn, at += wait * sys.spd));   // turbo off: the POST takes twice as long
  const say = line => { shown.push(line); screen.boot(shown); };
  later(() => { sfx.post(); say(`<span class="wh">${PROFILE.name.toUpperCase()} BIOS</span> v4.51, 1997${sys.cheat ? ' <span class="hi">+30 lives</span>' : ''}`); }, 250);
  later(() => say(`Main processor ..... <span class="wh">${PROFILE.role}</span>`), 380);
  later(() => say(`CPU clock .......... <span class="wh">${sys.mhz} MHz</span>${sys.turbo ? ' (TURBO)' : ''}`), 300);
  later(() => say(memLine(0)), 320);
  for (let i = 1; i <= 16; i++) later(() => { shown[shown.length - 1] = memLine(MEM / 16 * i); screen.boot(shown); }, 45);   // counting up
  later(() => { sfx.seek(); say('Primary master ..... <span class="wh">projects drive</span>'); }, 340);
  later(() => say('Floppy drive A: .... <span class="wh">CV, 1.44 MB</span>'), 320);
  later(() => say('Modem COM2 ......... <span class="wh">56K voice/fax</span>'), 300);
  later(() => say(`<span class="hi">${SECTIONS.length} components detected.</span>`), 320);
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
    view.show(null);                                            // lean back while the monitor comes on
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
      onMonitor: () => (route.project ? go('#/projects') : toggleDock()),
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
