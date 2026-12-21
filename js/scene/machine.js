// The opened desktop PC, built like a real 1997 machine. Each selectable part is a group with
// userData { id, lift }; what its card says is in HARDWARE (js/content.js).
import * as THREE from 'three';
import { C, add, box, cyl, tube, label, sticker, glow, outline } from './helpers.js';

export const SLOTS = [-19.5, -17.5, -15.5, -13.5, -11.5];   // expansion slot x positions

export function buildMachine(scene) {
  const { BEIGE, BEIGE2, STEEL, STEEL2, PCB, BLACK, CREAM, GOLD, CAP } = C;
  const parts = {};
  const quiet = m => { m.raycast = () => {}; return m; };
  /** A flat grey ribbon cable along a path (half-width W across x), with the red pin-1 stripe. */
  function ribbon(g, path, W) {
    const curve = new THREE.CatmullRomCurve3(path.map(a => new THREE.Vector3(...a)));
    const pos = [], idx = [], N = 32;
    for (let i = 0; i <= N; i++) {
      const q = curve.getPoint(i / N);
      pos.push(q.x - W, q.y, q.z, q.x + W, q.y, q.z);
      if (i < N) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
    add(g, geo, new THREE.MeshStandardMaterial({ color: 0xb9bdbf, side: THREE.DoubleSide, roughness: 0.9 }), 0, 0, 0);
    tube(g, path.map(([x, y, z]) => [x - W, y, z]), 0.09, 0xc0392b);
  }
  /** Four screw heads on the top face of a w × d box centred at (x, z). */
  function screws(g, x, y, z, w, d) {
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => {
      cyl(g, 0.32, 0.08, STEEL2, x + sx * (w / 2 - 0.7), y + 0.04, z + sz * (d / 2 - 0.7));
      box(g, 0.44, 0.02, 0.08, BLACK, x + sx * (w / 2 - 0.7), y + 0.09, z + sz * (d / 2 - 0.7));
    });
  }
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
  const powerBtn = cyl(shell, 1.1, 0.4, BEIGE2, -18.5, 6.5, 20.1); powerBtn.rotation.x = Math.PI / 2;   // power button
  const turboBtn = box(shell, 3.4, 1.2, 0.3, BEIGE2, -14.2, 6.5, 20.1);     // turbo button: it works
  turboBtn.userData = { id: 'turbo' };
  label(shell, 'TURBO', 2.6, 0.5, -14.2, 5.55, 20.02, { bg: '#d8cdb0', fg: '#8e8469', face: 'front' });
  const powerLed = box(shell, 0.6, 0.6, 0.2, glow(0x3ddc68), -10.6, 6.5, 20.08);
  const hddLed = box(shell, 0.6, 0.6, 0.2, glow(0xffb02e), -9.4, 6.5, 20.08);
  const turboLed = box(shell, 0.6, 0.6, 0.2, glow(0xffd23a), -8.2, 6.5, 20.08);
  const mhz = mhzDisplay(shell, -4, 6.45, 20.03);
  label(shell, 'KALIN STOEV · PERSONAL COMPUTER', 15, 1.1, -12.5, 8.6, 20.02, { bg: '#d8cdb0', fg: '#8e8469', face: 'front' });
  applauseSticker(shell, 13.75, 7.55, 20.03);
  dopeZooSticker(shell, 7.4, 7.3, 20.035);
  hordeSticker(shell, -15.6, 3.3, 20.03);

  // PC speaker on the floor, front-panel LED wires to the board, a case fan on the rear panel
  cyl(shell, 1.9, 1.1, BLACK, -19.6, 1.05, 14.5); cyl(shell, 1.3, 0.1, 0x3b3b3b, -19.6, 1.62, 14.5); cyl(shell, 0.5, 0.14, STEEL, -19.6, 1.66, 14.5);
  [0xd23b3b, 0xf2efe4, 0x3ddc68, 0x2d4ea3].forEach((c, i) =>
    quiet(tube(shell, [[-10.8 + i * 0.4, 6.4, 18], [-13 + i * 0.3, 3.4, 16], [-18.8 + i * 0.25, 2.2, 9], [-18.6 + i * 0.3, 1.7, 5.1]], 0.1, c)));
  box(shell, 2.2, 0.5, 0.5, BLACK, -18.1, 1.6, 4.85);                                    // front-panel header
  box(shell, 7.4, 7.4, 1.6, 0x1b1b1b, -5.5, 6.4, -18.8);
  const caseFan = new THREE.Group(); caseFan.position.set(-5.5, 6.4, -17.95); shell.add(caseFan);
  cyl(caseFan, 1.2, 0.3, 0x2a2a2a, 0, 0, 0).rotation.x = Math.PI / 2;
  for (let i = 0; i < 7; i++) {
    const a = i / 7 * Math.PI * 2;
    box(caseFan, 2.2, 1.1, 0.08, 0x3d3d3d, Math.cos(a) * 2.1, Math.sin(a) * 2.1, 0).rotation.set(0.35, 0, a, 'ZXY');
  }
  add(shell, new THREE.TorusGeometry(3.4, 0.14, 6, 40), STEEL, -5.5, 6.4, -17.8);
  [1.2, 2.3].forEach(r => add(shell, new THREE.TorusGeometry(r, 0.09, 6, 32), STEEL, -5.5, 6.4, -17.8));
  quiet(tube(shell, [[-5.5, 3, -18.4], [-6.5, 2, -17.2], [-9.6, 1.8, -15]], 0.1, 0xb3261e));

  /* motherboard: ASUS TX97 */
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
  { // copper traces and solder points, drawn once
    const cv = document.createElement('canvas'); cv.width = 520; cv.height = 480;
    const g = cv.getContext('2d'); let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    g.strokeStyle = 'rgba(150,225,175,.38)'; g.fillStyle = 'rgba(214,196,120,.7)'; g.lineWidth = 2;
    for (let i = 0; i < 46; i++) {
      let x = rnd() * 520, y = rnd() * 480; g.beginPath(); g.moveTo(x, y);
      for (let k = 0; k < 3; k++) {
        const len = 30 + rnd() * 90;
        if (k % 2 === (i % 2)) x += (rnd() > 0.5 ? 1 : -1) * len; else { const d = (rnd() > 0.5 ? 1 : -1) * 16; x += d; y += rnd() > 0.5 ? 16 : -16; g.lineTo(x, y); y += (rnd() > 0.5 ? 1 : -1) * len; }
        g.lineTo(x, y);
      }
      g.stroke(); g.fillRect(x - 3, y - 3, 6, 6);
    }
    for (let i = 0; i < 5; i++) for (let k = 0; k < 9; k++) g.fillRect(30 + k * 7, 300 + i * 7, 3, 3);       // a via field
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    const t = add(board, new THREE.PlaneGeometry(26, 24), new THREE.MeshStandardMaterial({ map: tex, transparent: true, depthWrite: false, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -1 }), -8, 1.36, -7);
    t.rotation.x = -Math.PI / 2; t.castShadow = false;
  }
  // voltage regulators: finned heat sink, two copper chokes, a crystal, jumpers, small ICs, a floppy header
  box(board, 3.2, 0.5, 1.6, BLACK, -5.6, 1.6, -15.2);
  for (let i = 0; i < 6; i++) box(board, 0.2, 1.5, 1.6, STEEL, -6.9 + i * 0.52, 2.6, -15.2);
  [[-2.4, -16], [-2.4, -13.2]].forEach(([x, z]) => { add(board, new THREE.TorusGeometry(0.75, 0.38, 8, 20), 0xb87333, x, 1.75, z).rotation.x = Math.PI / 2; });
  cyl(board, 0.45, 1.5, 0xc9ced2, -9.2, 1.8, -13.2).rotation.z = Math.PI / 2;
  [0, 1, 2].forEach(i => box(board, 0.45, 0.6, 0.9, i === 1 ? 0x2d4ea3 : 0xd23b3b, -9.8 + i * 0.7, 1.65, 1.6));
  [[-8.4, -0.6, 2.2, 1], [-6.6, 1.4, 1.2, 2], [-10, -9.6, 1.6, 1], [3, -3.9, 1, 1.6], [-20, -1, 0.9, 1.8]].forEach(([x, z, w, d]) => box(board, w, 0.28, d, BLACK, x, 1.49, z));
  for (let i = 0; i < 7; i++) box(board, 0.3, 0.16, 0.7, i % 2 ? 0x2a2a2a : 0xc9b68a, -9 + i * 0.6, 1.43, -2.4);   // resistor row
  box(board, 3.4, 0.7, 0.8, BLACK, 0.5, 1.7, 4.35);                                           // floppy header
  label(board, 'ASUS TX97', 5.6, 1.1, -4.6, 1.38, 3.3, { bg: '#1e6b45', fg: '#e6f5ea' });
  [[1.6, 0.2], [1.6, 1.9]].forEach(([x, z]) => {                                              // 512 KB of burst cache
    box(board, 2, 0.32, 1.3, BLACK, x + 0.4, 1.51, z); label(board, 'CACHE 256K', 1.6, 0.4, x + 0.4, 1.68, z, { bg: '#161616', fg: '#8f979b' });
  });
  for (let i = 0; i < 4; i++) [-18.6, -6].forEach(z => box(board, 0.9, 1.1, 0.35, STEEL, i * 1.25, 1.95, z));   // SIMM socket clips
  for (let i = 0; i < 4; i++) for (let k = 0; k < 2; k++) cyl(board, 0.07, 0.6, GOLD, -7.2 + i * 0.35, 1.6, 1.4 + k * 0.4);   // jumper pins

  /* CPU: Pentium MMX under its cooler */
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
  for (let i = 0; i < 4; i++) cyl(cpu, 0.22, 0.1, STEEL2, -4 + (i % 2 ? 2.3 : -2.3), 4.9, -6 + (i < 2 ? 2.3 : -2.3));   // fan screws
  sticker(cpu, 5.1, 1.5, -4, 3, -3.72, [['INTEL', 0.34, { fg: '#cfe3ff' }], ['PENTIUM MMX 233', 0.46]], { bg: '#123a8c', fg: '#ffffff', face: 'front' });
  quiet(tube(cpu, [[-1.6, 4.3, -7.6], [-0.9, 3.4, -8.2], [-1, 1.7, -9.2]], 0.09, 0xb3261e)); quiet(tube(cpu, [[-1.6, 4.2, -7.3], [-0.7, 3.2, -8], [-0.8, 1.7, -9.2]], 0.09, BLACK));
  outline(cpu);

  /* RAM: a pair of Kingston SIMMs, two sockets free */
  const ram = part('ram', 5);
  for (let i = 0; i < 2; i++) {
    const x = i * 1.25;
    box(ram, 0.18, 3.2, 12.2, 0x0f5a34, x, 3.5, -12.3);
    for (let k = 0; k < 8; k++) box(ram, 0.36, 1.7, 1.05, BLACK, x, 3.75, -17.3 + k * 1.43);
    for (let k = 0; k < 24; k++) box(ram, 0.21, 0.36, 0.34, GOLD, x, 2.1, -18 + k * 0.496);        // 72-pin edge
    cyl(ram, 0.22, 0.2, 0x0a2a1a, x, 4.6, -18.05).rotation.z = Math.PI / 2;
    sticker(ram, 5.4, 1.5, x + 0.19, 3.8, -11.4, [['KINGSTON', 0.46, { fg: '#ffffff', bg: '#b3121d' }], ['32MB EDO SIMM 60ns', 0.34]], { face: 'side' });
  }
  outline(ram);

  /* chipset: Intel 430TX */
  const chipset = part('chipset', 4);
  box(chipset, 3.6, 0.45, 3.6, BLACK, -1, 1.58, 0.6);
  for (let i = 0; i < 9; i++) { box(chipset, 4, 0.1, 0.14, STEEL, -1, 1.42, -0.8 + i * 0.35); box(chipset, 0.14, 0.1, 4, STEEL, -2.4 + i * 0.35, 1.42, 0.6); }
  sticker(chipset, 3.1, 3.1, -1, 1.82, 0.6, [['INTEL', 0.26], ['430TX', 0.26], ['FW82439TX', 0.15, { light: 1 }], ['© 1997', 0.13, { light: 1 }]], { bg: '#161616', fg: '#c5cbce' });
  cyl(chipset, 0.14, 0.02, 0x5a6064, -2.4, 1.83, 2);
  outline(chipset);

  /* BIOS chip + clock battery: Award */
  const bios = part('bios', 4);
  box(bios, 4.4, 0.55, 1.6, BLACK, -15, 1.63, -1.2);
  for (let i = 0; i < 8; i++) box(bios, 0.22, 0.3, 2, GOLD, -16.75 + i * 0.5, 1.5, -1.2);
  sticker(bios, 3.9, 1.35, -15, 1.93, -1.2, [['AWARD BIOS', 0.44], ['PCI/PNP 586 · 1997', 0.28, { light: 1 }]], { fg: '#1d2530',
    paint: (g, W, H) => { const f = g.createLinearGradient(0, 0, W, H); ['#8d979f', '#6fa8a2', '#a583ad', '#97a86a', '#7d93bd', '#9aa2a8'].forEach((c, i) => f.addColorStop(i / 5, c)); g.fillStyle = f; g.fillRect(0, 0, W, H); } });   // holographic foil
  cyl(bios, 1.25, 0.3, BLACK, -10.6, 1.5, -1); cyl(bios, 1.05, 0.35, 0xcfd4d7, -10.6, 1.72, -1);
  label(bios, '+ CR2032', 1.4, 0.4, -10.6, 1.91, -1, { bg: '#cfd4d7', fg: '#70787c' });
  outline(bios);

  /* expansion cards. The tall Voodoo stands behind the short S3, so both can be read from the front right. */
  function card(id, slot, len, h, pcb) {
    const g = part(id, 7), x = SLOTS[slot], z0 = -19.3, edge = Math.min(len - 1.5, 8);
    box(g, 0.18, h, len, pcb, x, 1.95 + h / 2, z0 + len / 2);
    for (let i = 0; i < Math.floor(edge / 0.42); i++) box(g, 0.21, 0.5, 0.28, GOLD, x, 1.9, z0 + 1.35 + i * 0.42);
    box(g, 1.7, 9, 0.12, 0xc4cace, x, 5.2, -19.5);
    return {
      g, x,
      /** A chip at (along the card, height); text is printed on it. */
      chip(z, y, w, d, lines) {
        box(g, 0.34, d, w, BLACK, x + 0.16, y, z0 + z);
        if (lines) sticker(g, w * 0.92, d * 0.86, x + 0.34, y, z0 + z, lines.map(l => [l, 0.8 / lines.length]), { bg: '#161616', fg: '#c5cbce', face: 'side' });
      },
      print: (z, y, w, d, lines, o) => sticker(g, w, d, x + 0.11, y, z0 + z, lines, { bg: '#' + pcb.toString(16).padStart(6, '0'), fg: '#eef6ef', face: 'side', ...o }),
      caps(from, n, step, y) { for (let i = 0; i < n; i++) { cyl(g, 0.3, 0.7, CAP, x + 0.42, y, z0 + from + i * step).rotation.z = Math.PI / 2; } },
      jacks(cols) { cols.forEach((c, i) => cyl(g, 0.38, 0.5, c, x, 7.6 - i * 1.3, -19.7).rotation.x = Math.PI / 2); },
      done() { outline(g); },
    };
  }
  { const c = card('sound', 0, 15, 7.4, 0x2c6e3f);
    c.chip(4, 5.4, 2.6, 2.4, ['CREATIVE', 'CT8903']); c.chip(8, 5.4, 2.6, 2.4, ['EMU8000']); c.chip(11.6, 5, 1.6, 2.8);
    c.print(8.6, 8.1, 11, 1.3, [['CREATIVE SOUND BLASTER AWE64', 0.8]]);
    c.caps(2, 5, 1, 3.3); c.jacks([0x3a7bd5, 0xd96a9a, 0x3ddc68]); c.done(); }
  { const c = card('net', 1, 9.5, 5.2, 0x1f6a55);
    c.chip(4.4, 4.2, 2.6, 2.4, ['3COM', 'PARALLEL', 'TASKING']); c.chip(7.4, 3.8, 1.3, 1.8);
    c.print(5.2, 6.4, 7, 0.9, [['3COM ETHERLINK III', 0.85]]); c.done(); }
  { const c = card('voodoo', 3, 13, 7.4, 0x1f5f3a);
    c.chip(4, 5.2, 2.7, 2.7, ['3DFX', 'VOODOO']); c.chip(8, 5.2, 2.7, 2.7, ['3DFX', 'VOODOO']);
    for (let i = 0; i < 4; i++) c.chip(11.2 + (i % 2), 4.2 + (i > 1 ? 2.2 : 0), 0.75, 1.8);
    c.print(6.8, 8.35, 10.5, 1.4, [['3DFX VOODOO GRAPHICS 4MB', 0.8]], { bg: '#e9a11a', fg: '#1b1205' });
    c.caps(2, 4, 1, 3); c.done(); }
  { const c = card('s3', 4, 9, 4.9, 0x23566f);
    c.chip(4.2, 4, 2.6, 2.3, ['S3', 'TRIO64V+']); c.chip(6.7, 3.5, 1.2, 1.2); c.chip(6.7, 5, 1.2, 1.2);
    c.print(4.8, 6.15, 6.6, 0.85, [['S3 TRIO64V+ · 2MB PCI', 0.85]]); c.done(); }
  quiet(tube(shell, [[SLOTS[4], 5, -20], [SLOTS[4], 4.4, -22.6], [-12.5, 4, -23.2], [SLOTS[3], 3.4, -22.4], [SLOTS[3], 3.2, -20]], 0.3, 0x2b2b2e));   // pass-through: S3 → Voodoo

  /* power supply: Enermax */
  const psu = part('psu', 4);
  box(psu, 14, 8.6, 14, STEEL, 14, 4.8, -12.4);
  outline(psu);
  for (let i = 0; i < 9; i++) box(psu, 0.55, 3.2, 0.08, 0x3a4144, 9.6 + i * 1.15, 6.7, -5.37);     // vent slots
  label(psu, '⚠ NO USER SERVICEABLE PARTS', 6, 0.9, 12.6, 4.4, -5.36, { bg: '#e8c21a', fg: '#1b1b1b', face: 'front' });
  box(psu, 1.4, 1, 0.3, BLACK, 19.4, 3, -5.3); box(psu, 0.5, 0.5, 0.34, 0xb3261e, 19.4, 3, -5.3);   // voltage switch
  screws(psu, 14, 9.1, -12.4, 14, 14);
  sticker(psu, 8.6, 5, 11.7, 9.13, -16.2, [['ENERMAX', 0.26, { bg: '#1c3f94', fg: '#ffffff' }], ['250W AT SWITCHING POWER SUPPLY', 0.15], ['+5V 25A    +12V 10A', 0.15, { light: 1 }], ['−5V 0.5A    −12V 0.5A', 0.15, { light: 1 }], ['115/230V~  60/50Hz', 0.15, { light: 1 }]]);
  cyl(psu, 3.6, 0.1, 0x5f686c, 16.4, 9.12, -10.6);
  [3.3, 2.3, 1.3].forEach(r => { add(psu, new THREE.TorusGeometry(r, 0.12, 8, 40), 0xd0d5d8, 16.4, 9.2, -10.6).rotation.x = Math.PI / 2; });
  [0xd9b520, 0xb3261e, 0x1b1b1b, 0xd2691e].forEach((c, i) =>
    tube(psu, [[8 + i * 0.55, 3.2, -5.6], [7.4 + i * 0.4, 4.6, -3.2], [5.4 + i * 0.3, 3.8, -2.2], [2.4 + i * 0.5, 2.1, -2.6]], 0.2, c));
  [0xd9b520, 0x1b1b1b, 0xb3261e].forEach((c, i) =>
    tube(psu, [[15 + i * 0.5, 2.6, -5.6], [15.4 + i * 0.5, 3.4, -1], [14.6 + i * 0.5, 3.2, 3], [14 + i * 0.5, 3, 5]], 0.2, c));

  /* hard drive: Quantum Fireball */
  const hdd = part('hdd', 5);
  box(hdd, 10, 2.5, 12, 0xc4cace, -12, 1.95, 12);
  outline(hdd);
  sticker(hdd, 4.5, 3.4, -9.4, 3.23, 8, [['QUANTUM', 0.24, { bg: '#1b1b1b', fg: '#ffffff' }], ['FIREBALL ST', 0.24, { fg: '#c2410c' }], ['4.3 GB · 5400 RPM', 0.17, { light: 1 }], ['MASTER · CYL 8912', 0.14, { light: 1 }]]);
  box(hdd, 7, 0.9, 0.12, PCB, -12, 1.4, 18.05); for (let i = 0; i < 4; i++) box(hdd, 0.9, 0.5, 0.12, BLACK, -14.4 + i * 1.5, 1.4, 18.12);   // controller board edge
  cyl(hdd, 3.6, 0.12, 0xb0b7ba, -13.6, 3.22, 12.6); cyl(hdd, 0.8, 0.2, STEEL2, -13.6, 3.26, 12.6);
  box(hdd, 4.2, 0.16, 0.6, STEEL2, -10.4, 3.3, 14.6).rotation.y = 0.5;
  cyl(hdd, 0.8, 0.24, STEEL2, -8.7, 3.3, 15.6);
  ribbon(hdd, [[-12, 2, 3.6], [-12, 4.9, 3.2], [-12, 5.3, 5], [-12, 2.6, 6]], 2.4);   // IDE ribbon from the board header
  screws(hdd, -12, 3.2, 12, 10, 12);

  /* floppy drive: TEAC. The disk in it is the CV */
  const floppy = part('floppy', 5);
  box(floppy, 10, 2.6, 12, 0xb3babd, 0, 2, 12);
  box(floppy, 10.4, 3, 0.2, BEIGE2, 0, 2, 20.05);
  box(floppy, 1.2, 0.6, 0.2, 0x8e8469, 4.2, 1.2, 20.15);
  const disk = new THREE.Group(); disk.userData = { id: 'cvdisk' }; floppy.add(disk);
  box(disk, 9, 0.34, 6, 0x2d4ea3, 0, 2.2, 21);          // the disk, half ejected: clicking it opens the CV
  label(disk, 'CV.PDF', 5.6, 2, 0, 2.39, 22.6);
  sticker(floppy, 5.4, 2.8, -1.8, 3.33, 9.4, [['TEAC', 0.34], ['FD-235HF', 0.24], ['3.5" 1.44MB', 0.2, { light: 1 }]]);
  ribbon(floppy, [[0.5, 2.05, 4.35], [0.5, 4.3, 4.2], [0.5, 4.7, 5.5], [0.5, 2.9, 6.05]], 1.6);
  screws(floppy, 0, 3.3, 12, 10, 12);
  outline(floppy);

  /* CD-ROM: Mitsumi */
  const cdrom = part('cdrom', 5);
  box(cdrom, 14.5, 4.2, 13, 0xb9c0c3, 13.75, 2.9, 11.5);
  sticker(cdrom, 7.4, 4, 11.2, 5.03, 9, [['MITSUMI', 0.3, { bg: '#0f4c81', fg: '#ffffff' }], ['CD-ROM DRIVE 24X', 0.24], ['MODEL FX240 · ATAPI', 0.17, { light: 1 }]]);
  label(shell, 'MITSUMI  24x', 4, 0.55, 16.8, 4.2, 20.17, { bg: '#c4b896', fg: '#6e664e', face: 'front' });
  screws(cdrom, 13.75, 5, 11.5, 14.5, 13);
  label(cdrom, 'CLASS 1 LASER PRODUCT', 5, 0.9, 17, 5.03, 15.4, { bg: '#e8c21a', fg: '#1b1b1b' });
  outline(cdrom);
  quiet(tube(shell, [[8, 4, 5.1], [5, 3.2, 3.9], [-4, 2.5, 2.6], [-12.4, 2.3, -2.9], [-17.4, 2.5, -3.4], [-19.2, 4.2, -4.7]], 0.11, 0x6f767a));   // audio cable to the sound card, low across the board

  return { parts, shell, fan, caseFan, hddLed, powerLed, powerBtn, turboBtn, turboLed, mhz };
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

/** A die-cut sticker from an image file (transparent PNG), facing +z. */
function imageSticker(p, url, w, h, x, y, z, rot) {
  const tex = new THREE.TextureLoader().load(url);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.4, transparent: true, alphaTest: 0.5 }));
  m.position.set(x, y, z); m.rotation.z = rot; m.receiveShadow = true;
  p.add(m);
  return m;
}

