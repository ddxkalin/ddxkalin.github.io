// Camera framings (home, part, docked on the monitor), the fly between them and the idle sway.
import * as THREE from 'three';
import { SCREEN_W, SCREEN_H } from './monitor.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);

export function createRig(camera, controls, { flat, reduce, screen }) {
  const HOME_T = flat ? V(0, 2, 2) : V(19, 8, -2);
  const HOME_DIR = (flat ? V(0.42, 0.66, 0.62) : V(0.36, 0.5, 0.79)).normalize();
  const BASE_D = flat ? 100 : 112;
  const BASE_ASPECT = flat ? 1.3 : 1.9;             // wider than this needs no extra distance
  // seated at the desk, eyes on the screen: the opening point-of-view shot
  const POV = flat ? { at: V(6, 26, 66), look: V(0, 5, 0) } : { at: V(31, 29, 80), look: V(27, 10, -6) };

  // …then a glance left at the PC's power button
  const REACH = flat ? { at: V(2, 24, 62), look: V(-10, 5, 14) } : { at: V(24, 28, 78), look: V(2, 6, 10) };

  let aspect = 1.6, placed = false, idle = !reduce, fly = false, turning = false, pov = false;
  let mode = { kind: 'home' }, goalT = HOME_T.clone(), goalD = BASE_D, goalDir = null;
  const off = new THREE.Vector3();
  const FLY_MS = 900, from = { target: V(0, 0, 0), dir: V(0, 0, 1), len: 1 };
  let flyT = null, flyMs = FLY_MS;
  const inOut = k => (k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2);

  const widen = () => Math.max(1, BASE_ASPECT / aspect);
  const homeD = () => BASE_D * widen();
  function dockD() {
    const t = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const h = (SCREEN_H + 4.5) / 2, w = (SCREEN_W + 4.5) / 2;    // screen plus a sliver of bezel
    return Math.max(h / t, w / (t * aspect));
  }

  /** Move to a framing in a fixed time. The view is locked during the move, and for as long as it is on the monitor. */
  function aim(next, snap = false) {
    const wasDocked = mode.kind === 'dock';
    const fromPov = pov; pov = false;
    mode = next; idle = false; fly = true; goalDir = null;
    if (mode.kind === 'dock') {
      goalT = screen.center.clone(); goalD = dockD(); goalDir = screen.normal.clone();
    } else if (mode.kind === 'part') {
      const u = mode.group.userData;
      goalT = u.center.clone(); goalT.y += u.lift;
      if (flat) { goalD = (30 + u.size * 1.15) * widen(); goalT.y -= goalD * 0.12; }     // the spec card covers the lower part of the view
      else { goalT = HOME_T.clone().lerp(goalT, 0.85); goalD = homeD() * 0.5; }   // close enough to read the print on it
    } else {
      goalT = HOME_T.clone(); goalD = homeD();
    }
    // turn back from the screen; a turn still in progress must finish even if the target changes again
    turning = mode.kind !== 'dock' && (wasDocked || turning || fromPov);
    if (turning) goalDir = HOME_DIR.clone();
    from.target.copy(controls.target);
    off.copy(camera.position).sub(controls.target); from.len = off.length(); from.dir.copy(off).normalize();
    flyT = null; flyMs = reduce || snap ? 0 : fromPov ? FLY_MS * 1.6 : FLY_MS;
    controls.enabled = false;
  }
  function land() { fly = turning = false; controls.enabled = mode.kind !== 'dock'; }

  function place() {
    controls.target.copy(HOME_T);
    camera.position.copy(HOME_DIR).multiplyScalar(homeD()).add(HOME_T);
    placed = true;
  }

  return {
    get docked() { return mode.kind === 'dock'; },
    get settled() { return mode.kind === 'dock' && !fly; },     // on the monitor and no longer moving
    home: () => aim({ kind: 'home' }),
    part: group => aim({ kind: 'part', group }),
    dock: () => aim({ kind: 'dock' }),
    interrupt() { idle = false; pov = false; },              // a stray scroll or click never leaves a move half done
    /** Cut straight to the home framing (used when the opening shot is skipped). */
    homeNow() { pov = false; idle = false; mode = { kind: 'home' }; land(); place(); },
    /** Opening shot. k: 0 = head still lowered, 1 = looking straight at the desk. Holds until home(). */
    pov(k, turn = 0) {                                 // turn: 0 = eyes on the desk, 1 = eyes on the power button
      pov = true; idle = false; fly = false; placed = true;
      const down = 1 - k;
      camera.position.set(POV.at.x, POV.at.y - 5 * down, POV.at.z + 3 * down).lerp(REACH.at, turn);
      controls.target.set(POV.look.x, POV.look.y - 9 * down, POV.look.z + 6 * down).lerp(REACH.look, turn);
    },
    still() { idle = false; },                        // stop the sway without cancelling a fly

    resize(a) {
      aspect = a;
      controls.maxDistance = homeD() * 1.45;
      if (pov) return;                                 // the opening shot owns the camera until it ends
      if (!placed || idle) place();
      if (!idle) aim(mode, !fly);                      // re-fit the current framing to the new shape
    },

    update(t) {
      if (idle) {
        const D = homeD(), hz = Math.sqrt(1 - HOME_DIR.y ** 2);
        const az = Math.atan2(HOME_DIR.x, HOME_DIR.z) + 0.16 * Math.sin(t / 3800);
        camera.position.set(HOME_T.x + D * hz * Math.sin(az), HOME_T.y + D * HOME_DIR.y, HOME_T.z + D * hz * Math.cos(az));
      }
      if (fly) {
        flyT ??= t;
        const p = flyMs ? Math.min(1, (t - flyT) / flyMs) : 1, k = inOut(p);
        controls.target.lerpVectors(from.target, goalT, k);
        off.copy(from.dir); if (goalDir) off.lerp(goalDir, k).normalize();
        camera.position.copy(controls.target).addScaledVector(off, from.len + (goalD - from.len) * k);
        if (p === 1) land();
      } else if (mode.kind === 'dock') {                     // hold still: leftover momentum must not drift the picture
        controls.target.copy(goalT); camera.position.copy(goalT).addScaledVector(goalDir, goalD);
      }
      controls.update();
    },
  };
}
