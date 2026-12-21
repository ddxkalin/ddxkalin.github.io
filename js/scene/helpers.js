// Small geometry helpers. Every part of the machine is built from these.
import * as THREE from 'three';

export const C = {
  BEIGE: 0xd8cdb0, BEIGE2: 0xc4b896, STEEL: 0xaab1b4, STEEL2: 0x868f93,
  PCB: 0x1e6b45, BLACK: 0x161616, CREAM: 0xeee8d6, GOLD: 0xc9a227, CAP: 0x253a7a,
};

const mats = {};
const M = c => (mats[c] ||= new THREE.MeshStandardMaterial({ color: c, roughness: 0.78, metalness: 0.05 }));

export function add(parent, geo, c, x, y, z) {
  const m = new THREE.Mesh(geo, typeof c === 'number' ? M(c) : c);
  m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = true;
  parent.add(m);
  return m;
}
export const box = (p, w, h, d, c, x, y, z) => add(p, new THREE.BoxGeometry(w, h, d), c, x, y, z);
export const cyl = (p, r, h, c, x, y, z) => add(p, new THREE.CylinderGeometry(r, r, h, 28), c, x, y, z);

export function tube(p, pts, r, c) {
  const curve = new THREE.CatmullRomCurve3(pts.map(a => new THREE.Vector3(...a)));
  return add(p, new THREE.TubeGeometry(curve, 32, r, 8), c, 0, 0, 0);
}

export function glow(c, intensity = 0.9) {
  return new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: intensity });
}

/** A printed sticker or silkscreen. face: 'top' (lies flat), 'front' (faces +z) or 'side' (faces +x). */
export function label(p, text, w, d, x, y, z, { bg = '#f2efe4', fg = '#222', face = 'top' } = {}) {
  const cv = document.createElement('canvas');
  cv.width = 512; cv.height = Math.max(32, Math.round(512 * d / w));
  const g = cv.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, cv.width, cv.height);
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
  let size = cv.height * 0.56;
  const font = () => (g.font = `700 ${size}px "IBM Plex Sans", Arial, sans-serif`);
  font();
  while (g.measureText(text).width > cv.width * 0.9) { size *= 0.92; font(); }
  g.fillText(text, cv.width / 2, cv.height / 2);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 }));
  m.position.set(x, y, z);
  if (face === 'top') m.rotation.x = -Math.PI / 2;
  if (face === 'side') m.rotation.y = Math.PI / 2;
  m.receiveShadow = true;
  p.add(m);
  return m;
}

/** A printed sticker with several lines. lines: [[text, height as a share of the sticker, { fg, align: 'left'|'center', bg }], …]
 *  laid out top to bottom; a line with a bg gets a full-width coloured band. paint(g, W, H) draws under the text. */
export function sticker(p, w, d, x, y, z, lines, { bg = '#f2efe4', fg = '#1b1b1b', face = 'top', border = null, paint = null } = {}) {
  const W = 512, H = Math.max(48, Math.round(W * d / w)), cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, W, H); paint?.(g, W, H);
  if (border) { g.strokeStyle = border; g.lineWidth = 8; g.strokeRect(4, 4, W - 8, H - 8); }
  let top = (H - lines.reduce((s, l) => s + l[1] * H, 0)) / 2;
  g.textBaseline = 'middle';
  for (const [text, share, o = {}] of lines) {
    const h = share * H; let size = h * 0.8;
    if (o.bg) { g.fillStyle = o.bg; g.fillRect(0, top, W, h); }
    const font = () => (g.font = `${o.light ? 400 : 700} ${size}px "IBM Plex Sans", Arial, sans-serif`); font();
    while (g.measureText(text).width > W * 0.9) { size *= 0.94; font(); }
    g.fillStyle = o.fg || fg; g.textAlign = o.align || 'center';
    g.fillText(text, o.align === 'left' ? W * 0.05 : W / 2, top + h / 2);
    top += h;
  }
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.75 }));
  m.position.set(x, y, z); m.receiveShadow = true;
  if (face === 'top') m.rotation.x = -Math.PI / 2;
  if (face === 'side') m.rotation.y = Math.PI / 2;
  p.add(m);
  return m;
}

/** Yellow selection box. Call once the part's solid body exists; children added later are not measured. */
export function outline(g) {
  const b = new THREE.Box3().setFromObject(g);
  const s = b.getSize(new THREE.Vector3()), c = b.getCenter(new THREE.Vector3());
  const o = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(s.x + 0.7, s.y + 0.7, s.z + 0.7)),
    new THREE.LineBasicMaterial({ color: 0xffff55 }));
  o.position.copy(c); o.visible = false; o.raycast = () => {};
  g.add(o);
  Object.assign(g.userData, { outline: o, center: c, size: s.length() });
}
