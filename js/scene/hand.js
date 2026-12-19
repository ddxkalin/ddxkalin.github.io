// The hand that presses the power button in the opening shot: a right hand seen from above,
// index finger out, the rest curled, on a sleeved forearm. Origin = the index fingertip; the finger points along -z.
import * as THREE from 'three';

export function buildHand(scene) {
  const g = new THREE.Group();
  const skin = new THREE.MeshStandardMaterial({ color: 0xe0ac8a, roughness: 0.62 });
  const nail = new THREE.MeshStandardMaterial({ color: 0xf1d3c2, roughness: 0.35 });
  const cloth = new THREE.MeshStandardMaterial({ color: 0x27303f, roughness: 0.95 });
  const put = (geo, mat, x, y, z, rx = 0, rz = 0) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z); m.rotation.set(rx, 0, rz);
    m.castShadow = true; m.raycast = () => {};
    g.add(m);
    return m;
  };
  const cap = (r, len) => new THREE.CapsuleGeometry(r, len, 6, 14);
  const along = Math.PI / 2;                                             // lay a capsule or cylinder along z

  put(cap(0.8, 6.2), skin, 0, 0, 3.9, along);                            // index finger
  put(new THREE.BoxGeometry(1.1, 0.14, 1.25), nail, 0, 0.74, 0.95);
  [1.85, 3.65, 5.3].forEach((x, i) => {                                  // middle, ring, little: curled under
    put(new THREE.SphereGeometry(0.98 - i * 0.06, 14, 10), skin, x, 0.15, 8.4 + i * 0.35);
    put(cap(0.8 - i * 0.05, 2), skin, x, -1.35, 7.7 + i * 0.35, 0.25);
  });
  put(cap(0.9, 3), skin, -1.5, -1.3, 9.4, along, 0.18);                  // thumb, tucked in
  put(new THREE.SphereGeometry(1, 20, 14), skin, 2.7, -0.35, 12.6).scale.set(4.3, 1.75, 5);   // back of the hand
  put(new THREE.CylinderGeometry(3, 2.5, 9, 20), skin, 2.7, -0.4, 20.5, along).scale.set(1.15, 1, 0.72);   // wrist
  put(new THREE.TorusGeometry(3.45, 0.55, 8, 24), cloth, 2.7, -0.4, 24.6).scale.set(1.1, 0.78, 1);        // cuff
  put(new THREE.CylinderGeometry(4.6, 3.5, 46, 22), cloth, 2.7, -0.4, 47.5, along).scale.set(1.1, 1, 0.78); // sleeve

  g.visible = false;
  scene.add(g);
  return g;
}
