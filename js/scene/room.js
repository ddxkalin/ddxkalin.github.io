// The late-night desk the machine sits on: wall, window, desk, lamp and props.
// Nothing here is selectable; picking ignores it.
import * as THREE from 'three';
import { C, add, box, cyl, tube, glow } from './helpers.js';

export const ROOM_BG = 0x10171b;               // page background and fog colour (see css --room)

/** Draw on a canvas and return it as a texture. */
function paint(w, h, draw, { repeat, srgb = true } = {}) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  draw(cv.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(cv);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  return t;
}
const rand = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(1997);   // stable "random"

const std = (opts) => new THREE.MeshStandardMaterial({ roughness: 0.85, metalness: 0.02, ...opts });
const quiet = m => { m.traverse(o => { o.raycast = () => {}; }); return m; };

export function buildRoom(scene, { flat }) {
  const room = new THREE.Group(); scene.add(room);

  /* ------------------------------------------------------------ desk + mat */
  const wood = paint(512, 512, (g, w, h) => {
    g.fillStyle = '#5a3d2b'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 140; i++) {                        // grain
      const y = rand() * h, a = 0.05 + rand() * 0.12;
      g.strokeStyle = rand() > 0.5 ? `rgba(30,16,8,${a})` : `rgba(140,96,62,${a})`;
      g.lineWidth = 1 + rand() * 3;
      g.beginPath(); g.moveTo(0, y);
      for (let x = 0; x <= w; x += 32) g.lineTo(x, y + Math.sin(x / 70 + i) * 4);
      g.stroke();
    }
  }, { repeat: [3, 2] });
  const desk = box(room, 170, 3, 82, std({ map: wood, roughness: 0.6 }), 25, -1.5, -1);
  desk.castShadow = false;
  box(room, 170, 0.8, 1.2, std({ color: 0x3b2619 }), 25, -0.4, 40);          // front lip

  const matTex = paint(512, 512, (g, w, h) => {
    g.fillStyle = '#2c4249'; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(150,190,196,.16)'; g.lineWidth = 2;
    for (let i = 0; i <= w; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, h); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(w, i); g.stroke(); }
  }, { repeat: [4, 3.5] });
  box(room, 58, 0.25, 50, std({ map: matTex, roughness: 0.95 }), -1, 0.1, 2);   // anti-static mat under the PC

  /* ------------------------------------------------------------------ walls */
  const paper = paint(256, 256, (g, w, h) => {
    g.fillStyle = '#1d2c34'; g.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 32) { g.fillStyle = 'rgba(255,255,255,.025)'; g.fillRect(x, 0, 14, h); }
    for (let i = 0; i < 90; i++) { g.fillStyle = 'rgba(160,200,210,.05)'; g.fillRect(rand() * w, rand() * h, 3, 3); }
  }, { repeat: [10, 6] });
  const wallMat = std({ map: paper, roughness: 1 });
  const back = add(room, new THREE.PlaneGeometry(320, 160), wallMat, 30, 78, -42);
  back.castShadow = false;
  const side = add(room, new THREE.PlaneGeometry(200, 160), wallMat, -60, 78, 50);
  side.rotation.y = Math.PI / 2; side.castShadow = false;
  box(room, 320, 4, 1.5, std({ color: 0x2a3a42 }), 30, 2, -41.3).castShadow = false;   // skirting where desk meets wall

  /* --------------------------------------------------- window with blinds */
  const night = paint(512, 384, (g, w, h) => {
    const sky = g.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#0a1230'); sky.addColorStop(0.65, '#1d2a5a'); sky.addColorStop(1, '#3b3560');
    g.fillStyle = sky; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(255,255,255,${0.3 + rand() * 0.6})`; g.fillRect(rand() * w, rand() * h * 0.55, 1.5, 1.5); }
    g.fillStyle = '#f3efd8'; g.beginPath(); g.arc(w * 0.78, h * 0.42, 18, 0, 7); g.fill();        // moon
    g.fillStyle = '#16204a'; g.beginPath(); g.arc(w * 0.78 + 8, h * 0.42 - 4, 16, 0, 7); g.fill();
    let x = 0;                                                                                       // skyline
    while (x < w) {
      const bw = 26 + rand() * 50, bh = h * (0.18 + rand() * 0.42);
      g.fillStyle = '#0b0f1c'; g.fillRect(x, h - bh, bw, bh);
      for (let wy = h - bh + 8; wy < h - 6; wy += 11) for (let wx = x + 5; wx < x + bw - 6; wx += 9)
        if (rand() > 0.72) { g.fillStyle = rand() > 0.3 ? 'rgba(255,196,110,.85)' : 'rgba(140,200,255,.8)'; g.fillRect(wx, wy, 4, 5); }
      x += bw + 2;
    }
    for (let y = 0; y < h * 0.3; y += 16) {                                                         // blinds, pulled a third of the way up
      g.fillStyle = 'rgba(196,188,160,.95)'; g.fillRect(0, y, w, 13);
      g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(0, y + 13, w, 2);
    }
  });
  const win = new THREE.Group(); win.position.set(4, 28, -41.6); room.add(win);
  add(win, new THREE.PlaneGeometry(44, 33), new THREE.MeshBasicMaterial({ map: night, toneMapped: false }), 0, 0, 0).castShadow = false;
  const frame = std({ color: 0xcfc6ad });
  box(win, 47, 1.6, 1.2, frame, 0, 17.2, 0.4); box(win, 47, 1.6, 1.2, frame, 0, -17.2, 0.4);
  box(win, 1.6, 36, 1.2, frame, -23.2, 0, 0.4); box(win, 1.6, 36, 1.2, frame, 23.2, 0, 0.4);
  box(win, 1.2, 33, 0.8, frame, 0, 0, 0.3);
  box(win, 50, 1.2, 3.5, frame, 0, -18.4, 1.6);                                                     // sill
  tube(win, [[17, 17, 0.8], [17.4, 2, 1.2], [17, -8, 1]], 0.12, 0xcfc6ad);                          // blind cord

  /* ------------------------------------------------------------------ poster */
  const posterTex = paint(360, 500, (g, w, h) => {
    g.fillStyle = '#0d0d2a'; g.fillRect(0, 0, w, h);
    const sun = g.createLinearGradient(0, 120, 0, 300);
    sun.addColorStop(0, '#ffd34d'); sun.addColorStop(1, '#ff4f7b');
    g.fillStyle = sun; g.beginPath(); g.arc(w / 2, 230, 105, Math.PI, 0); g.fill();
    g.fillStyle = '#0d0d2a'; for (let y = 160, s = 3; y < 232; y += 14, s += 1.5) g.fillRect(0, y, w, s);   // sunset stripes
    g.strokeStyle = '#d14dff'; g.lineWidth = 2;                                                     // perspective grid
    for (let i = -8; i <= 8; i++) { g.beginPath(); g.moveTo(w / 2 + i * 12, 232); g.lineTo(w / 2 + i * 60, h - 110); g.stroke(); }
    for (let y = 236, d = 4; y < h - 110; y += d, d *= 1.35) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    g.fillStyle = '#e9e4d6'; g.textAlign = 'center';
    g.font = '64px VT323, monospace'; g.fillText('HELLO,', w / 2, h - 58);
    g.fillText('WORLD', w / 2, h - 14);
    g.font = '22px VT323, monospace'; g.fillStyle = '#ffd34d'; g.fillText('C:\\> RUN', w / 2, 60);
  });
  const poster = new THREE.Group(); poster.position.set(-38, 28, -41.5); poster.rotation.z = 0.02; room.add(poster);
  add(poster, new THREE.PlaneGeometry(22, 30.5), std({ map: posterTex, roughness: 0.7 }), 0, 0, 0).castShadow = false;
  [[-10, 14], [10, 14]].forEach(([x, y]) => add(poster, new THREE.SphereGeometry(0.5, 10, 8), 0xd23b3b, x, y, 0.3));

  /* -------------------------------------------------------------- desk lamp */
  const lamp = new THREE.Group(); lamp.position.set(-44, 0, -24); lamp.rotation.y = 0.7; room.add(lamp);
  const black = 0x1d1f22;
  cyl(lamp, 4.2, 1.2, black, 0, 0.6, 0);
  const a1 = cyl(lamp, 0.45, 20, black, 0, 10, 2.5); a1.rotation.x = 0.28;
  cyl(lamp, 0.9, 1.6, black, 0, 19.6, 5.2).rotation.z = Math.PI / 2;
  const a2 = cyl(lamp, 0.45, 18, black, 0, 22, 13.5); a2.rotation.x = 1.25;
  const shade = add(lamp, new THREE.ConeGeometry(4.2, 6, 24, 1, true), std({ color: 0x9b2f2f, side: THREE.DoubleSide, roughness: 0.5 }), 0, 22.5, 22);
  shade.rotation.x = -0.6;
  add(lamp, new THREE.SphereGeometry(1.4, 16, 12), glow(0xffd58a, 2.5), 0, 21.2, 23).castShadow = false;
  const lampLight = new THREE.SpotLight(0xffb565, 900, 120, 0.75, 0.6, 1.6);
  lampLight.position.set(0, 21, 23); lamp.add(lampLight);
  lampLight.target.position.set(0, -10, 34); lamp.add(lampLight.target);

  /* ------------------------------------------------------------------ props */
  // coffee mug
  const mug = new THREE.Group(); mug.position.set(-32, 0, 26); room.add(mug);
  add(mug, new THREE.CylinderGeometry(2.3, 2.1, 5.2, 24, 1, true), std({ color: 0xb23a3a, side: THREE.DoubleSide, roughness: 0.35 }), 0, 2.6, 0);
  cyl(mug, 2.1, 0.3, 0xb23a3a, 0, 0.15, 0);
  cyl(mug, 2.15, 0.2, 0x2a170d, 0, 4.4, 0);                                                        // coffee
  add(mug, new THREE.TorusGeometry(1.4, 0.35, 8, 20, Math.PI), 0xb23a3a, 2.3, 2.7, 0).rotation.z = -Math.PI / 2;

  // stack of 3.5" floppies
  const disks = new THREE.Group(); disks.position.set(30, 0, 21); disks.rotation.y = -0.25; room.add(disks);
  [0x1c1c1c, 0x2d4ea3, 0xd8cdb0, 0x1c1c1c, 0xb23a3a].forEach((c, i) => {
    const d = box(disks, 9, 0.34, 9.3, c, (rand() - 0.5) * 0.8, 0.2 + i * 0.36, (rand() - 0.5) * 0.8);
    d.rotation.y = (rand() - 0.5) * 0.25;
  });
  box(disks, 5, 0.06, 3, 0xaab1b4, 0, 1.96, -3);
  box(disks, 6.2, 0.06, 4, 0xf2efe4, 0, 1.96, 1.8);

  // power strip with cables to the PC and the monitor
  const strip = new THREE.Group(); strip.position.set(22, 0, -36); room.add(strip);
  box(strip, 18, 1.6, 3.2, 0xe8e3d3, 0, 0.8, 0);
  box(strip, 1.4, 0.6, 1, glow(0xff4a3a, 1.2), -7.6, 1.7, 0);
  for (let i = 0; i < 4; i++) box(strip, 1.8, 0.2, 1.4, 0x8d887a, -4 + i * 3.4, 1.65, 0);
  tube(room, [[16, 1.2, -20.2], [15, 1, -25], [17, 0.6, -33], [18.6, 1.6, -36]], 0.35, 0x24272a);   // PC
  tube(room, [[12, 1.2, -36], [0, 0.5, -38], [-20, 0.5, -40], [-60, 0.5, -41]], 0.35, 0x24272a);   // to the wall socket

  if (!flat) {
    // keyboard in front of the monitor
    const kb = new THREE.Group(); kb.position.set(50, 0, 15); kb.rotation.y = 0.15; room.add(kb);
    const base = box(kb, 31, 1.8, 11.5, C.BEIGE, 0, 0.9, 0); base.rotation.x = -0.05;
    const keyGeo = new THREE.BoxGeometry(1.5, 0.7, 1.5);
    const keys = new THREE.InstancedMesh(keyGeo, std({ color: 0xece5cf }), 90);
    keys.castShadow = true;
    const m4 = new THREE.Matrix4(); let k = 0;
    for (let r = 0; r < 5; r++) for (let c = 0; c < 16; c++) {
      if (r === 4 && c > 3 && c < 11) continue;                                                  // spacebar gap
      m4.makeTranslation(-13 + c * 1.75 + (r % 2) * 0.4, 2.05 + r * 0.06, 3.9 - r * 1.85);
      keys.setMatrixAt(k++, m4);
    }
    keys.count = k; kb.add(keys);
    box(kb, 11.5, 0.7, 1.5, 0xece5cf, -1.6, 2.05, -3.5);                                         // spacebar
    tube(room, [[50, 1.2, 9.5], [49, 0.6, 4], [51, 0.5, -10], [53, 0.6, -22]], 0.3, 0xcfc6ad);

    // mouse on a pad
    box(room, 14, 0.25, 11, std({ color: 0x232a55, roughness: 1 }), 73, 0.12, 15).castShadow = false;
    const mouse = add(room, new THREE.SphereGeometry(2, 18, 12), std({ color: 0xe6dfc8, roughness: 0.5 }), 73, 0.9, 15);
    mouse.scale.set(1, 0.55, 1.45);
    tube(room, [[73, 1, 12], [72, 0.5, 6], [64, 0.5, -4], [58, 0.6, -14]], 0.22, 0xcfc6ad);

    // CRT spill: the screen tints the desk in front of it
    var crtLight = new THREE.PointLight(0x5a78ff, 160, 70, 1.4);
    crtLight.position.set(52, 18, 8); room.add(crtLight);
  }

  quiet(room);

  return {
    update(t) {
      if (crtLight) crtLight.intensity = 150 + Math.sin(t / 90) * 6 + Math.sin(t / 1300) * 10;      // faint CRT flicker
    },
  };
}

/** A sticky note on the monitor bezel. Added to the monitor head group. */
export function stickyNote(head, text, x, y) {
  const tex = paint(256, 256, (g, w, h) => {
    g.fillStyle = '#ffe873'; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(0,0,0,.06)'; g.fillRect(0, 0, w, 34);
    g.fillStyle = '#2b2b6e'; g.textAlign = 'center';
    g.font = '52px VT323, monospace';
    text.split('\n').forEach((l, i, a) => g.fillText(l, w / 2, h / 2 + 18 + (i - (a.length - 1) / 2) * 56));
  });
  const n = add(head, new THREE.PlaneGeometry(6, 6), std({ map: tex, roughness: 0.9 }), x, y, 9.1);
  n.rotation.z = -0.12; n.castShadow = false; n.raycast = () => {};
  return n;
}
