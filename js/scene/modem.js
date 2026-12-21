// An external 56K modem on the desk, left of the PC. Clicking it opens Contact; its lights
// flicker while the Contact window dials out.
import * as THREE from 'three';
import { box, cyl, tube, label } from './helpers.js';

const LEDS = ['HS', 'AA', 'CD', 'OH', 'RD', 'SD', 'TR', 'MR'];

export function buildModem(scene) {
  const g = new THREE.Group();
  g.position.set(-41, 0, 0); g.rotation.y = 0.6; g.scale.setScalar(1.2);
  g.userData = { id: 'dialup' };
  scene.add(g);

  const shellMat = new THREE.MeshStandardMaterial({ color: 0x2b2d31, roughness: 0.55 });
  const topMat = new THREE.MeshStandardMaterial({ color: 0x34373c, roughness: 0.5 });
  box(g, 12.4, 2, 8.2, shellMat, 0, 1.25, 0);
  box(g, 11.6, 0.3, 7.4, topMat, 0, 2.38, -0.1);                                  // raised top panel
  for (let i = 0; i < 5; i++) box(g, 3.2, 0.06, 0.28, 0x1c1d20, 3.4, 2.56, -2.6 + i * 0.7);   // vent slits
  label(g, 'U.S. ROBOTICS · SPORTSTER 56K', 7, 1, -2.4, 2.54, 1.6, { bg: '#34373c', fg: '#a9afb5' });
  [[-5.4, -3.4], [5.4, -3.4], [-5.4, 3.4], [5.4, 3.4]].forEach(([x, z]) => cyl(g, 0.5, 0.25, 0x111111, x, 0.13, z));

  // front strip: eight lights with their names printed below
  box(g, 11.2, 0.9, 0.12, 0x17181b, 0, 1.45, 4.12);
  const leds = {};
  LEDS.forEach((l, i) => {
    const x = -4.9 + i * 1.4;
    const m = new THREE.MeshStandardMaterial({ color: 0x1c3324, emissive: 0x3ddc68, emissiveIntensity: 0 });
    const led = box(g, 0.5, 0.36, 0.14, m, x, 1.55, 4.2); led.castShadow = false;
    leds[l] = m;
  });
  label(g, LEDS.join('   '), 11, 0.4, 0, 0.82, 4.13, { bg: '#2b2d31', fg: '#9aa0a6', face: 'front' });

  // serial cable to the back of the PC, phone cord off the desk
  tube(scene, [[-41.5, 1.2, -4.2], [-36, 0.4, -10], [-28, 0.4, -14], [-20, 2, -20.5]], 0.3, 0x8a8f92);
  tube(scene, [[-47.5, 1.2, 0], [-50, 0.4, -5], [-54, 0.4, -10], [-62, 0.4, -12]], 0.16, 0xd9d4c4);

  let dialing = 0, powered = true;
  const set = (l, on) => { leds[l].emissiveIntensity = on ? 1.1 : 0; leds[l].color.set(on ? 0x3ddc68 : 0x1c3324); };
  return {
    group: g,
    /** true while Contact dials; the carrier lights come on after the handshake. */
    dial(on) { dialing = on ? performance.now() : 0; },
    power(on) { powered = on; },
    update(t, spd = 1) {
      const up = dialing && t - dialing > 2600 * spd;
      set('TR', powered); set('MR', powered);
      set('HS', !!dialing); set('OH', !!dialing); set('CD', !!up); set('AA', !!up);
      const blink = dialing && Math.floor(t / (90 * spd)) % 2;
      set('SD', !!dialing && (blink ? Math.sin(t / 37) > 0 : Math.sin(t / 53) > 0.3));
      set('RD', !!dialing && (blink ? Math.cos(t / 41) > 0.2 : Math.sin(t / 29) > 0));
    },
  };
}
