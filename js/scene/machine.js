// The opened desktop PC. Each selectable part is a group with userData { id, lift }.
import * as THREE from 'three';
import { C, add, box, cyl, tube, label, glow, outline } from './helpers.js';

export const SLOTS = [-19.5, -17.5, -15.5, -13.5, -11.5];   // expansion slot x positions

export function buildMachine(scene) {
  const { BEIGE, BEIGE2, STEEL, STEEL2, PCB, BLACK, CREAM, GOLD, CAP } = C;
  const parts = {};
  function part(id, lift) {
    const g = new THREE.Group();
    g.userData = { id, lift };
    scene.add(g); parts[id] = g;
    return g;
  }

  /* chassis: the lid is off, so only floor, rear panel and front bezel remain */
  const shell = new THREE.Group(); scene.add(shell);
  box(shell, 44, 0.5, 40, STEEL2, 0, 0.25, 0);
  box(shell, 44, 10.5, 0.4, STEEL, 0, 5.25, -19.8);
  box(shell, 44, 10.5, 2, BEIGE, 0, 5.25, 19);
  box(shell, 14.5, 3.9, 0.2, BEIGE2, 13.75, 2.9, 20.05);      // CD drive face
  box(shell, 1.4, 0.6, 0.15, 0x8e8469, 19.2, 1.7, 20.2);      // eject button
  box(shell, 12.6, 1.1, 0.1, 0x0d0d0d, 13.75, 2.1, 20.16);    // open tray slot
  { // the tray, half out, with a burned game CD in it
    const trayMat = new THREE.MeshStandardMaterial({ color: 0x2a2a2c, roughness: 0.6 });
    box(shell, 12.4, 0.35, 8.6, trayMat, 13.75, 1.95, 24.3);
    cyl(shell, 5.75, 0.08, 0x1b1b1d, 13.75, 2.15, 22.6);                               // recessed disc well
    box(shell, 14.2, 1.3, 0.35, BEIGE2, 13.75, 2.1, 28.75);                            // tray front lip
    gameDisc(shell, 13.75, 2.24, 22.6);
  }
  cyl(shell, 1.1, 0.4, BEIGE2, -18.5, 6.5, 20.1).rotation.x = Math.PI / 2;   // power button
  box(shell, 3.4, 1.2, 0.3, BEIGE2, -14.2, 6.5, 20.1);                       // turbo button
  box(shell, 0.6, 0.6, 0.2, glow(0x3ddc68), -10.6, 6.5, 20.08);
  const hddLed = box(shell, 0.6, 0.6, 0.2, glow(0xffb02e), -9.4, 6.5, 20.08);
  label(shell, 'KALIN STOEV · PERSONAL COMPUTER', 15, 1.1, -12.5, 8.6, 20.02, { bg: '#d8cdb0', fg: '#8e8469', face: 'front' });
  applauseSticker(shell, 13.75, 7.55, 20.03);
  dopeZooSticker(shell, 7.4, 7.3, 20.035);
  raidSticker(shell, -15.6, 3.2, 20.03);

  /* motherboard → Education */
  const board = part('board', 0);
  box(board, 26, 0.3, 24, PCB, -8, 1.2, -7);
  outline(board);
  [[-20.3, -18.3], [4.3, -18.3], [-20.3, 4.3], [4.3, 4.3]].forEach(([x, z]) => cyl(board, 0.35, 0.34, GOLD, x, 1.2, z));
  SLOTS.forEach((x, i) => { const L = i < 3 ? 14 : 9; box(board, 0.7, 0.6, L, i < 3 ? BLACK : CREAM, x, 1.65, -18.5 + L / 2); });
  for (let i = 0; i < 4; i++) box(board, 0.7, 0.6, 13, CREAM, i * 1.25, 1.65, -12.3);   // DIMM slots
  box(board, 5, 0.7, 0.8, BLACK, -12, 1.7, 3.6);                                          // IDE header
  box(board, 3, 0.8, 0.9, CREAM, 3.2, 1.75, -2.6);                                        // power header
  box(board, 2.4, 1.6, 2, STEEL, -8, 2.15, -18);                                          // keyboard port
  [[-8.6, -6], [-8.6, -4.4], [-8.6, -7.6], [-5.5, -10.4], [-3.9, -10.4], [2, 3], [3.3, 3]].forEach(([x, z]) => {
    cyl(board, 0.42, 1.3, CAP, x, 2, z); cyl(board, 0.43, 0.06, STEEL, x, 2.68, z);
  });
  [1, 2.4, 3.8].forEach(z => box(board, 3.4, 0.4, 0.9, BLACK, -18, 1.55, z));
  label(board, 'KALIN STOEV MAINBOARD', 9, 0.8, -6.5, 1.37, 3.4, { bg: '#1e6b45', fg: '#d5ecdb' });

  /* CPU → About */
  const cpu = part('cpu', 5);
  box(cpu, 6.2, 0.5, 6.2, 0xe5dfca, -4, 1.6, -6);
  box(cpu, 5.2, 0.4, 5.2, STEEL, -4, 2.05, -6);
  for (let i = 0; i < 9; i++) box(cpu, 5.2, 1.6, 0.26, STEEL, -4, 3.05, -8.45 + i * 0.61);
  [[0, -2.4, 5.2, 0.4], [0, 2.4, 5.2, 0.4], [-2.4, 0, 0.4, 5.2], [2.4, 0, 0.4, 5.2]].forEach(([dx, dz, w, d]) => box(cpu, w, 1, d, BLACK, -4 + dx, 4.35, -6 + dz));
  const fan = new THREE.Group(); fan.position.set(-4, 4.35, -6); cpu.add(fan);
  cyl(fan, 0.9, 0.8, BLACK, 0, 0, 0); cyl(fan, 0.6, 0.05, GOLD, 0, 0.42, 0);
  for (let i = 0; i < 7; i++) {
    const a = i / 7 * Math.PI * 2;
    box(fan, 1.5, 0.08, 0.9, 0x4a4a4a, Math.cos(a) * 1.45, 0, Math.sin(a) * 1.45).rotation.set(0.45, -a, 0, 'YXZ');
  }
  outline(cpu);

  /* RAM → Skills */
  const ram = part('ram', 5);
  for (let i = 0; i < 3; i++) {
    const x = i * 1.25;
    box(ram, 0.18, 2.8, 12.6, 0x0f4a2e, x, 3.3, -12.3);
    for (let k = 0; k < 6; k++) box(ram, 0.34, 1.4, 1.5, BLACK, x, 3.5, -17.3 + k * 2);
    box(ram, 0.2, 0.3, 12.2, GOLD, x, 2.0, -12.3);
  }
  outline(ram);

  /* chipset → How I work */
  const chipset = part('chipset', 4);
  box(chipset, 3.6, 0.45, 3.6, BLACK, -1, 1.58, 0.6);
  label(chipset, 'KALIN STOEV', 3, 1.2, -1, 1.83, 0.6, { bg: '#161616', fg: '#bfc5c8' });
  outline(chipset);

  /* BIOS chip + clock battery → Experience */
  const bios = part('bios', 4);
  box(bios, 4.4, 0.55, 1.6, BLACK, -15, 1.63, -1.2);
  for (let i = 0; i < 8; i++) box(bios, 0.22, 0.3, 2, GOLD, -16.75 + i * 0.5, 1.5, -1.2);
  label(bios, 'KALIN STOEV BIOS', 3.6, 1, -15, 1.93, -1.2, { bg: '#d9dde0' });
  cyl(bios, 1.25, 0.3, BLACK, -10.6, 1.5, -1); cyl(bios, 1.05, 0.35, 0xcfd4d7, -10.6, 1.72, -1);
  outline(bios);

  /* expansion cards */
  function card(id, slot, len, pcb, text) {
    const g = part(id, 7), x = SLOTS[slot], z0 = -19.3, edge = Math.min(len - 1.5, 8), n = Math.floor(len / 3.2);
    box(g, 0.18, 7.4, len, pcb, x, 5.65, z0 + len / 2);
    box(g, 0.2, 0.5, edge, GOLD, x, 1.9, z0 + 1.2 + edge / 2);
    box(g, 1.7, 9, 0.12, 0xc4cace, x, 5.2, -19.5);
    for (let i = 0; i < n; i++) box(g, 0.36, 1.6 + (i % 2) * 1.4, 2, BLACK, x + 0.12, 5 + (i % 2) * 0.8, z0 + 2.2 + i * 3.1);
    for (let i = 0; i < n; i++) cyl(g, 0.3, 0.7, CAP, x + 0.3, 8.2, z0 + 1.6 + i * 2.6).rotation.z = Math.PI / 2;
    label(g, text, Math.min(len - 1, 7), 1, x + 0.1, 2.9, z0 + len / 2 + 0.3, { bg: '#' + pcb.toString(16).padStart(6, '0'), fg: '#e8f3ea', face: 'side' });
    outline(g);
  }
  card('sound', 0, 15, 0x2c6e3f, 'SOUND 16');
  card('gpu', 2, 13, 0x23566f, 'SVGA 2MB');
  card('modem', 4, 9, 0x8a6a1f, '56K MODEM');

  /* power supply → What drives me */
  const psu = part('psu', 4);
  box(psu, 14, 8.6, 14, STEEL, 14, 4.8, -12.4);
  outline(psu);
  label(psu, '200W AT POWER SUPPLY', 7, 3.2, 10.6, 9.13, -15.4);
  cyl(psu, 3.6, 0.1, 0x5f686c, 16.4, 9.12, -10.6);
  [3.3, 2.3, 1.3].forEach(r => { add(psu, new THREE.TorusGeometry(r, 0.12, 8, 40), 0xd0d5d8, 16.4, 9.2, -10.6).rotation.x = Math.PI / 2; });
  [0xd9b520, 0xb3261e, 0x1b1b1b, 0xd2691e].forEach((c, i) =>
    tube(psu, [[8 + i * 0.55, 3.2, -5.6], [7.4 + i * 0.4, 4.6, -3.2], [5.4 + i * 0.3, 3.8, -2.2], [2.4 + i * 0.5, 2.1, -2.6]], 0.2, c));
  [0xd9b520, 0x1b1b1b, 0xb3261e].forEach((c, i) =>
    tube(psu, [[15 + i * 0.5, 2.6, -5.6], [15.4 + i * 0.5, 3.4, -1], [14.6 + i * 0.5, 3.2, 3], [14 + i * 0.5, 3, 5]], 0.2, c));

  /* hard drive → Projects */
  const hdd = part('hdd', 5);
  box(hdd, 10, 2.5, 12, 0xc4cace, -12, 1.95, 12);
  outline(hdd);
  label(hdd, 'PROJECTS', 4.6, 2.6, -9.4, 3.23, 9);
  cyl(hdd, 3.6, 0.12, 0xb0b7ba, -13.6, 3.22, 12.6); cyl(hdd, 0.8, 0.2, STEEL2, -13.6, 3.26, 12.6);
  box(hdd, 4.2, 0.16, 0.6, STEEL2, -10.4, 3.3, 14.6).rotation.y = 0.5;
  cyl(hdd, 0.8, 0.24, STEEL2, -8.7, 3.3, 15.6);
  { // IDE ribbon: a flat strip from the board header into the back of the drive
    const path = [[-12, 2, 3.6], [-12, 4.9, 3.2], [-12, 5.3, 5], [-12, 2.6, 6]];
    const curve = new THREE.CatmullRomCurve3(path.map(a => new THREE.Vector3(...a)));
    const pos = [], idx = [], N = 32, W = 2.4;
    for (let i = 0; i <= N; i++) {
      const q = curve.getPoint(i / N);
      pos.push(q.x - W, q.y, q.z, q.x + W, q.y, q.z);
      if (i < N) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
    add(hdd, geo, new THREE.MeshStandardMaterial({ color: 0xb9bdbf, side: THREE.DoubleSide, roughness: 0.9 }), 0, 0, 0);
    tube(hdd, path.map(([x, y, z]) => [x - 2.4, y, z]), 0.09, 0xc0392b);
  }

  /* floppy drive → CV */
  const floppy = part('floppy', 5);
  box(floppy, 10, 2.6, 12, 0xb3babd, 0, 2, 12);
  box(floppy, 10.4, 3, 0.2, BEIGE2, 0, 2, 20.05);
  box(floppy, 1.2, 0.6, 0.2, 0x8e8469, 4.2, 1.2, 20.15);
  box(floppy, 9, 0.34, 6, 0x2d4ea3, 0, 2.2, 21);        // the disk, half ejected
  label(floppy, 'CV.PDF', 5.6, 2, 0, 2.39, 22.6);
  label(floppy, 'FDD 1.44', 4, 1.2, -2, 3.33, 9);
  outline(floppy);

  /* CD-ROM → Interests */
  const cdrom = part('cdrom', 5);
  box(cdrom, 14.5, 4.2, 13, 0xb9c0c3, 13.75, 2.9, 11.5);
  label(cdrom, 'CD-ROM 24X', 7, 2.4, 11.4, 5.03, 9);
  outline(cdrom);

  return { parts, shell, fan, hddLed };
}

// ApplauseLab's pixel-hand mark, one string per row: g = green, w = white, . = empty.
const CLAP = [
  '..........w...w.',
  '..gg......w..w..',
  'gg...gg.....w...',
  'gg.gg.gg........',
  '..g.gg.gg..g..ww',
  'g.gg.gg.gg.gg...',
  'gg.gg.gg.gg.gg..',
  '..g.gg.gg.gg.gg.',
  'g.gg.gg.ggggggg.',
  'gg.gg.ggggggggg.',
  '.gg.gg.gggggggg.',
  '..gg.gggggggggg.',
  '...gg.gggggggggg',
  '....gg.ggggggggg',
  '......g.gggggggg',
  '..........gggggg',
];

/** A vinyl decal drawn on a canvas, facing +z. draw(g, W, H) paints a W×H canvas; transparency is cut out. */
function decal(p, w, h, x, y, z, rot, draw) {
  const W = 256, H = Math.round(W * h / w), cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  draw(cv.getContext('2d'), W, H);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.4, transparent: true, alphaTest: 0.5 }));
  m.position.set(x, y, z); m.rotation.z = rot; m.receiveShadow = true;
  p.add(m);
  return m;
}

