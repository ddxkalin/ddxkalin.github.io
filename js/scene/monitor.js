// The CRT monitor, its HTML screen placed in 3D, and the VGA cable to the video card.
import * as THREE from 'three';
import { CSS3DRenderer, CSS3DObject } from 'three/addons/renderers/CSS3DRenderer.js';
import { C, box, cyl, tube, label, glow } from './helpers.js';
import { SLOTS } from './machine.js';
import { stickyNote } from './room.js';

export const SCREEN_PX = { w: 640, h: 480 };
export const SCREEN_W = 29.4;                                  // world units
export const SCREEN_H = SCREEN_W * SCREEN_PX.h / SCREEN_PX.w;

export function buildMonitor(scene, shell, screenEl, stageEl) {
  const { BEIGE, BEIGE2 } = C;
  const mon = new THREE.Group();
  mon.position.set(50, 0, -3); mon.rotation.y = 0.15;
  mon.userData = { id: 'monitor' };
  scene.add(mon);

  cyl(mon, 9, 1, BEIGE2, 0, 0.5, -4);
  cyl(mon, 4.2, 4, BEIGE2, 0, 3, -4);
  const head = new THREE.Group(); head.position.set(0, 5, -4); head.rotation.x = -0.2; mon.add(head);
  box(head, 36, 29, 9, BEIGE, 0, 14.5, 4.5);
  box(head, 31, 25, 12, BEIGE2, 0, 14.5, -6);
  box(head, 23, 19, 9, BEIGE2, 0, 14, -16);
  box(head, 30.4, 23.2, 0.4, 0x10131a, 0, 15.8, 9.05);
  const glass = box(head, 30, 22.8, 0.1, new THREE.MeshBasicMaterial({ color: 0x0b0e11 }), 0, 15.8, 9.3);
  label(head, 'KALIN STOEV · VISION 15', 10, 1, -9.5, 2.2, 9.03, { bg: '#d8cdb0', fg: '#8e8469', face: 'front' });
  const led = box(head, 0.6, 0.6, 0.2, glow(0x3ddc68), 13.5, 2.2, 9.05);
  const powerBtn = cyl(head, 0.9, 0.4, BEIGE2, 10.5, 2.2, 9.1); powerBtn.rotation.x = Math.PI / 2;
  powerBtn.userData = { id: 'monpower' };
  const degauss = cyl(head, 0.7, 0.4, BEIGE2, 7.6, 2.2, 9.1); degauss.rotation.x = Math.PI / 2;   // the most satisfying button on a CRT
  degauss.userData = { id: 'degauss' };
  label(head, 'DEGAUSS', 2.4, 0.45, 7.6, 0.95, 9.03, { bg: '#d8cdb0', fg: '#8e8469', face: 'front' });

  stickyNote(head, 'go to\ngym!', 11.5, 30.6);

  const css = new CSS3DObject(screenEl);
  screenEl.classList.add('crt');
  css.position.set(0, 15.8, 9.4);
  css.scale.setScalar(SCREEN_W / SCREEN_PX.w);
  head.add(css);

  const cssRenderer = new CSS3DRenderer();
  cssRenderer.domElement.className = 'css3d';
  stageEl.append(cssRenderer.domElement);

  mon.updateMatrixWorld(true);
  const center = css.getWorldPosition(new THREE.Vector3());
  const normal = css.getWorldDirection(new THREE.Vector3());

  // VGA: blue plug on the Voodoo's bracket, cable along the mat, into the back of the monitor
  box(shell, 1.7, 1.1, 1.4, 0x2a5db0, SLOTS[3], 5.2, -20.7);
  tube(shell, [[SLOTS[3], 5.2, -21.3], [-12, 1.2, -25], [-6, 0.5, -29], [20, 0.5, -31], [40, 0.5, -31], [46.5, 3, -30], [47, 13, -26.5]], 0.45, 0x8a8f92);

  return { mon, head, css, cssRenderer, center, normal, glass, led };
}
