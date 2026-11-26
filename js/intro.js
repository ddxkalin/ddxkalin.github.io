// Opening shot: you open your eyes at the desk, put your glasses on, the room comes into focus.
// The world outside the lenses is blurred with a backdrop filter; the lens shapes are holes in its mask.
// Geometry is in a 300 × 300 box measured in vw, so the glasses keep their shape on any screen.

const LENS = { w: 46, h: 36, r: 13, gap: 8, cy: 150 };          // each lens, in vw
const L = { x: 150 - LENS.gap / 2 - LENS.w }, R = { x: 150 + LENS.gap / 2 };
const top = LENS.cy - LENS.h / 2;

const lensPath = x => {
  const { w, h, r } = LENS, y = top;
  return `M${x + r},${y}h${w - 2 * r}a${r},${r} 0 0 1 ${r},${r}v${h - 2 * r}a${r},${r} 0 0 1 -${r},${r}h-${w - 2 * r}a${r},${r} 0 0 1 -${r},-${r}v-${h - 2 * r}a${r},${r} 0 0 1 ${r},-${r}z`;
};
// Lens shapes only, cropped to the lenses' bounding box. The blur layer stays screen-sized (a huge
// backdrop-filter layer gets dropped by the browser); this small image is moved and scaled instead,
// and XOR-ed with a solid layer so everything except the lenses is blurred.
const BOX = { x: L.x, y: top, w: R.x + LENS.w - L.x, h: LENS.h };
const LENS_SVG = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' viewBox='${BOX.x} ${BOX.y} ${BOX.w} ${BOX.h}' preserveAspectRatio='none'><path fill='#000' d='${lensPath(L.x)} ${lensPath(R.x)}'/></svg>`)}")`;

const FRAMES = `
<svg class="intro-frames" viewBox="0 0 300 300" preserveAspectRatio="none" aria-hidden="true">
  <defs>
    <linearGradient id="tort" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#3a2216"/><stop offset=".45" stop-color="#1b0f09"/><stop offset=".7" stop-color="#4a2a18"/><stop offset="1" stop-color="#140a06"/>
    </linearGradient>
  </defs>
  <path d="${lensPath(L.x)}" fill="none" stroke="url(#tort)" stroke-width="3.4"/>
  <path d="${lensPath(R.x)}" fill="none" stroke="url(#tort)" stroke-width="3.4"/>
  <path d="M${L.x + LENS.w},${top + 9} q4,-4 ${LENS.gap},0" fill="none" stroke="url(#tort)" stroke-width="2.6"/>
  <path d="M${L.x},${top + 7} L${L.x - 70},${top - 4}" stroke="url(#tort)" stroke-width="3" stroke-linecap="round"/>
  <path d="M${R.x + LENS.w},${top + 7} L${R.x + LENS.w + 70},${top - 4}" stroke="url(#tort)" stroke-width="3" stroke-linecap="round"/>
  <path d="${lensPath(L.x)}" fill="rgba(160,200,255,.05)"/><path d="${lensPath(R.x)}" fill="rgba(160,200,255,.05)"/>
  <path d="M${L.x + 8},${top + 6} l10,-1" stroke="rgba(255,255,255,.35)" stroke-width=".8" stroke-linecap="round"/>
  <path d="M${R.x + 8},${top + 6} l10,-1" stroke="rgba(255,255,255,.35)" stroke-width=".8" stroke-linecap="round"/>
</svg>`;

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const span = (t, a, b) => clamp((t - a) / (b - a));
const outCubic = k => 1 - (1 - k) ** 3;
const inCubic = k => k * k * k;
const inOut = k => (k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2);

/**
 * Plays the opening shot. onPose(k) moves the camera (0 = head down, 1 = looking at the desk).
 * Resolves with true when it finishes, false when the visitor skips it.
 */
export function playIntro({ onPose, focus }) {
  const root = document.createElement('div');
  root.className = 'intro';
  root.setAttribute('aria-hidden', 'true');
  root.innerHTML = `<div class="intro-blur"></div><div class="intro-rig">${FRAMES}</div><div class="intro-lids"></div>`;
  document.body.append(root);
  const rig = root.querySelector('.intro-rig');
  // look at the machine: centre the lenses on it (on phones the 3D view is only the top of the page)
  const box = focus?.getBoundingClientRect();
  const cy = box && box.height ? Math.min(innerHeight / 2, box.top + box.height / 2) : innerHeight / 2;
  rig.style.top = `calc(${cy}px - 150vw)`;
  const frames = root.querySelector('.intro-frames');
  const blur = root.querySelector('.intro-blur');
  const lids = root.querySelector('.intro-lids');

  // the lenses must end up covering the whole screen, even on tall phones
  const endScale = Math.max(3.2, (innerHeight / innerWidth) * 100 / LENS.h * 1.25);
  const T = 3700;
  const layers = `${LENS_SVG}, linear-gradient(#000 0 0)`;
  blur.style.webkitMaskImage = layers; blur.style.maskImage = layers;
  const placeLenses = (yVh, s) => {
    const size = `${BOX.w * s}vw ${BOX.h * s}vw, 100% 100%`;
    const pos = `calc(50vw + ${(BOX.x - 150) * s}vw) calc(${cy}px + ${yVh}vh + ${(BOX.y - 150) * s}vw), 0 0`;
    blur.style.webkitMaskSize = size; blur.style.maskSize = size;
    blur.style.webkitMaskPosition = pos; blur.style.maskPosition = pos;
  };

  return new Promise(resolve => {
    let start = null, done = false;
    const finish = completed => {
      if (done) return; done = true;
      removeEventListener('pointerdown', skip, true); removeEventListener('keydown', skip, true);
      root.classList.add('out');
      setTimeout(() => root.remove(), completed ? 350 : 0);
      resolve(completed);
    };
    const skip = () => finish(false);
    addEventListener('pointerdown', skip, true);
    addEventListener('keydown', skip, true);

    (function frame(now) {
      if (done) return;
      start ??= now;
      const t = now - start;

      // eyes open, then a slow blink while the world is still blurry
      const open = outCubic(span(t, 100, 800)) * (1 - 0.9 * Math.sin(Math.PI * span(t, 900, 1180)));
      lids.style.setProperty('--open', open.toFixed(3));

      // glasses rise from below into view, tilting level as they come up…
      const rise = outCubic(span(t, 1150, 2250));
      // …then come up to the face: the frames grow past the edges and the lenses fill the view
      const on = inCubic(span(t, 2350, 3200));
      const y = (1 - rise) * 85;                                   // vh below the resting point
      const s = 1 + on * (endScale - 1);
      rig.style.transform = `translateY(${y}vh) scale(${s})`;
      placeLenses(y, s);
      frames.style.opacity = String(1 - span(t, 2800, 3200));
      blur.style.setProperty('--blur', `${(14 * (1 - on)).toFixed(2)}px`);
      blur.style.setProperty('--dim', (0.8 + 0.2 * on).toFixed(3));

      onPose(inOut(span(t, 400, 3300)));                           // head lifts while the glasses go on
      if (t >= T) finish(true); else requestAnimationFrame(frame);
    })(performance.now());
  });
}
