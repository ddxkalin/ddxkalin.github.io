// State and routing. The address (#/section or #/projects/slug) is the single source of truth.
import { PROFILE, SECTIONS, PROJECTS } from './content.js';
import { createScreen } from './screen.js';
import { playIntro } from './intro.js';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const narrow = matchMedia('(max-width: 900px), (orientation: portrait) and (max-width: 1100px)');
narrow.addEventListener('change', () => location.reload());   // the scene is built for one layout (see index.html)

const stageEl = document.getElementById('stage');
const screenEl = document.getElementById('screen');
const tip = document.getElementById('tip');
const screen = createScreen(screenEl);
const byId = Object.fromEntries(SECTIONS.map(s => [s.id, s]));

let view = null;
let route = { section: null, project: null };
let preview = null;          // section shown while hovering a part with nothing open
let kbd = false;             // last input was the keyboard: move focus into the screen
let booting = null;

/* ---------------------------------------------------------------- routing */
function parse() {
  const [a, b] = location.hash.replace(/^#\/?/, '').split('/');
  const section = SECTIONS.find(s => s.slug === a) || null;
  const project = section?.id === 'hdd' && b ? PROJECTS.find(p => p.slug === b) || null : null;
  return { section, project };
}
const go = hash => { if (location.hash === hash) apply(); else location.hash = hash; };

function render() {
  const docked = !!view?.docked;
  document.body.classList.toggle('is-docked', docked);
  if (route.project) screen.project(route.project);
  else if (route.section) screen.section(route.section, { docked });
  else if (preview) screen.section(preview, { preview: true });
  else screen.menu({ docked, machine: !!view });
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
  else if (view?.docked) toggleDock();
  else if (route.section) go('#/');
}
function toggleDock() { view?.setDock(!view.docked); render(); }

/* ------------------------------------------------------------------ input */
addEventListener('hashchange', apply);
addEventListener('pointerdown', () => { kbd = false; }, true);
addEventListener('keydown', e => {
  kbd = true;
  if (booting) { stopBoot(); render(); return; }
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === 'Escape') back();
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

function onHover(id, x, y) {
  tip.classList.toggle('on', !!id);
  if (id) {
    tip.textContent = id === 'monitor' ? (view.docked ? 'Monitor → step back' : 'Monitor → look closer') : `${byId[id].part} → ${byId[id].title}`;
    tip.style.left = `${x}px`; tip.style.top = `${y}px`;
  }
  const next = id && id !== 'monitor' && !route.section && !view.docked && !booting ? byId[id] : null;
  if (next !== preview) { preview = next; render(); }
}
function onPick(id) { go(route.section?.id === id && !route.project ? '#/' : `#/${byId[id].slug}`); }

/* ------------------------------------------------------------------- boot */
// The opening: eyes open, glasses on, a hand presses the power button, the tube warms up, the BIOS posts.
// Any key or click skips straight to the menu.
const MEM = 32768, memLine = kb => `Memory test ........ <span class="wh">${kb}K${kb >= MEM ? ' OK' : ''}</span>`;
function post(b, at) {
  const shown = [];
  const later = (fn, wait) => b.timers.push(setTimeout(fn, at += wait));
  const say = line => { shown.push(line); screen.boot(shown); };
  later(() => say(`<span class="wh">${PROFILE.name.toUpperCase()} BIOS</span> v4.51, 1997`), 250);
  later(() => say(`Main processor ..... <span class="wh">${PROFILE.role}</span>`), 380);
  later(() => say(memLine(0)), 320);
  for (let i = 1; i <= 16; i++) later(() => { shown[shown.length - 1] = memLine(MEM / 16 * i); screen.boot(shown); }, 45);   // counting up
  later(() => say('Primary master ..... <span class="wh">projects drive</span>'), 340);
  later(() => say('Floppy drive A: .... <span class="wh">CV, 1.44 MB</span>'), 320);
  later(() => say(`<span class="hi">${SECTIONS.length} components detected.</span>`), 320);
  later(() => { stopBoot(); render(); }, 800);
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
  screen.power('on'); view?.power(true);
}
addEventListener('pointerdown', () => { if (booting) { stopBoot(); render(); } });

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