/** ApplauseLab's pixel-hand mark on a square sticker. */
function applauseSticker(p, x, y, z) {
  return decal(p, 4.2, 4.2, x, y, z, -0.06, (g, S) => {
    g.fillStyle = '#f2efe4'; g.beginPath(); g.roundRect(0, 0, S, S, 28); g.fill();      // white vinyl edge
    g.fillStyle = '#050a05'; g.beginPath(); g.roundRect(10, 10, S - 20, S - 20, 20); g.fill();
    const halo = g.createRadialGradient(S * 0.48, S * 0.58, 4, S * 0.48, S * 0.58, S * 0.5);
    halo.addColorStop(0, 'rgba(118,255,106,.22)'); halo.addColorStop(1, 'rgba(118,255,106,0)');
    g.fillStyle = halo; g.fillRect(10, 10, S - 20, S - 20);
    const cell = 11, o = (S - cell * 16) / 2;
    CLAP.forEach((row, r) => [...row].forEach((c, k) => {
      if (c === '.') return;
      g.fillStyle = c === 'w' ? '#ffffff' : '#76ff6a';
      g.fillRect(o + k * cell, o + r * cell, cell - 0.5, cell - 0.5);
    }));
  });
}

/** DopeZoo: the logo from the DopeZoo Instagram, cut out as a round sticker (media/img/dopezoo-sticker.png). */
function dopeZooSticker(p, x, y, z) {
  const tex = new THREE.TextureLoader().load('media/img/dopezoo-sticker.png');
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(4, 4),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.35, metalness: 0.1, transparent: true, alphaTest: 0.5 }));
  m.position.set(x, y, z); m.rotation.z = 0.12; m.receiveShadow = true;
  p.add(m);
  return m;
}

