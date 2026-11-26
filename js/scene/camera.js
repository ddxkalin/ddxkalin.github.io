// Camera framings (home, part, docked on the monitor), the fly between them and the idle sway.
import * as THREE from 'three';
import { SCREEN_W, SCREEN_H } from './monitor.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);

export function createRig(camera, controls, { flat, reduce, screen }) {
  const HOME_T = flat ? V(0, 2, 2) : V(19, 8, -2);
  const HOME_DIR = (flat ? V(0.42, 0.66, 0.62) : V(0.36, 0.5, 0.79)).normalize();
  const BASE_D = flat ? 100 : 112;
  const BASE_ASPECT = flat ? 1.3 : 1.9;             // wider than this needs no extra distance

  let aspect = 1.6, placed = false, idle = !reduce, fly = false, last = 0, turning = false;
  let mode = { kind: 'home' }, goalT = HOME_T.clone(), goalD = BASE_D, goalDir = null;
  const off = new THREE.Vector3();

  const widen = () => Math.max(1, BASE_ASPECT / aspect);
  const homeD = () => BASE_D * widen();
  function dockD() {
    const t = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const h = (SCREEN_H + 4.5) / 2, w = (SCREEN_W + 4.5) / 2;    // screen plus a sliver of bezel
    return Math.max(h / t, w / (t * aspect));
  }

  function aim(next) {
    const wasDocked = mode.kind === 'dock';
    mode = next; idle = false; fly = true; goalDir = null;
    if (mode.kind === 'dock') {
      goalT = screen.center.clone(); goalD = dockD(); goalDir = screen.normal.clone();
    } else if (mode.kind === 'part') {
      const u = mode.group.userData;
      goalT = u.center.clone(); goalT.y += u.lift;
      if (flat) goalD = (30 + u.size * 1.15) * widen();
      else { goalT = HOME_T.clone().lerp(goalT, 0.15); goalD = homeD() * 0.92; }  // lean toward the part, keep the monitor in frame
    } else {
      goalT = HOME_T.clone(); goalD = homeD();
    }
    // turn back from the screen; a turn still in progress must finish even if the target changes again
    turning = mode.kind !== 'dock' && (wasDocked || turning);
    if (turning) goalDir = HOME_DIR.clone();
  }

  function place() {
    controls.target.copy(HOME_T);
    camera.position.copy(HOME_DIR).multiplyScalar(homeD()).add(HOME_T);
    placed = true;
  }

  return {
    get docked() { return mode.kind === 'dock'; },
    home: () => aim({ kind: 'home' }),
    part: group => aim({ kind: 'part', group }),
    dock: () => aim({ kind: 'dock' }),
    interrupt() { idle = false; fly = false; turning = false; },
    still() { idle = false; },                        // stop the sway without cancelling a fly

    resize(a) {
      aspect = a;
      controls.maxDistance = homeD() * 1.45;
      if (!placed || idle) place();
      if (!idle) aim(mode);                            // re-fit the current framing to the new shape
    },

    update(t) {
      const dt = Math.min(0.1, (t - last) / 1000 || 0); last = t;
      if (idle) {
        const D = homeD(), hz = Math.sqrt(1 - HOME_DIR.y ** 2);
        const az = Math.atan2(HOME_DIR.x, HOME_DIR.z) + 0.16 * Math.sin(t / 3800);
        camera.position.set(HOME_T.x + D * hz * Math.sin(az), HOME_T.y + D * HOME_DIR.y, HOME_T.z + D * hz * Math.cos(az));
      }
      if (fly) {
        const k = reduce ? 1 : 1 - Math.exp(-dt * 4.5);       // frame-rate independent ease
        off.copy(camera.position).sub(controls.target);
        let len = off.length();
        controls.target.lerp(goalT, k);
        len += (goalD - len) * k;
        if (goalDir) off.normalize().lerp(goalDir, k).normalize();
        camera.position.copy(controls.target).addScaledVector(off.setLength(len), 1);
        if (controls.target.distanceTo(goalT) < 0.02 && Math.abs(len - goalD) < 0.05 && (!goalDir || off.angleTo(goalDir) < 0.005)) fly = turning = false;
      }
      controls.update();
    },
  };
}
