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

export function buildRoom(scene, { flat, reduce = false }) {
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
  // An original vintage screen-print in the custom-motorcycle tradition: a café racer against a
  // halftone sun. Lettering is set in system fonts; no brand logo is reproduced.
  const posterTex = paint(720, 1000, (g, w, h) => {
    const paper = '#ece2cb', ink = '#1d1a16', rust = '#b5472a', teal = '#2e6a66';
    g.fillStyle = paper; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(90,70,40,${rand() * 0.08})`; g.fillRect(rand() * w, rand() * h, 1 + rand() * 2, 1 + rand() * 2); }
    g.strokeStyle = ink; g.lineWidth = 6; g.strokeRect(24, 24, w - 48, h - 48);
    g.lineWidth = 2; g.strokeRect(38, 38, w - 76, h - 76);

    // lettering
    const condensed = 'Impact, "Haettenschweiler", "Arial Narrow Bold", "Arial Narrow", sans-serif';
    g.textAlign = 'center'; g.fillStyle = ink;
    g.font = `118px ${condensed}`; g.fillText('DEUS EX', w / 2, 170);
    g.font = `150px ${condensed}`; g.fillText('MACHINA', w / 2, 310);
    g.fillStyle = rust; g.fillRect(70, 336, w - 140, 6);
    g.fillStyle = ink; g.font = `600 26px "IBM Plex Sans", Arial, sans-serif`;
    g.fillText('CUSTOM MOTORCYCLES  ·  CAFÉ RACERS', w / 2, 380);

    // halftone sun
    const sx = w / 2, sy = 600, sr = 205;
    for (let y = sy - sr; y < sy + sr; y += 11) for (let x = sx - sr; x < sx + sr; x += 11) {
      const d = Math.hypot(x - sx, y - sy) / sr;
      if (d < 1) { g.fillStyle = rust; g.beginPath(); g.arc(x, y, 5.2 * (1 - d * 0.55), 0, 7); g.fill(); }
    }
    g.fillStyle = teal; g.fillRect(56, 742, w - 112, 10);                                        // road

    // café racer, side view, facing right
    g.save(); g.translate(0, 14); g.strokeStyle = ink; g.fillStyle = ink; g.lineCap = 'round'; g.lineJoin = 'round';
    const wheel = (cx, cy) => {
      g.lineWidth = 30; g.beginPath(); g.arc(cx, cy, 88, 0, 7); g.stroke();                         // fat tyre
      g.lineWidth = 2; g.strokeStyle = paper;
      for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2; g.beginPath(); g.moveTo(cx + Math.cos(a) * 80, cy + Math.sin(a) * 80); g.lineTo(cx + Math.cos(a) * 96, cy + Math.sin(a) * 96); g.stroke(); }   // tread
      g.lineWidth = 4; g.beginPath(); g.arc(cx, cy, 70, 0, 7); g.stroke();                          // rim
      g.strokeStyle = ink; g.lineWidth = 1.8;
      for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2; g.beginPath(); g.moveTo(cx + Math.cos(a) * 14, cy + Math.sin(a) * 14); g.lineTo(cx + Math.cos(a + 0.6) * 68, cy + Math.sin(a + 0.6) * 68); g.stroke(); }
      g.beginPath(); g.arc(cx, cy, 18, 0, 7); g.fill();
      g.fillStyle = paper; g.beginPath(); g.arc(cx, cy, 6, 0, 7); g.fill(); g.fillStyle = ink;
    };
    wheel(200, 636); wheel(530, 636);
    // fenders
    g.lineWidth = 9; g.beginPath(); g.arc(530, 636, 108, -Math.PI * 0.92, -Math.PI * 0.42); g.stroke();
    g.beginPath(); g.arc(200, 636, 108, -Math.PI * 0.78, -Math.PI * 0.5); g.stroke();
    // twin fork tubes and the frame
    g.lineWidth = 11; g.beginPath(); g.moveTo(530, 636); g.lineTo(474, 418); g.stroke();
    g.strokeStyle = paper; g.lineWidth = 3; g.beginPath(); g.moveTo(524, 610); g.lineTo(478, 432); g.stroke(); g.strokeStyle = ink;
    g.lineWidth = 12; g.beginPath(); g.moveTo(200, 636); g.lineTo(336, 606); g.stroke();             // swingarm
    g.lineWidth = 10; g.beginPath(); g.moveTo(236, 610); g.lineTo(262, 486); g.stroke();             // shock
    g.lineWidth = 7; g.beginPath(); g.moveTo(262, 486); g.lineTo(474, 452); g.moveTo(470, 450); g.lineTo(426, 560); g.moveTo(336, 606); g.lineTo(426, 600); g.stroke();   // frame rails
    // big finned engine: crankcase, tilted cylinder and head, carburettor
    g.beginPath(); g.moveTo(312, 548); g.lineTo(440, 548); g.lineTo(450, 600); g.quadraticCurveTo(380, 640, 306, 604); g.closePath(); g.fill();
    g.save(); g.translate(384, 528); g.rotate(-0.18);
    g.fillRect(-46, -58, 92, 64);
    g.strokeStyle = paper; g.lineWidth = 3.5; for (let y = -50; y < 4; y += 9) { g.beginPath(); g.moveTo(-52, y); g.lineTo(52, y); g.stroke(); }
    g.restore();
    g.beginPath(); g.ellipse(304, 520, 18, 13, 0, 0, 7); g.fill();                                   // carburettor
    g.lineWidth = 6; g.beginPath(); g.moveTo(318, 522); g.lineTo(344, 524); g.stroke();
    // upswept exhaust with a megaphone silencer
    g.lineWidth = 15; g.beginPath(); g.moveTo(430, 536); g.quadraticCurveTo(470, 600, 380, 626); g.quadraticCurveTo(270, 648, 196, 560); g.stroke();
    g.beginPath(); g.moveTo(206, 572); g.lineTo(150, 512); g.lineTo(130, 528); g.lineTo(186, 588); g.closePath(); g.fill();
    // tank with stripe, café seat with hump
    g.beginPath(); g.moveTo(292, 474); g.quadraticCurveTo(306, 404, 382, 400); g.quadraticCurveTo(462, 398, 474, 452); g.lineTo(292, 482); g.closePath(); g.fill();
    g.fillStyle = rust; g.beginPath(); g.moveTo(320, 444); g.quadraticCurveTo(384, 418, 452, 428); g.lineTo(450, 444); g.quadraticCurveTo(384, 436, 322, 460); g.closePath(); g.fill();
    g.fillStyle = paper; g.beginPath(); g.ellipse(424, 418, 6, 4, -0.2, 0, 7); g.fill(); g.fillStyle = ink;   // fuel cap
    g.beginPath(); g.moveTo(292, 480); g.lineTo(206, 486); g.quadraticCurveTo(168, 480, 172, 438); g.quadraticCurveTo(196, 428, 226, 450); g.lineTo(292, 456); g.closePath(); g.fill();
    // clip-on bar, mirror, round headlight with its bucket
    g.lineWidth = 7; g.beginPath(); g.moveTo(474, 430); g.lineTo(436, 444); g.stroke();
    g.lineWidth = 3; g.beginPath(); g.moveTo(468, 428); g.lineTo(456, 396); g.stroke(); g.beginPath(); g.ellipse(454, 392, 9, 6, 0, 0, 7); g.fill();
    g.beginPath(); g.arc(500, 436, 27, 0, 7); g.fill();
    g.fillStyle = paper; g.beginPath(); g.arc(508, 436, 16, 0, 7); g.fill();
    g.fillStyle = ink; g.beginPath(); g.arc(512, 432, 5, 0, 7); g.fill();
    g.restore();

    g.fillStyle = ink; g.font = `64px ${condensed}`; g.fillText('RIDE IT LIKE YOU BUILT IT', w / 2, 870);
    g.fillStyle = rust; g.font = `600 22px "IBM Plex Sans", Arial, sans-serif`; g.fillText('SHED · GARAGE · OPEN ROAD', w / 2, 918);
  });
  const poster = new THREE.Group(); poster.position.set(-38, 22.5, -41.5); poster.rotation.z = 0.02; poster.scale.setScalar(0.88); room.add(poster);
  add(poster, new THREE.PlaneGeometry(22, 30.5), std({ map: posterTex, roughness: 0.8 }), 0, 0, 0).castShadow = false;
  [[-10, 14], [10, 14]].forEach(([x, y]) => add(poster, new THREE.SphereGeometry(0.5, 10, 8), 0xd23b3b, x, y, 0.3));

  /* ---------------------------------------------------- manuals by the lamp */
  const manuals = new THREE.Group(); manuals.position.set(-51, 0, -12.5); manuals.rotation.y = 0.72; manuals.scale.setScalar(0.88); room.add(manuals);
  const pages = std({ map: paint(128, 64, (g, w, h) => {
    g.fillStyle = '#e6dcc0'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(90,70,40,.25)';
    for (let y = 2; y < h; y += 5) g.fillRect(0, y, w, 1);
  }) });
  let pile = 0;
  [['TCP/IP at 3 AM', 'Third sleepless edition', '#1f5a3c', '#f2e9c9', 3.6, 17, 0.04],
    ['Regex for the Brave', '^(?:abandon)\\s+hope$', '#23408f', '#ffe873', 3, 16, -0.1],
    ['Pointers & Pain', 'Now with segmentation faults', '#8f2424', '#fff3d6', 3.4, 15.4, 0.12]].forEach(([name, sub, bg, fg, h, w, turn]) => {
    const spine = std({ roughness: 0.6, map: paint(1024, Math.round(1024 * h / w), (g, W, H) => {
      g.fillStyle = bg; g.fillRect(0, 0, W, H);
      g.fillStyle = fg; g.fillRect(34, 0, 10, H); g.fillRect(W - 44, 0, 10, H);
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.font = '700 88px "IBM Plex Sans", Arial, sans-serif'; g.fillText(name, W / 2, H * 0.4);
      g.font = '600 34px "IBM Plex Sans", Arial, sans-serif'; g.fillText(sub, W / 2, H * 0.8);
    }) });
    const cover = std({ color: bg, roughness: 0.6 });
    add(manuals, new THREE.BoxGeometry(w, h, 11.5), [pages, pages, cover, cover, spine, pages], 0, pile + h / 2, 0).rotation.y = turn;
    pile += h;
  });

  /* -------------------------------------------------------------- desk lamp */
  // The future as 1969 saw it: a flying-saucer shade on a chrome tulip foot, a ring of light around the stem.
  const lamp = new THREE.Group(); lamp.position.set(-44, 0, -25); room.add(lamp);
  const lathe = (pts, mat) => add(lamp, new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), 56), mat, 0, 0, 0);
  const chrome = std({ color: 0xc3cbd0, metalness: 0.35, roughness: 0.22 });
  const lacquer = new THREE.MeshPhysicalMaterial({ color: 0xe8541c, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.12, side: THREE.DoubleSide });
  lathe([[0, 0], [5.6, 0], [5.8, 0.35], [5.3, 0.8], [3.2, 1.5], [1.7, 2.8], [1, 5], [0.75, 8], [0.75, 12], [1.1, 14], [2.4, 15.4]], chrome);
  lathe([[9.4, 16], [9.1, 16.9], [7.9, 18.2], [6, 19.4], [3.8, 20.2], [2.2, 20.5]], lacquer);
  lathe([[2.3, 20.4], [2.2, 21], [1.4, 21.5], [0, 21.7]], chrome);
  add(lamp, new THREE.TorusGeometry(9.4, 0.22, 10, 64), chrome, 0, 16, 0).rotation.x = Math.PI / 2;
  add(lamp, new THREE.SphereGeometry(8.7, 40, 14, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), glow(0xffc983, 1.5), 0, 16, 0).scale.y = 0.26;   // opal glass underneath
  add(lamp, new THREE.TorusGeometry(6.1, 0.16, 10, 64), chrome, 0, 19.36, 0).rotation.x = Math.PI / 2;                    // trim halfway up
  cyl(lamp, 0.12, 3.4, chrome, 0, 23.2, 0); add(lamp, new THREE.SphereGeometry(0.55, 20, 14), glow(0x59e6ff, 1.7), 0, 25.2, 0);   // antenna
  add(lamp, new THREE.TorusGeometry(2.7, 0.2, 10, 48), glow(0x59e6ff, 1.7), 0, 9, 0).rotation.x = Math.PI / 2;
  [0, 1, 2].forEach(i => { const s = cyl(lamp, 0.09, 2, chrome, Math.cos(i * 2.094) * 1.7, 9, Math.sin(i * 2.094) * 1.7); s.rotation.set(0, -i * 2.094, Math.PI / 2); });
  lamp.traverse(o => { o.castShadow = false; });
  const lampLight = new THREE.SpotLight(0xffb565, 1100, 120, 1.05, 0.7, 1.6);
  lampLight.position.set(0, 13.5, 0); lamp.add(lampLight);
  lampLight.target.position.set(9, -10, 16); lamp.add(lampLight.target);
  const lampGlow = new THREE.PointLight(0xffa04d, 160, 45, 1.6); lampGlow.position.set(0, 25, -4); lamp.add(lampGlow);      // spill on the wall

  /* ------------------------------------------------------------------ props */
  // coffee mug
  const mug = new THREE.Group(); mug.position.set(-32, 0, 26); room.add(mug);
  add(mug, new THREE.CylinderGeometry(2.3, 2.1, 5.2, 24, 1, true), std({ color: 0xb23a3a, side: THREE.DoubleSide, roughness: 0.35 }), 0, 2.6, 0);
  cyl(mug, 2.1, 0.3, 0xb23a3a, 0, 0.15, 0);
  cyl(mug, 2.15, 0.2, 0x2a170d, 0, 4.4, 0);                                                        // coffee
  add(mug, new THREE.TorusGeometry(1.4, 0.35, 8, 20, Math.PI), 0xb23a3a, 2.3, 2.7, 0).rotation.z = -Math.PI / 2;

  // stack of 3.5" floppies, with a 3" compact floppy half out of its card sleeve on top
  const disks = new THREE.Group(); disks.position.set(30, 0, 21); disks.rotation.y = -0.25; room.add(disks);
  [0x1c1c1c, 0x2d4ea3, 0xd8cdb0, 0xb23a3a].forEach((c, i) => {
    const d = box(disks, 9, 0.34, 9.3, c, (rand() - 0.5) * 0.8, 0.2 + i * 0.36, (rand() - 0.5) * 0.8);
    d.rotation.y = (rand() - 0.5) * 0.25;
  });
  const penned = '"Marker Felt", "Bradley Hand", "Segoe Print", "Comic Sans MS", cursive';
  const cf = new THREE.Group(); cf.position.set(2.2, 1.45, 0.3); cf.rotation.y = 0.3; disks.add(cf);
  const shellTex = paint(400, 500, (g, w, h) => {                                   // 80 × 100 mm hard case, seen from above
    g.fillStyle = '#1a1a1b'; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(255,255,255,.08)'; g.lineWidth = 2;                       // moulded grid
    for (let x = 14; x < w; x += 18) { g.beginPath(); g.moveTo(x, 20); g.lineTo(x, h * 0.56); g.stroke(); }
    for (let y = 20; y < h * 0.56; y += 18) { g.beginPath(); g.moveTo(8, y); g.lineTo(w - 8, y); g.stroke(); }
    g.fillStyle = '#c9c2a8'; g.beginPath(); g.arc(w * 0.64, h * 0.3, 30, 0, 7); g.fill();         // hub
    g.fillStyle = '#6f6a5c'; g.beginPath(); g.arc(w * 0.64, h * 0.3, 9, 0, 7); g.fill();
    // paper label, bottom right, filled in by hand
    const lx = w * 0.53, ly = h * 0.6, lw = w * 0.44, lh = h * 0.36;
    g.fillStyle = '#f3efe2'; g.fillRect(lx, ly, lw, lh);
    g.strokeStyle = '#5a78b4'; g.lineWidth = 2;
    for (let i = 1; i <= 4; i++) { g.beginPath(); g.moveTo(lx + 8, ly + i * lh / 4.6); g.lineTo(lx + lw - 8, ly + i * lh / 4.6); g.stroke(); }
    g.fillStyle = '#16233f'; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    const write = (t, size, y, rot) => { g.save(); g.translate(lx + lw / 2, y); g.rotate(rot); g.font = `700 ${size}px ${penned}`; g.fillText(t, 0, 0); g.restore(); };
    write('DirectX', 42, ly + lh * 0.4, -0.05);
    write('driver', 42, ly + lh * 0.82, -0.03);
  });
  const sleeveTex = paint(440, 520, (g, w, h) => {                                 // card sleeve; brand set in plain type, not the real logotype
    g.fillStyle = '#efece3'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(90,70,40,${rand() * 0.06})`; g.fillRect(rand() * w, rand() * h, 2 + rand() * 3, 2 + rand() * 3); }
    g.fillStyle = '#141414'; g.textAlign = 'left';
    g.font = '900 76px "Arial Black", "Helvetica Neue", Arial, sans-serif'; g.fillText('maxell', 22, 84);
    g.font = '600 19px Arial, sans-serif';
    ['COMPACT FLOPPY DISK', 'COMPACT-DISKETTE', 'DISQUETTE COMPACTE'].forEach((t, i) => g.fillText(t, 26, 118 + i * 23));
    g.fillStyle = '#d5232a'; g.font = '900 150px "Arial Black", "Helvetica Neue", Arial, sans-serif'; g.fillText('CF2', 18, 320);
    g.fillStyle = '#141414'; g.font = '600 15px Arial, sans-serif'; g.fillText('■ Double Sided   ■ For Single Head Drive', 26, 352);
    g.fillStyle = '#d5232a'; g.beginPath(); g.moveTo(0, 396); g.lineTo(w, 372); g.lineTo(w, h); g.lineTo(0, h); g.closePath(); g.fill();
    g.strokeStyle = '#efece3'; g.lineWidth = 9;                                     // diagonal flashes on the red band
    for (let x = 30; x < 250; x += 34) { g.beginPath(); g.moveTo(x, 392); g.lineTo(x + 26, 366); g.stroke(); }
    g.fillStyle = 'rgba(255,255,255,.85)'; g.font = '500 13px Arial, sans-serif';
    ['Protect from dust, heat and magnetic fields.', 'Return the disk to its sleeve after use.'].forEach((t, i) => g.fillText(t, 26, 440 + i * 20));
  });
  const dark = std({ color: 0x1a1a1b, roughness: 0.6 }), card = std({ color: 0xe4e0d4, roughness: 0.9 });
  add(cf, new THREE.BoxGeometry(8, 0.5, 10), [dark, dark, std({ map: shellTex, roughness: 0.6 }), dark, dark, dark], 0, 0.25, 0);
  add(cf, new THREE.BoxGeometry(8.6, 0.62, 10.4), [card, card, std({ map: sleeveTex, roughness: 0.9 }), card, card, card], -4.2, 0.26, 0.1).rotation.y = 0.04;

  // a tin of nicotine pouches in front of the PC; lid printed from the photo Kalin supplied (media/img/zyn-lid.png)
  const zyn = new THREE.Group(); zyn.position.set(-14, 0, 30); zyn.rotation.y = 0.5; room.add(zyn);
  const tinWhite = std({ color: 0xf4f4f6, roughness: 0.35 });
  const lidTex = new THREE.TextureLoader().load('media/img/zyn-lid.png');
  lidTex.colorSpace = THREE.SRGBColorSpace; lidTex.anisotropy = 8;
  add(zyn, new THREE.CylinderGeometry(3.3, 3.3, 1.1, 48), tinWhite, 0, 0.55, 0);                     // base
  add(zyn, new THREE.CylinderGeometry(3.45, 3.45, 0.6, 48), tinWhite, 0, 1.35, 0);                   // lid rim
  add(zyn, new THREE.CylinderGeometry(3.42, 3.42, 0.02, 64),
    [tinWhite, std({ map: lidTex, roughness: 0.3, transparent: true, alphaTest: 0.5 }), tinWhite], 0, 1.66, 0).castShadow = false;

  // power strip with cables to the PC and the monitor
  const strip = new THREE.Group(); strip.position.set(22, 0, -36); room.add(strip);
  box(strip, 18, 1.6, 3.2, 0xe8e3d3, 0, 0.8, 0);
  box(strip, 1.4, 0.6, 1, glow(0xff4a3a, 1.2), -7.6, 1.7, 0);
  for (let i = 0; i < 4; i++) box(strip, 1.8, 0.2, 1.4, 0x8d887a, -4 + i * 3.4, 1.65, 0);
  tube(room, [[16, 1.2, -20.2], [15, 1, -25], [17, 0.6, -33], [18.6, 1.6, -36]], 0.35, 0x24272a);   // PC
  tube(room, [[12, 1.2, -36], [0, 0.5, -38], [-20, 0.5, -40], [-60, 0.5, -41]], 0.35, 0x24272a);   // to the wall socket

  /* ---------------------------------------------- ashtray, left of the PC */
  const tray = new THREE.Group(); tray.position.set(-43, 0, 15); tray.rotation.y = 0.4; room.add(tray);
  const amber = new THREE.MeshPhysicalMaterial({ color: 0xd39248, transmission: 0.55, thickness: 2, roughness: 0.12, ior: 1.5, clearcoat: 1, transparent: true });
  const bowl = add(tray, new THREE.CylinderGeometry(4.2, 4.5, 1.5, 36), amber, 0, 0.75, 0); bowl.castShadow = false;
  for (let i = 0; i < 3; i++) {                                                     // rim with three cigarette rests
    const a = i / 3 * Math.PI * 2;
    const seg = add(tray, new THREE.TorusGeometry(3.9, 0.45, 8, 24, Math.PI * 2 / 3 - 0.45), amber, 0, 1.55, 0);
    seg.rotation.set(Math.PI / 2, 0, a + 0.22); seg.castShadow = false;
  }
  cyl(tray, 3.3, 0.35, 0x6f6a64, 0, 1.4, 0);                                        // ash bed
  [[1.2, 0.4], [-0.9, 1.1], [0.3, -1.4], [-1.6, -0.6]].forEach(([x, z]) => cyl(tray, 0.35, 0.12, 0x9a948c, x, 1.62, z));
  const paperMat = std({ color: 0xf2eee6, roughness: 0.9 }), filterMat = std({ color: 0xd59b5c, roughness: 0.8 });
  // stubbed-out butts lying in the tray
  [[-1.2, 0.6, 0.9, 1.5], [1.1, -0.4, -0.6, 1.3], [0.2, 1.4, 2.2, 1.1]].forEach(([x, z, rot, len]) => {
    const b = new THREE.Group(); b.position.set(x, 1.78, z); b.rotation.set(0, rot, Math.PI / 2 - 0.08); tray.add(b);
    cyl(b, 0.27, len * 0.55, filterMat, 0, -len * 0.22, 0);
    cyl(b, 0.27, len * 0.45, paperMat, 0, len * 0.28, 0);
    cyl(b, 0.28, 0.12, 0x2b2622, 0, len * 0.5, 0);                                   // burnt end
  });
  // a lit cigarette resting in a notch: filter over the rim, burning end over the bowl
  const lit = new THREE.Group(); lit.position.set(3.6, 1.95, 0.4); lit.rotation.set(0, -0.15, -Math.PI / 2 + 0.1); tray.add(lit);
  cyl(lit, 0.27, 1.4, filterMat, 0, 1.6, 0);
  cyl(lit, 0.27, 2.6, paperMat, 0, -0.4, 0);
  cyl(lit, 0.27, 0.5, 0x8e8a84, 0, -1.95, 0);                                      // ash
  const ember = cyl(lit, 0.28, 0.16, glow(0xff5a1f, 2.2), 0, -1.68, 0);
  ember.castShadow = false;
  const emberWorld = new THREE.Vector3(0, -2.2, 0); room.updateMatrixWorld(true); lit.localToWorld(emberWorld);

  // a half-litre bottle of water between the lamp and the PC, already started
  const bottle = new THREE.Group(); bottle.position.set(-28, 0, -24.5); bottle.rotation.y = 2.05; room.add(bottle);
  const turn = (pts, mat) => { const m = add(bottle, new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), 40), mat, 0, 0, 0); m.castShadow = false; return m; };
  const pet = new THREE.MeshPhysicalMaterial({ color: 0xcfeeff, transparent: true, opacity: 0.3, roughness: 0.08, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false });
  const ribs = [[0, 0.3], [1.6, 0], [2.9, 0.2], [3.1, 0.8]];
  for (let y = 1.6; y < 5.6; y += 1) ribs.push([3.1, y], [2.88, y + 0.5]);
  turn([[0, 0.45], [2.8, 0.5], [2.95, 5.8], [2.95, 12.2], [0, 12.2]], new THREE.MeshPhysicalMaterial({ color: 0x7cc4ea, transparent: true, opacity: 0.42, roughness: 0.05, depthWrite: false })).renderOrder = 1;     // the water
  turn([...ribs, [3.1, 6], [3.1, 11.6], [2.9, 12], [3.1, 12.5], [3, 14], [2.4, 16], [1.5, 17.6], [1.15, 18.4], [1.15, 19.2]], pet).renderOrder = 2;
  cyl(bottle, 1.45, 0.25, 0x2f7fd0, 0, 18.7, 0); cyl(bottle, 1.32, 1.5, 0x2f7fd0, 0, 19.7, 0);                              // collar and cap
  const wrap = paint(1024, 280, (g, w, h) => {
    g.fillStyle = '#1f63b5'; g.fillRect(0, 0, w, h); g.fillStyle = '#f4faff'; g.fillRect(0, 26, w, h - 82);
    g.fillStyle = '#58b7e6'; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 8) g.lineTo(x, 200 + Math.sin(x / w * Math.PI * 8) * 14); g.lineTo(w, h); g.fill();
    g.textAlign = 'center'; g.fillStyle = '#1f4f95';
    for (const x of [w * 0.25, w * 0.75]) { g.font = '700 96px "IBM Plex Sans", Arial, sans-serif'; g.fillText('WATER', x, 122); g.font = '600 32px "IBM Plex Sans", Arial, sans-serif'; g.fillText('still · 0.5 L', x, 168); }
  });
  add(bottle, new THREE.CylinderGeometry(3.14, 3.14, 5, 40, 1, true), std({ map: wrap, roughness: 0.5 }), 0, 8.8, 0);

  // a pack of Parliament Aqua Blue and one loose cigarette; brand set in plain type, no crest
  const pack = new THREE.Group(); pack.position.set(-33.4, 0, 17.6); pack.rotation.y = 0.42; room.add(pack);
  const packTex = paint(440, 704, (g, w, h) => {
    g.fillStyle = '#f7f9fa'; g.fillRect(0, 0, w, h);
    const aqua = g.createLinearGradient(0, h * 0.3, 0, h); aqua.addColorStop(0, '#7fd0ea'); aqua.addColorStop(1, '#1b7fc0');
    g.fillStyle = aqua; g.beginPath(); g.moveTo(0, h * 0.42); g.lineTo(w / 2, h * 0.31); g.lineTo(w, h * 0.42); g.lineTo(w, h); g.lineTo(0, h); g.fill();
    g.strokeStyle = '#b9c6cd'; g.lineWidth = 7; g.beginPath(); g.moveTo(0, h * 0.4); g.lineTo(w / 2, h * 0.29); g.lineTo(w, h * 0.4); g.stroke();
    g.strokeStyle = 'rgba(20,50,80,.35)'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, h * 0.24); g.lineTo(w, h * 0.24); g.stroke();      // edge of the lid
    g.textAlign = 'center'; g.fillStyle = '#12386b'; g.font = '700 58px Georgia, "Times New Roman", serif'; g.fillText('Parliament', w / 2, h * 0.17);
    g.fillStyle = '#ffffff'; g.font = '600 52px "IBM Plex Sans", Arial, sans-serif'; g.fillText('AQUA', w / 2, h * 0.6); g.fillText('BLUE', w / 2, h * 0.69);
    g.font = '500 24px "IBM Plex Sans", Arial, sans-serif'; g.fillText('20 CIGARETTES', w / 2, h * 0.92);
  });
  const packWhite = std({ color: 0xeef2f4, roughness: 0.45 }), packBlue = std({ color: 0x2f8fc8, roughness: 0.45 });
  add(pack, new THREE.BoxGeometry(5.6, 2.2, 8.9), [packBlue, packBlue, std({ map: packTex, roughness: 0.4 }), packWhite, packBlue, packWhite], 0, 1.1, 0);
  const loose = new THREE.Group(); loose.position.set(-25.5, 0.52, 27.4); loose.rotation.set(0, 0.5, Math.PI / 2); room.add(loose);
  cyl(loose, 0.27, 5.6, paperMat, 0, 0, 0); cyl(loose, 0.275, 2.4, std({ color: 0xfafafa, roughness: 0.7 }), 0, 4, 0); cyl(loose, 0.28, 0.12, 0x2f8fc8, 0, 2.7, 0);

  // smoke: soft sprites drifting up from the ember and fading out
  const puff = paint(64, 64, (g, w) => {
    const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    r.addColorStop(0, 'rgba(225,225,230,.55)'); r.addColorStop(1, 'rgba(225,225,230,0)');
    g.fillStyle = r; g.fillRect(0, 0, w, w);
  });
  const smoke = [];
  for (let i = 0; i < 14; i++) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: puff, transparent: true, depthWrite: false, opacity: 0 }));
    sp.userData.phase = i / 14; room.add(sp); smoke.push(sp);
  }
  const placeSmoke = t => {
    for (const sp of smoke) {
      const k = (sp.userData.phase + t / 5200) % 1;                                 // 0 → 1 over ~5 s
      const sway = Math.sin(k * 7 + sp.userData.phase * 11) * (0.4 + k * 2.2);
      sp.position.set(emberWorld.x + sway, emberWorld.y + 0.3 + k * 16, emberWorld.z + Math.cos(k * 5 + sp.userData.phase * 7) * k * 1.2);
      sp.scale.setScalar(0.6 + k * 4.5);
      sp.material.opacity = Math.sin(Math.PI * k) * 0.5 * (1 - k * 0.4);
    }
  };
  placeSmoke(1800);

  /* ------------------------------------- late-90s beige powered speakers */
  // Tapered towers with an arched top, a grey cloth-mesh grille, an oval bass port and a flared
  // control plinth (volume, bass, treble, power LED, headphone jack). A blank badge; no logo.
  const plastic = std({ color: 0xdcd3ba, roughness: 0.55 });
  const knobMat = std({ color: 0xe6dfca, roughness: 0.45 });
  const mesh = paint(64, 64, (g, w, h) => {
    g.fillStyle = '#b9b9b3'; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(40,40,40,.28)';
    for (let y = 2; y < h; y += 8) for (let x = 2 + ((y / 8) % 2) * 4; x < w; x += 8) g.fillRect(x, y, 3, 3);
  }, { repeat: [1.6, 1.6] });                    // ExtrudeGeometry UVs are in world units
  const grilleMat = std({ map: mesh, roughness: 0.95 });

  // front outline: wider at the base, arched at the top
  const outlineShape = (hw0, hw1, y0, shoulder, peak) => {
    const s = new THREE.Shape();
    s.moveTo(-hw0, y0); s.lineTo(hw0, y0); s.lineTo(hw1, shoulder);
    s.quadraticCurveTo(0, peak, -hw1, shoulder); s.closePath();
    return s;
  };
  const bodyGeo = new THREE.ExtrudeGeometry(outlineShape(4, 3.3, 0, 15, 19.5),
    { depth: 7.4, bevelEnabled: true, bevelThickness: 0.35, bevelSize: 0.35, bevelSegments: 3, curveSegments: 24 });
  bodyGeo.translate(0, 0, -3.7);
  const grilleShape = outlineShape(3.6, 2.95, 3.6, 14.8, 18.9);
  const port = new THREE.Path(); port.absellipse(0, 6, 1.15, 1.75, 0, Math.PI * 2, false, 0);
  grilleShape.holes.push(port);
  const grilleGeo = new THREE.ExtrudeGeometry(grilleShape, { depth: 0.25, bevelEnabled: false, curveSegments: 24 });
  // plinth: side profile with a sloped control face, extruded across the width
  const prof = new THREE.Shape();
  prof.moveTo(-4.4, 0); prof.lineTo(5.4, 0); prof.lineTo(4.5, 3.4); prof.lineTo(-4.4, 3.4); prof.closePath();
  const plinthGeo = new THREE.ExtrudeGeometry(prof, { depth: 9.6, bevelEnabled: true, bevelThickness: 0.25, bevelSize: 0.25, bevelSegments: 2 });
  plinthGeo.rotateY(-Math.PI / 2); plinthGeo.translate(4.8, 0, 0);
  const tilt = Math.atan2(0.9, 3.4);             // slope of the control face

  function speaker(x, z, rotY) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; g.scale.setScalar(0.82); room.add(g);
    add(g, bodyGeo, plastic, 0, 0, 0);
    add(g, plinthGeo, plastic, 0, 0, 0);
    add(g, grilleGeo, grilleMat, 0, 0, 3.95).castShadow = false;
    // bass port: a beige surround through the grille, shaded inside
    const ring = add(g, new THREE.TorusGeometry(1.25, 0.3, 10, 32), plastic, 0, 6, 4.2); ring.scale.set(1, 1.5, 1);
    add(g, new THREE.CircleGeometry(1.15, 28), std({ color: 0x6f6957 }), 0, 6, 4.08).scale.set(1, 1.52, 1);
    box(g, 2.2, 0.45, 0.12, 0x1d1d1f, 0, 16.6, 4.27).castShadow = false;            // blank badge
    // controls on the sloped face
    const onFace = (px, py, out) => [px, py + Math.sin(tilt) * out, 5.4 - 0.9 * (py / 3.4) + Math.cos(tilt) * out];
    const knob = px => {
      const k = cyl(g, 0.55, 0.8, knobMat, ...onFace(px, 1.9, 0.65)); k.rotation.x = Math.PI / 2 - tilt;
    };
    [-3.4, -1.9, 1.8].forEach(knob);                                                    // volume, bass, treble
    add(g, new THREE.SphereGeometry(0.17, 10, 8), glow(0x3ddc68, 1.6), ...onFace(-0.05, 2.1, 0.3)).castShadow = false;
    const jack = cyl(g, 0.5, 0.2, 0x2b2b2b, ...onFace(3.6, 1.9, 0.3)); jack.rotation.x = Math.PI / 2 - tilt;
    const hole = cyl(g, 0.2, 0.22, 0x050505, ...onFace(3.6, 1.9, 0.34)); hole.rotation.x = Math.PI / 2 - tilt;
    return g;
  }
  if (flat) speaker(-37, 1, 0.35);               // narrow layout: one speaker left of the PC
  else {
    speaker(27.3, -2.5, 0.3);
    speaker(74.5, -6.5, -0.2);
    tube(room, [[27, 0.3, -5], [28, 0.4, -14], [20, 0.4, -23], [9, 0.6, -20.6]], 0.18, 0x2a2d30);            // into the PC
    tube(room, [[74.5, 0.3, -9], [72, 0.4, -24], [48, 0.4, -32], [30, 0.4, -12], [27.5, 0.3, -5]], 0.18, 0x2a2d30);   // right to left
  }

  if (!flat) {
    // keyboard in front of the monitor
    const kb = new THREE.Group(); kb.position.set(50, 0, 15); kb.rotation.y = 0.15; room.add(kb);
    const base = box(kb, 31, 1.8, 11.5, C.BEIGE, 0, 0.9, 0); base.rotation.x = 0.05;   // back edge higher
    const keyY = z => 1.8 - 0.05 * z + 0.25;                                                    // sits slightly into the tilted base
    // legends, back row first; '' = no key (spacebar gap). Row 2 col 5 (G) has been pulled off.
    const LEGENDS = [
      ['Esc', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '=', '←', 'Ins', 'Del'],
      ['Tab', 'Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P', '[', ']', '\\', 'Hm', 'PgU'],
      ['Caps', 'A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', ';', "'", 'Ent', '', 'End', 'PgD'],
      ['Shft', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', ',', '.', '/', 'Shft', '', '↑', '', ''],
      ['Ctrl', 'Win', 'Alt', 'Fn', '', '', '', '', '', '', '', 'Alt', 'Ctrl', '←', '↓', '→'],
    ];
    const WORN = new Set(['W', 'A', 'S', 'D', 'E', 'Ent', 'Shft', 'Ctrl', 'C', 'V', 'Esc', 'R']);   // most-pressed keys lose the most ink
    const MISSING = [2, 5];
    const keyX = (r, c) => -13 + c * 1.75 + (r % 2) * 0.4, rowZ = r => -3.5 + r * 1.85;
    const keyGeo = new THREE.BoxGeometry(1.5, 0.7, 1.5);
    const keys = new THREE.InstancedMesh(keyGeo, std({ color: 0xece5cf }), 80);
    keys.castShadow = true;
    const m4 = new THREE.Matrix4(); let k = 0;
    const PX = 44, X0 = -14.2, X1 = 15.6;                                                       // legend canvas: px per unit, row extent
    LEGENDS.forEach((row, r) => {
      const z = rowZ(r), y = keyY(z);
      const tex = paint(Math.round((X1 - X0) * PX), Math.round(1.5 * PX), (g, w, h) => {
        g.fillStyle = '#4a463d'; g.textAlign = 'center'; g.textBaseline = 'middle';
        row.forEach((t, c) => {
          if (!t || (r === MISSING[0] && c === MISSING[1])) return;
          const cx = (keyX(r, c) - X0) * PX;
          g.font = `600 ${t.length > 2 ? 13 : 22}px "IBM Plex Sans", Arial, sans-serif`;
          g.fillText(t, cx, h * 0.48);
          // wear: scratch the ink off, heavily on the keys everyone hammers
          const n = WORN.has(t) ? 90 : 14;
          g.save(); g.globalCompositeOperation = 'destination-out';
          for (let i = 0; i < n; i++) {
            const sx = cx + (rand() - 0.5) * 30, sy = h * 0.48 + (rand() - 0.5) * 26;
            if (rand() < 0.75) { g.fillStyle = `rgba(0,0,0,${0.4 + rand() * 0.6})`; g.fillRect(sx, sy, 1 + rand() * 3, 1 + rand() * 3); }
            else { g.strokeStyle = 'rgba(0,0,0,.9)'; g.lineWidth = 0.8 + rand(); g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx + (rand() - 0.5) * 16, sy + (rand() - 0.5) * 6); g.stroke(); }
          }
          if (WORN.has(t)) { g.fillStyle = 'rgba(0,0,0,.55)'; g.beginPath(); g.ellipse(cx, h * 0.5, 9, 8, 0, 0, 7); g.fill(); }   // fingertip-polished centre
          g.restore();
        });
      });
      const lg = add(kb, new THREE.PlaneGeometry(X1 - X0, 1.5),
        std({ map: tex, transparent: true, depthWrite: false, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2 }),
        (X0 + X1) / 2, y + 0.352, z);
      lg.rotation.x = -Math.PI / 2; lg.castShadow = false;
      row.forEach((t, c) => {
        if (r === 4 && c > 3 && c < 11) return;                                                  // spacebar gap
        if (r === MISSING[0] && c === MISSING[1]) return;
        m4.makeTranslation(keyX(r, c), y, z); keys.setMatrixAt(k++, m4);
      });
    });
    keys.count = k; kb.add(keys);
    box(kb, 11.5, 0.7, 1.5, 0xece5cf, -0.75, keyY(rowZ(4)), rowZ(4));                           // spacebar, front row
    { // the missing key: a dark well with its bare cross-shaped stem
      const x = keyX(...MISSING), z = rowZ(MISSING[0]), y = 1.8 - 0.05 * z;
      box(kb, 1.4, 0.06, 1.4, 0x1c1b18, x, y + 0.02, z).castShadow = false;
      box(kb, 0.5, 0.45, 0.14, 0xd9d2bd, x, y + 0.24, z); box(kb, 0.14, 0.45, 0.5, 0xd9d2bd, x, y + 0.24, z);
    }
    tube(room, [[50, 1.2, 9.5], [49, 0.6, 4], [51, 0.5, -10], [53, 0.6, -22]], 0.3, 0xcfc6ad);

    // mouse on a pad
    box(room, 14, 0.25, 11, std({ color: 0x232a55, roughness: 1 }), 73, 0.12, 15).castShadow = false;
    // …upside down, its ball out, halfway through a cleaning
    const mouse = new THREE.Group(); mouse.position.set(73, 0.3, 14.6); mouse.rotation.set(0.05, -0.25, 0.04); room.add(mouse);
    const beige = std({ color: 0xe6dfc8, roughness: 0.5 });
    add(mouse, new THREE.SphereGeometry(2.3, 24, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), beige, 0, 1.3, 0).scale.set(1, 0.56, 1.45);
    cyl(mouse, 2.3, 0.22, std({ color: 0xd5cdb4, roughness: 0.6 }), 0, 1.38, 0).scale.set(1, 1, 1.45);      // the underside
    cyl(mouse, 1.12, 0.05, 0xb5ac90, 0, 1.5, 0.5); cyl(mouse, 0.86, 0.06, 0x14130f, 0, 1.52, 0.5);            // the empty socket
    const rollA = cyl(mouse, 0.13, 1.1, 0xc9ced2, -0.55, 1.5, 0.5); rollA.rotation.x = Math.PI / 2;
    const rollB = cyl(mouse, 0.13, 1.1, 0xc9ced2, 0, 1.5, 0); rollB.rotation.z = Math.PI / 2;
    [-2.7, 2.75].forEach(z => box(mouse, 1.7, 0.08, 0.4, 0x2b2b2b, 0, 1.52, z).castShadow = false);         // feet
    box(mouse, 2, 0.05, 1, 0xf2efe4, 0, 1.51, -1.5).castShadow = false;                                       // label
    cyl(room, 0.95, 0.12, 0xcfc6ad, 77, 0.32, 13.2).rotation.y = 0.4; cyl(room, 0.6, 0.14, 0x8e8469, 77, 0.33, 13.2);      // retaining ring
    add(room, new THREE.SphereGeometry(0.92, 24, 16), std({ color: 0x55585c, roughness: 0.75 }), 77.2, 1.16, 17);           // the ball
    tube(room, [[73, 1, 12], [72, 0.5, 6], [64, 0.5, -4], [58, 0.6, -14]], 0.22, 0xcfc6ad);

    // CRT spill: the screen tints the desk in front of it
    var crtLight = new THREE.PointLight(0x5a78ff, 160, 70, 1.4);
    crtLight.position.set(52, 18, 8); room.add(crtLight);
  }

  quiet(room);

  return {
    update(t, powered = true) {
      if (!reduce) {
        placeSmoke(t);
        ember.material.emissiveIntensity = 1.8 + Math.sin(t / 260) * 0.5 + Math.sin(t / 97) * 0.2;
      }
      if (crtLight) crtLight.intensity = !powered ? 0 : 150 + Math.sin(t / 90) * 6 + Math.sin(t / 1300) * 10;      // faint CRT flicker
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
