// Byte, a pocket pet on a chain at the corner of the monitor. An original egg-shaped toy.
// It is happy when a visitor comes back and hungry after a week away; clicking it feeds it.
import * as THREE from 'three';
import { add, cyl } from './helpers.js';
import { sys, sfx } from '../system.js';

const DAY = 864e5, HUNGRY_AFTER = 7;
const FACES = {
  happy:  ['..k......k..', '.k.k....k.k.', '............', '..k......k..', '...kkkkkk...'],
  blink:  ['............', '.kkk....kkk.', '............', '..k......k..', '...kkkkkk...'],
  hungry: ['.kk......kk.', '.kk......kk.', '............', '...kkkkkk...', '..k......k..'],
  eat:    ['..k......k..', '.k.k....k.k.', '....kkkk....', '....k..k....', '....kkkk....'],
};

export function buildPet(head, { reduce }) {
  const seen = +sys.store.get('pet-care') || 0, away = seen ? Math.floor((Date.now() - seen) / DAY) : 0;
  let mood = away >= HUNGRY_AFTER ? 'hungry' : 'happy', eating = 0, fed = false;
  if (mood === 'happy') sys.store.set('pet-care', Date.now());       // a hungry pet stays hungry until somebody feeds it

  const pivot = new THREE.Group();
  pivot.position.set(-21.6, 27.5, 8.6); pivot.rotation.x = 0.2;      // hangs straight down although the monitor leans back
  pivot.userData = { id: 'pet' };
  head.add(pivot);
  const steel = new THREE.MeshStandardMaterial({ color: 0xb9c0c4, metalness: 0.6, roughness: 0.35 });
  const hook = cyl(head, 0.22, 4.4, steel, -19.8, 27.6, 8.6); hook.rotation.z = Math.PI / 2;
  for (let i = 0; i < 6; i++) {
    const l = add(pivot, new THREE.TorusGeometry(0.36, 0.1, 6, 12), steel, 0, -0.5 - i * 0.56, 0);
    l.rotation.y = i % 2 ? Math.PI / 2 : 0;
  }
  const egg = new THREE.Group(); egg.position.set(0, -7, 0); egg.rotation.y = 0.3; pivot.add(egg);
  const shell = new THREE.MeshStandardMaterial({ color: 0xff7a1a, roughness: 0.4 });
  add(egg, new THREE.SphereGeometry(3, 28, 20), shell, 0, 0, 0).scale.set(0.92, 1.12, 0.42);
  add(egg, new THREE.TorusGeometry(0.45, 0.14, 8, 16), steel, 0, 3.6, 0);

  const cv = document.createElement('canvas'); cv.width = 128; cv.height = 112;
  const g = cv.getContext('2d'), tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace; tex.magFilter = THREE.NearestFilter;
  const rim = add(egg, new THREE.BoxGeometry(3.7, 3.3, 0.3), 0xfff3d6, 0, 0.35, 1.12); rim.castShadow = false;
  const lcd = add(egg, new THREE.PlaneGeometry(3.1, 2.7), new THREE.MeshBasicMaterial({ map: tex }), 0, 0.35, 1.29); lcd.castShadow = false;
  [-1, 0, 1].forEach(i => { cyl(egg, 0.3, 0.3, 0x2d4ea3, i, i ? -1.85 : -2.05, 1.02).rotation.x = Math.PI / 2; });

  let shown = '';
  function draw(face, dy) {
    if (shown === face + dy) return; shown = face + dy;
    g.fillStyle = '#b9cc9a'; g.fillRect(0, 0, 128, 112);
    g.fillStyle = '#26331c';
    const px = (x, y, w = 1, h = 1) => g.fillRect(x * 6 + 4, y * 6 + 4 + dy, w * 6, h * 6);
    px(4, 2, 12, 1); px(4, 14, 12, 1); px(3, 3, 1, 11); px(16, 3, 1, 11);    // body
    px(5, 0, 2, 2); px(13, 0, 2, 2); px(5, 15, 2, 1); px(13, 15, 2, 1);      // ears and feet
    FACES[face].forEach((r, y) => [...r].forEach((c, x) => { if (c === 'k') px(x + 4, y + 6); }));
    tex.needsUpdate = true;
  }

  return {
    tip: () => (eating ? 'Byte → nom nom nom' : mood === 'hungry' ? `Byte → hungry, you were away ${away} days. Click to feed` : fed ? 'Byte → full and happy' : away ? 'Byte → happy you came back' : 'Byte the pocket pet → click to feed'),
    feed() { mood = 'happy'; fed = true; eating = performance.now() + 1800; sys.store.set('pet-care', Date.now()); sfx.ding(); },
    update(t) {
      if (eating && performance.now() > eating) eating = 0;
      const beat = Math.floor(t / 420) % 2;
      const face = eating ? (beat || reduce ? 'eat' : 'happy') : mood === 'happy' && !reduce && t % 4200 < 220 ? 'blink' : mood;
      draw(face, reduce ? 0 : beat * (mood === 'hungry' ? 2 : 6));
      if (!reduce) pivot.rotation.z = Math.sin(t / 1500) * 0.035;
    },
  };
}
