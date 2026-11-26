// Renderer, lights, picking and the render loop. Throws if WebGL is unavailable.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { buildMachine } from './machine.js';
import { buildMonitor } from './monitor.js';
import { createRig } from './camera.js';

export function createStage(stageEl, screenEl, { flat, reduce, onHover, onPick, onMonitor }) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.setAttribute('aria-hidden', 'true');
  stageEl.prepend(renderer.domElement);

  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0xffffff, 0x3a4a50, 1.25));
  const sun = new THREE.DirectionalLight(0xfff2d8, 2.3);
  sun.position.set(26, 52, 22); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006;
  Object.assign(sun.shadow.camera, { left: -45, right: 75, top: 45, bottom: -45, near: 1, far: 170 });
  sun.target.position.set(15, 0, 0); scene.add(sun, sun.target);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.ShadowMaterial({ opacity: 0.32 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; ground.raycast = () => {};
  scene.add(ground);

  const { parts, shell, fan, hddLed } = buildMachine(scene);
  const monitor = flat ? null : buildMonitor(scene, shell, screenEl, stageEl);

  const camera = new THREE.PerspectiveCamera(35, 1, 1, 600);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true; controls.enablePan = false;
  controls.minDistance = 22; controls.maxPolarAngle = 1.5;
  if (!flat) { controls.minAzimuthAngle = -0.75; controls.maxAzimuthAngle = 1.45; }   // the monitor never ends up behind the PC
  const rig = createRig(camera, controls, { flat, reduce, screen: monitor });

  /* picking */
  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
  let hover = null, hinted = null, selected = null, down = null;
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
    const id = pick(e);
    if (id === 'monitor') onMonitor(); else if (id) onPick(id);
  });

  /* sizing and visibility */
  let visible = true;
  new ResizeObserver(() => {
    const w = stageEl.clientWidth, h = stageEl.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); monitor?.cssRenderer.setSize(w, h);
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
      u.outline.visible = id === selected || id === hover || id === hinted;
    }
    if (!reduce) fan.rotation.y -= selected === 'cpu' || hover === 'cpu' ? 0.5 : 0.16;
    const blink = t % 1700;
    hddLed.material.emissiveIntensity = blink < 120 || (blink > 400 && blink < 520) ? 1.2 : 0.1;
    rig.update(t);
    renderer.render(scene, camera);
    if (monitor) {
      screenEl.style.visibility = toScreen.copy(camera.position).sub(monitor.center).dot(monitor.normal) > 2 ? 'visible' : 'hidden';
      monitor.cssRenderer.render(scene, camera);
    }
  });

  if (new URLSearchParams(location.search).has('debug')) {     // test hook: where a part is on screen
    window.__elev = () => { const o = camera.position.clone().sub(controls.target); return o.y / o.length(); };
    window.__where = id => {
      const g = id === 'monitor' ? monitor?.mon : parts[id]; if (!g) return null;
      const p = (id === 'monitor' ? monitor.center.clone() : g.userData.center.clone().add(g.position)).project(camera);
      const r = el.getBoundingClientRect();
      return { x: r.left + (p.x + 1) / 2 * r.width, y: r.top + (1 - p.y) / 2 * r.height };
    };
  }

  return {
    hasMonitor: !!monitor,
    get docked() { return rig.docked; },
    /** Lift a part (or none) and frame it. dock: also move in on the monitor. */
    show(id, { dock = false } = {}) {
      selected = id && parts[id] ? id : null;
      if (dock && monitor) rig.dock();
      else if (selected) rig.part(parts[selected]);
      else rig.home();
    },
    setDock(on) { if (!monitor) return; if (on) rig.dock(); else if (selected) rig.part(parts[selected]); else rig.home(); },
    hint(id) { hinted = id || null; },
  };
}