/** Horde sticker: the crest from the image Kalin supplied, die-cut with a white edge (media/img/horde-sticker.png). */
function hordeSticker(p, x, y, z) {
  return imageSticker(p, 'media/img/horde-sticker.png', 2.6, 2.6 * 392 / 256, x, y, z, -0.08);
}

/** The red 7-segment clock display next to the turbo button. set(text) redraws it; set(null) turns it dark. */
function mhzDisplay(p, x, y, z) {
  const W = 330, H = 112, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d');
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const SEG = { 0: 'abcdef', 1: 'bc', 2: 'abdeg', 3: 'abcdg', 4: 'bcfg', 5: 'acdfg', 6: 'acdefg', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg', ' ': '' };
  function digit(ch, ox, lit) {                                   // a classic slanted 7-segment digit
    const w = 44, h = 76, t = 9, oy = 18, k = 0.12;
    const at = (sx, sy) => [ox + sx + (h - sy) * k, oy + sy];
    const seg = { a: [[t, 0], [w - t, 0], [w - t * 1.6, t], [t * 1.6, t]], d: [[t * 1.6, h - t], [w - t * 1.6, h - t], [w - t, h], [t, h]],
      g: [[t, h / 2 - t / 2], [w - t, h / 2 - t / 2], [w - t, h / 2 + t / 2], [t, h / 2 + t / 2]],
      f: [[0, t], [t, t * 1.6], [t, h / 2 - t], [0, h / 2 - t / 2]], b: [[w, t], [w, h / 2 - t / 2], [w - t, h / 2 - t], [w - t, t * 1.6]],
      e: [[0, h / 2 + t / 2], [t, h / 2 + t], [t, h - t * 1.6], [0, h - t]], c: [[w, h / 2 + t / 2], [w, h - t], [w - t, h - t * 1.6], [w - t, h / 2 + t]] };
    for (const [s, pts] of Object.entries(seg)) {
      const on = lit && (SEG[ch] || '').includes(s);
      g.fillStyle = on ? '#ff3b22' : 'rgba(255,60,30,.08)';
      g.shadowColor = on ? 'rgba(255,60,30,.9)' : 'transparent'; g.shadowBlur = on ? 10 : 0;
      g.beginPath(); pts.forEach(([sx, sy], i) => g[i ? 'lineTo' : 'moveTo'](...at(sx, sy))); g.closePath(); g.fill();
    }
  }
  function set(text) {
    g.shadowBlur = 0; g.fillStyle = '#1a0905'; g.fillRect(0, 0, W, H);
    [...String(text ?? '').padStart(3, ' ').slice(-3)].forEach((d, i) => digit(d, 18 + i * 64, text != null));
    g.shadowBlur = 0; g.fillStyle = text != null ? '#c0301c' : 'rgba(192,48,28,.25)'; g.font = '700 26px "IBM Plex Sans", Arial, sans-serif'; g.fillText('MHz', 232, 92);
    tex.needsUpdate = true;
  }
  set('233');
  box(p, 5.6, 2.1, 0.12, 0x0c0402, x, y, z);                     // bezel window
  const m = new THREE.Mesh(new THREE.PlaneGeometry(5.3, 1.8), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
  m.position.set(x, y, z + 0.07); p.add(m);
  return { set };
}
