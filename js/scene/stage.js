// Renderer, lights, picking and the render loop. Throws if WebGL is unavailable.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { buildMachine } from './machine.js';
import { buildMonitor } from './monitor.js';
import { createRig } from './camera.js';
import { buildRoom, ROOM_BG } from './room.js';
import { buildHand } from './hand.js';
import { buildModem } from './modem.js';
import { buildPet } from './pet.js';

const span = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const outCubic = k => 1 - (1 - k) ** 3, inCubic = k => k * k * k, inOut = k => (k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2);

export function createStage(stageEl, screenEl, { flat, reduce, onHover, onPick, onMonitor }) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.setAttribute('aria-hidden', 'true');
  stageEl.prepend(renderer.domElement);

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(ROOM_BG, 170, 400);                 // edges of the room fade into the page
  scene.add(new THREE.HemisphereLight(0xc9d6ff, 0x2a2018, 0.7));   // evening: cool from above, warm bounce from the desk
  const sun = new THREE.DirectionalLight(0xfff0dc, 1.7);          // key light over the viewer's shoulder
  sun.position.set(26, 52, 22); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006;
  Object.assign(sun.shadow.camera, { left: -70, right: 110, top: 60, bottom: -60, near: 1, far: 200 });
  sun.target.position.set(15, 0, 0); scene.add(sun, sun.target);
  const room = buildRoom(scene, { flat, reduce });

  const { parts, shell, fan, caseFan, hddLed, powerLed, powerBtn, turboBtn, turboLed, mhz } = buildMachine(scene);
  const monitor = flat ? null : buildMonitor(scene, shell, screenEl, stageEl);
  const modem = buildModem(scene);
  const pet = monitor && buildPet(monitor.head, { reduce });

  const camera = new THREE.PerspectiveCamera(35, 1, 1, 600);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true; controls.enablePan = false;
  controls.minDistance = 22; controls.maxPolarAngle = 1.5;
  if (!flat) { controls.minAzimuthAngle = -0.75; controls.maxAzimuthAngle = 1.45; }   // the monitor never ends up behind the PC
  const rig = createRig(camera, controls, { flat, reduce, screen: monitor });

  /* power: the opening shot starts with the machine off, then a hand presses the button */
  let powered = true, lit = true, press = null;
  const hand = buildHand(scene);
  hand.rotation.order = 'YXZ'; hand.rotation.set(-0.07, flat ? 0.56 : 0.72, 0.12);   // reaching in from the viewer's right
  const BTN = new THREE.Vector3(-18.5, 6.5, 20.34), ARM = new THREE.Vector3(0, 0, 1).applyEuler(hand.rotation);
  const BTN_Z = powerBtn.position.z;
  const ledOn = powerLed.material.color.clone();
  let turbo = true, spd = 1;
  const monLedOn = monitor?.led.material.color.clone();
  function setPower(on, tube = on) {                              // tube: the monitor lags a moment behind the PC
    powered = on; lit = tube;
    powerLed.material.emissiveIntensity = on ? 0.9 : 0; powerLed.material.color.copy(ledOn).multiplyScalar(on ? 1 : 0.25);
    monitor?.glass.material.color.set(tube ? 0x0b0e11 : 0x050607);
    if (monitor) { monitor.led.material.emissiveIntensity = tube ? 0.9 : 0; monitor.led.material.color.copy(monLedOn).multiplyScalar(tube ? 1 : 0.25); }
    mhz.set(on ? String(mhzNow) : null); showTurbo(); modem.power(on);
  }
  let mhzNow = 233;
  function showTurbo() { turboLed.material.emissiveIntensity = powered && turbo ? 1 : 0; turboLed.material.color.set(powered && turbo ? 0xffd23a : 0x3a2c20); }
  const TURBO_Z = turboBtn.position.z;
  function endPress(ok) {
    const p = press; press = null;
    hand.visible = false; powerBtn.position.z = BTN_Z;
    if (!p.resolved) p.resolve(ok);
  }
  function stepPress(t) {
    const p = press; p.t0 ??= t;
    const ms = p.freeze ?? t - p.t0;
    if (!p.alive()) return endPress(false);
    const reach = outCubic(span(ms, 250, 1150)), push = Math.sin(Math.PI * span(ms, 1250, 1650)), away = inCubic(span(ms, 1700, 2300));
    const back = 1 - reach + away;                                  // 1 = arm pulled out of frame
    hand.visible = true;
    hand.position.copy(BTN).addScaledVector(ARM, 1.3 * (1 - push) + back * 46);
    hand.position.y -= back * 5; hand.position.z -= 0.35 * push;
    powerBtn.position.z = BTN_Z - 0.35 * push;
    if (!p.resolved) rig.pov(1, inOut(span(ms, 0, 900)));           // glance at the button
    if (!p.fired && ms >= 1450) { p.fired = true; setPower(true, false); p.onContact?.(); }
    if (!p.resolved && ms >= 1750) { p.resolved = true; p.resolve(true); }   // the caller moves on while the arm withdraws
    if (ms >= 2300) endPress(true);
  }

  /* picking */
  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
  let hover = null, selected = null, down = null, cpuAt = null;
  const idOf = o => { while (o) { if (o.userData?.id) return o.userData.id; o = o.parent; } return null; };
  function pick(e) {
    const r = renderer.domElement.getBoundingClientRect();
    ptr.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
    ray.setFromCamera(ptr, camera);
    const hit = ray.intersectObjects(scene.children, true)[0];
    return hit ? idOf(hit.object) : null;
  }
  const el = renderer.domElement;
  el.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; rig.interrupt(); });
  el.addEventListener('wheel', () => rig.interrupt(), { passive: true });
  controls.addEventListener('start', () => rig.interrupt());
  el.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    const id = e.buttons ? null : pick(e);
    if (id) rig.still();                                 // parts must not drift under the cursor
    if (id !== hover) { hover = id; stageEl.classList.toggle('is-hot', !!id); }
    onHover(id, e.clientX, e.clientY);
  });
  el.addEventListener('pointerleave', () => { hover = null; stageEl.classList.remove('is-hot'); onHover(null); });
  el.addEventListener('pointerup', e => {
    if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return;
    // the camera moves in on the first click: rapid clicks on the same spot still mean the CPU (it overheats)
    const again = cpuAt && performance.now() - cpuAt.t < 2500 && Math.hypot(e.clientX - cpuAt.x, e.clientY - cpuAt.y) < 12;
    const id = again ? 'cpu' : pick(e);
    cpuAt = id === 'cpu' ? { x: e.clientX, y: e.clientY, t: performance.now() } : null;
    if (id === 'monitor' || (!id && rig.docked)) onMonitor(); else if (id) onPick(id);     // zoomed in, a click anywhere outside the screen steps back
    if (id === 'turbo' || id === 'degauss' || id === 'monpower') press3d(id);
  });

  // small buttons dip in when clicked
  const pressed = {};
  function press3d(id) {
    const o = id === 'turbo' ? turboBtn : null;
    if (!o) return;
    o.position.z = TURBO_Z - 0.18; clearTimeout(pressed[id]); pressed[id] = setTimeout(() => { o.position.z = TURBO_Z - (turbo ? 0.1 : 0); }, 140);
  }

  // Browsers draw a 3D-transformed page slightly blurred. Once the camera rests on the monitor the screen faces it
  // squarely, so the same picture is drawn with a plain 2D scale instead, which keeps text and icons sharp.
  let sharp = null;
  function sharpen() {
    const root = monitor.cssRenderer.domElement, r = screenEl.getBoundingClientRect(), o = root.getBoundingClientRect();
    const chain = []; for (let n = screenEl; n !== root; n = n.parentElement) chain.push(n);
    sharp = [...chain, root].map(n => [n, n.style.cssText]);
    chain.slice(1).concat(root).forEach(n => Object.assign(n.style, { transform: 'none', transformStyle: 'flat', perspective: 'none' }));
    const snap = v => Math.round(v * devicePixelRatio) / devicePixelRatio;
    Object.assign(screenEl.style, { left: 0, top: 0, transformOrigin: '0 0', transform: `translate(${snap(r.left - o.left)}px, ${snap(r.top - o.top)}px) scale(${r.width / screenEl.offsetWidth})` });
  }
  function soften() { sharp?.forEach(([n, css]) => { n.style.cssText = css; }); sharp = null; }

  /* sizing and visibility */
  let visible = true;
  new ResizeObserver(() => {
    const w = stageEl.clientWidth, h = stageEl.clientHeight; if (!w || !h) return;
    soften(); renderer.setSize(w, h, false); monitor?.cssRenderer.setSize(w, h);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    rig.resize(w / h);
  }).observe(stageEl);

  const toScreen = new THREE.Vector3();
  let frames = 0;
  if (window.__log) setInterval(() => __log(`frames=${frames} stage=${stageEl.clientWidth}x${stageEl.clientHeight} canvas=${el.width}x${el.height} visible=${visible} cam=${camera.position.toArray().map(v => v.toFixed(0))} gl=${!!renderer.getContext()}`), 1500);
  renderer.setAnimationLoop(t => {
    frames++;
    const box = stageEl.getBoundingClientRect();              // skip frames while scrolled away (phones)
    visible = box.bottom > 0 && box.top < innerHeight;
    if (!visible || document.hidden) return;
    for (const id in parts) {
      const g = parts[id], u = g.userData;
      const goal = id === selected ? u.lift : id === hover && u.lift ? 0.6 : 0;
      g.position.y += (goal - g.position.y) * (reduce ? 1 : 0.12);
      u.outline.visible = id === selected || id === hover;
    }
    if (press) stepPress(t);
    if (!reduce && powered) caseFan.rotation.z -= 0.22 / spd;
    if (!reduce && powered) fan.rotation.y -= (selected === 'cpu' || hover === 'cpu' ? 0.5 : 0.16) / spd;
    modem.update(t, spd); pet?.update(t);
    const blink = t % 1700;
    hddLed.material.emissiveIntensity = powered && (blink < 120 || (blink > 400 && blink < 520)) ? 1.2 : 0.1;
    room.update(t, lit);
    rig.update(t);
    renderer.render(scene, camera);
    if (monitor && !(sharp && rig.settled)) {
      soften();
      screenEl.style.visibility = toScreen.copy(camera.position).sub(monitor.center).dot(monitor.normal) > 2 ? 'visible' : 'hidden';
      monitor.cssRenderer.render(scene, camera);
      if (rig.settled) sharpen();
    }
  });

  if (new URLSearchParams(location.search).has('debug')) {     // test hook: where a part is on screen
    // find a visible screen point that picks the given part (scans a grid over the canvas)
    window.__findPart = id => {
      const r = el.getBoundingClientRect();
      for (let y = r.top + 6; y < r.bottom; y += 6) for (let x = r.left + 6; x < r.right; x += 6)
        if (pick({ clientX: x, clientY: y }) === id) return { x, y };
      return null;
    };
    window.__hand = ms => { rig.pov(1, 1); press = { alive: () => true, resolve() {}, resolved: true, freeze: ms }; };   // hold the power-button press at a moment
    window.__cam = (pos, look) => { rig.interrupt(); camera.position.set(...pos); controls.target.set(...look); controls.minAzimuthAngle = -Infinity; controls.maxAzimuthAngle = Infinity; controls.minDistance = 1; };
    window.__scene = { scene, camera, THREE };
    window.__elev = () => { const o = camera.position.clone().sub(controls.target); return o.y / o.length(); };
    window.__where = id => {
      const g = id === 'monitor' ? monitor?.mon : parts[id]; if (!g) return null;
      // aim at the middle of the part's top face: the part of it a visitor actually sees
      const top = id === 'monitor' ? null : new THREE.Box3().setFromObject(g.userData.outline);
      const p = (id === 'monitor' ? monitor.center.clone() : new THREE.Vector3((top.min.x + top.max.x) / 2, top.max.y - 0.4, (top.min.z + top.max.z) / 2)).project(camera);
      const r = el.getBoundingClientRect();
      return { x: r.left + (p.x + 1) / 2 * r.width, y: r.top + (1 - p.y) / 2 * r.height };
    };
  }

  return {
    hasMonitor: !!monitor,
    pet,
    get docked() { return rig.docked; },
    /** Lift a part and frame it, or put it back (null). */
    select(id) {
      const had = selected; selected = id && parts[id] ? id : null;
      if (selected) rig.part(parts[selected]); else if (had && !rig.docked) rig.home();
    },
    home() { selected = null; rig.home(); },
    pov(k) { rig.pov(k); },
    /** Machine on or off: power LED, fans, drive light, the glow of the tube on the desk. */
    power: setPower,
    /** Opening shot, part two: a hand reaches in and presses the power button. Resolves false if alive() goes false. */
    pressPower({ alive, onContact }) {
      if (press) endPress(false);
      return new Promise(resolve => { press = { alive, onContact, resolve }; });
    },
    homeNow() { selected = null; rig.homeNow(); },
    setDock(on) { if (!monitor) return; if (on) rig.dock(); else if (selected) rig.part(parts[selected]); else rig.home(); },
    /** Turbo on or off: the MHz display, the turbo LED, and the fans slow down. mhz overrides the number (cheat). */
    turbo(on, mhzValue) { turbo = on; spd = on ? 1 : 2; mhzNow = mhzValue; if (powered) mhz.set(String(mhzNow)); showTurbo(); turboBtn.position.z = TURBO_Z - (on ? 0.1 : 0); },
    /** The external modem's lights: dialing while Contact connects. */
    modem(on) { modem.dial(on); },
  };
}