/** A burned CD-R in the ejected tray: blank silver label side, the game's name scrawled on in black marker. Faces up. */
function gameDisc(p, x, y, z) {
  const S = 512, cv = document.createElement('canvas'); cv.width = cv.height = S;
  const g = cv.getContext('2d'), c = S / 2;
  const sheen = g.createConicGradient(0.4, c, c);                                    // brushed silver label side
  ['#e9ecef', '#c3c9cf', '#f7f8f9', '#b9c0c7', '#e2e6ea', '#c8ced4', '#e9ecef'].forEach((col, i, a) => sheen.addColorStop(i / (a.length - 1), col));
  g.fillStyle = sheen; g.beginPath(); g.arc(c, c, c, 0, 7); g.fill();
  g.strokeStyle = 'rgba(120,128,136,.35)'; g.lineWidth = 1.5;
  for (let r = 100; r < c - 4; r += 9) { g.beginPath(); g.arc(c, c, r, 0, 7); g.stroke(); }
  // the blank's own small print around the edge
  g.fillStyle = 'rgba(70,78,88,.75)'; g.font = '600 15px Arial, sans-serif'; g.textAlign = 'center';
  [...'CD-R · 700 MB · 80 MIN · 52x · RECORDABLE · '].forEach((ch, i, a) => {
    const t = -Math.PI / 2 + i / a.length * Math.PI * 0.9 - 0.9;
    g.save(); g.translate(c + Math.cos(t) * (c - 20), c + Math.sin(t) * (c - 20)); g.rotate(t + Math.PI / 2); g.fillText(ch, 0, 0); g.restore();
  });
  // marker handwriting, slightly crooked lines
  const hand = '"Marker Felt", "Permanent Marker", "Segoe Print", "Bradley Hand", "Comic Sans MS", cursive';
  g.fillStyle = '#121212'; g.textAlign = 'center'; g.textBaseline = 'middle';
  const line = (t, size, ly, rot, lx = c) => { g.save(); g.translate(lx, ly); g.rotate(rot); g.font = `700 ${size}px ${hand}`; g.fillText(t, 0, 0); g.restore(); };
  line('WoW', 64, 360, -0.06);
  line('Burning Crusade', 40, 412, -0.04);
  line('DISC 1', 30, 156, 0.05, c - 96);
  line('crack inside!!', 26, 462, 0.03, c + 50);
  g.strokeStyle = '#121212'; g.lineWidth = 4; g.lineCap = 'round';
  g.beginPath(); g.moveTo(c - 140, 436); g.quadraticCurveTo(c, 446, c + 130, 430); g.stroke();       // underline
  // clear hub, then the hole
  g.fillStyle = '#d7dce0'; g.beginPath(); g.arc(c, c, 92, 0, 7); g.fill();
  g.strokeStyle = '#9aa2a9'; g.lineWidth = 2; [92, 70, 52].forEach(r => { g.beginPath(); g.arc(c, c, r, 0, 7); g.stroke(); });
  g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(c, c, 30, 0, 7); g.fill();
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const top = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.3, metalness: 0.35, transparent: true, alphaTest: 0.5 });
  const edge = new THREE.MeshStandardMaterial({ color: 0xc9ced3, metalness: 0.8, roughness: 0.25 });
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 5.6, 0.12, 64), [edge, top, edge]);
  disc.position.set(x, y, z); disc.rotation.y = 0.6 + Math.PI / 2 - 0.25;   // writing toward the front
  disc.castShadow = disc.receiveShadow = true;
  p.add(disc);
  return disc;
}

/** An original gamer sticker: a red-rimmed shield with crossed axes. */
function raidSticker(p, x, y, z) {
  return decal(p, 3.4, 4, x, y, z, -0.1, (g, W, H) => {
    const shield = inset => {
      g.beginPath();
      g.moveTo(inset, inset); g.lineTo(W - inset, inset); g.lineTo(W - inset, H * 0.55);
      g.quadraticCurveTo(W - inset, H * 0.82, W / 2, H - inset);
      g.quadraticCurveTo(inset, H * 0.82, inset, H * 0.55); g.closePath();
    };
    g.fillStyle = '#f2efe4'; shield(0); g.fill();                                        // vinyl edge
    g.fillStyle = '#9e1b1b'; shield(8); g.fill();
    g.fillStyle = '#1b0f0c'; shield(20); g.fill();
    const axe = s => {                                                                   // handle + crescent blade
      g.save(); g.translate(W / 2, H * 0.47); g.rotate(s * 0.72);
      g.fillStyle = '#7a5230'; g.fillRect(-5, -88, 10, 176);
      g.fillStyle = '#c9ccd0'; g.beginPath();
      g.moveTo(4, -78); g.quadraticCurveTo(62, -96, 58, -40); g.quadraticCurveTo(40, -52, 4, -40); g.closePath(); g.fill();
      g.restore();
    };
    axe(-1); axe(1);
    g.fillStyle = '#e0b45a'; g.textAlign = 'center';
    g.font = '700 30px Impact, "Arial Narrow Bold", "Arial Black", sans-serif';
    g.fillText('RAID NIGHT', W / 2, H * 0.2);
    g.font = '700 20px Impact, "Arial Narrow Bold", sans-serif'; g.fillStyle = '#c94a3a';
    g.fillText('LVL 60 · NO AFK', W / 2, H * 0.8);
  });
}
