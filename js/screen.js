// Renders everything shown on the monitor: boot lines, BIOS menu, sections, project window.
import { PROFILE, SECTIONS, PROJECTS, GUIDE } from './content.js';

const TBA = '<span class="dim">to be added</span>';
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const val = v => (v == null || v === '' ? TBA : esc(v));
const BRAND = PROFILE.name.toUpperCase();

// Floppy, the tour guide: an original 3.5" diskette character with a guide's cap and pennant.
// Its pupils follow the pointer; it blinks, wiggles when opened and "thinks" between stops.
const FLOPPY = `<svg viewBox="-8 -16 98 90" aria-hidden="true">
  <g class="think"><circle cx="50" cy="-6" r="2.2"/><circle cx="57" cy="-6" r="2.2"/><circle cx="64" cy="-6" r="2.2"/></g>
  <path d="M4 42q-9 3-4 12" stroke="#0b1430" stroke-width="2.6" fill="none" stroke-linecap="round"/>
  <ellipse cx="20" cy="66" rx="7" ry="3.2" fill="#0b1430"/><ellipse cx="44" cy="66" rx="7" ry="3.2" fill="#0b1430"/>
  <path d="M6 4h46l8 8v50a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z" fill="#1f3f9a" stroke="#0b1430" stroke-width="2"/>
  <rect x="17" y="4" width="28" height="17" fill="#c9ced2" stroke="#0b1430" stroke-width="1.5"/>
  <rect x="34" y="8" width="6" height="11" fill="#1f3f9a"/>
  <g class="cap" transform="rotate(-9 32 2)">
    <path d="M13 6Q13-10 32-10Q51-10 51 6Z" fill="#d14b3c" stroke="#0b1430" stroke-width="1.6"/>
    <rect x="13" y="1.5" width="38" height="4.5" fill="#f4f0e2" stroke="#0b1430" stroke-width="1.2"/>
    <path d="M49 5.5q13-2 18 4q-9 2.5-18 0z" fill="#a8362b" stroke="#0b1430" stroke-width="1.4"/>
    <circle cx="32" cy="-10" r="2.2" fill="#ffff55" stroke="#0b1430" stroke-width="1"/>
  </g>
  <rect x="10" y="29" width="44" height="32" rx="2" fill="#f4f0e2" stroke="#0b1430" stroke-width="1.5"/>
  <path d="M14 58.5h36" stroke="#d14b3c" stroke-width="2"/>
  <g class="eyes">
    <circle cx="23" cy="41" r="8.5" fill="#fff" stroke="#0b1430" stroke-width="1.6"/><circle cx="41" cy="41" r="8.5" fill="#fff" stroke="#0b1430" stroke-width="1.6"/>
    <g class="pupils"><circle cx="23" cy="42" r="3.8" fill="#0b1430"/><circle cx="41" cy="42" r="3.8" fill="#0b1430"/>
      <circle cx="24.3" cy="40.6" r="1.1" fill="#fff"/><circle cx="42.3" cy="40.6" r="1.1" fill="#fff"/></g>
  </g>
  <path class="brows" d="M14 30q8-5 15 0M33 30q8-5 15 0" stroke="#0b1430" stroke-width="2" fill="none" stroke-linecap="round"/>
  <path d="M26 52.5q6 5 12 0" stroke="#0b1430" stroke-width="1.9" fill="none" stroke-linecap="round"/>
  <line x1="74" y1="62" x2="74" y2="-12" stroke="#6b4a2a" stroke-width="2.2" stroke-linecap="round"/>
  <path class="pennant" d="M74-12l15 5.5l-15 5.5z" fill="#ffff55" stroke="#0b1430" stroke-width="1.2"/>
  <path d="M60 44q8-1 12-6" stroke="#0b1430" stroke-width="2.6" fill="none" stroke-linecap="round"/>
  <circle cx="74" cy="37" r="3.4" fill="#fff" stroke="#0b1430" stroke-width="1.5"/>
</svg>`;

export function createScreen(el) {
  const title = el.querySelector('[data-s-title]');
  const part = el.querySelector('[data-s-part]');
  const body = el.querySelector('[data-s-body]');
  const foot = el.querySelector('[data-s-foot]');

  // the tour guide lives outside the body, so it survives every re-render
  const guide = document.createElement('div');
  guide.className = 'guide';
  guide.innerHTML = `<div class="guide-bubble" id="guide-bubble" role="status" aria-live="polite" hidden>
      <div class="guide-head"><span>Floppy · Tour guide</span><button type="button" data-guide="close" aria-label="Close the tour guide">×</button></div>
      <p data-guide-text></p><div class="guide-btns" data-guide-btns></div></div>
    <button type="button" class="guide-buddy" data-guide="toggle" aria-expanded="false" aria-controls="guide-bubble" title="Ask Floppy, the tour guide">${FLOPPY}</button>`;
  el.append(guide);
  const bubble = guide.querySelector('.guide-bubble'), buddy = guide.querySelector('.guide-buddy');
  let open = false, where = { kind: 'boot' };
  function say() {
    let text, btns = '';
    const i = where.kind === 'section' ? SECTIONS.indexOf(where.s) : -1;
    if (where.kind === 'section') {
      text = where.s.guide || where.s.heading;
      const next = SECTIONS[i + 1];
      btns = next ? `<a class="gbtn" href="#/${next.slug}">Next stop: ${esc(next.title)} →</a>` : '<a class="gbtn" href="#/">Finish the tour</a>';
    } else if (where.kind === 'project') text = GUIDE.project;
    else if (where.kind === 'menu') { text = GUIDE.menu; btns = `<a class="gbtn" href="#/${SECTIONS[0].slug}">Take the tour</a>`; }
    else text = GUIDE.boot;
    guide.querySelector('[data-guide-text]').textContent = text;
    guide.querySelector('[data-guide-btns]').innerHTML = `${btns}<button type="button" class="gbtn" data-guide="close">Not now</button>`;
  }
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const replay = cls => { guide.classList.remove(cls); void guide.offsetWidth; guide.classList.add(cls); };
  let thinking = 0;
  // between stops: a short "…" beat with eyes up, then the new line
  function think() {
    clearTimeout(thinking);
    if (still) return say();
    guide.classList.add('thinking');
    guide.querySelector('[data-guide-text]').textContent = '…';
    thinking = setTimeout(() => { guide.classList.remove('thinking'); say(); replay('wiggle'); }, 650);
  }
  function setOpen(v) {
    open = v; bubble.hidden = !v; buddy.setAttribute('aria-expanded', String(v)); guide.classList.toggle('is-open', v);
    clearTimeout(thinking); guide.classList.remove('thinking');
    if (v) { say(); if (!still) replay('wiggle'); }
  }
  // googly eyes: pupils lean toward the pointer
  if (!still) {
    let raf = 0;
    addEventListener('pointermove', e => {
      if (raf || guide.hidden) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const r = buddy.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width * 0.37), dy = e.clientY - (r.top + r.height * 0.63), d = Math.hypot(dx, dy) || 1;
        const k = Math.min(1, d / 160) * 3.2;
        guide.style.setProperty('--px', `${(dx / d * k).toFixed(2)}px`);
        guide.style.setProperty('--py', `${(dy / d * k).toFixed(2)}px`);
      });
    }, { passive: true });
  }
  guide.addEventListener('click', e => {
    const act = e.target.closest('[data-guide]')?.dataset.guide;
    if (act === 'toggle') setOpen(!open);
    else if (act === 'close') setOpen(false);
  });
  const at = w => {
    const moved = w.kind !== where.kind || w.s !== where.s;
    where = w; guide.hidden = w.kind === 'boot';
    if (open) (moved ? think() : say());
  };

  // the tube itself: 'off' (black), 'warm' (the picture snaps on from a bright line), 'on'
  const tube = document.createElement('div');
  tube.className = 'crt-power'; tube.setAttribute('aria-hidden', 'true');
  el.append(tube);
  const power = state => { el.classList.toggle('is-off', state === 'off'); el.classList.toggle('is-warm', state === 'warm'); };

  function frame(t, p, html, footer) {
    el.classList.remove('is-proj');
    title.textContent = t; part.textContent = p;
    body.innerHTML = html; foot.innerHTML = footer;
    body.scrollTop = 0;
    more();
  }
  // "▼ more" while there is content below the fold
  function more() {
    const over = body.scrollHeight - body.clientHeight - body.scrollTop > 6;
    el.classList.toggle('has-more', over);
  }
  body.addEventListener('scroll', more, { passive: true });

  function block(b) {
    if (b.p) return `<p class="${b.dim ? 'dim' : 'wh'}">${esc(b.p)}</p>`;
    if (b.h) return `<h3>${esc(b.h)}</h3>`;
    if (b.dl) return `<dl>${b.dl.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${val(v)}</dd>`).join('')}</dl>`;
    if (b.list) return `<ul class="rows">${b.list.map(([l, r, href]) =>
      `<li><span>${esc(l)}</span><span>${href && r ? `<a href="${esc(href)}"${/^https?:/.test(href) ? ' target="_blank" rel="noopener"' : ''}>${esc(r)}</a>` : val(r)}</span></li>`).join('')}</ul>`;
    if (b.jobs) return `<ol class="jobs">${b.jobs.map(j => `<li>
      <span><span class="wh">${esc(j.role)}</span> · <span class="hi">${esc(j.org)}</span>${j.now ? ' <span class="now">NOW</span>' : ''}</span>
      ${j.dates ? `<span class="dim">${esc(j.dates)}${j.place ? ` · ${esc(j.place)}` : ''}</span>` : ''}
      ${j.note ? `<span>${esc(j.note)}</span>` : ''}</li>`).join('')}</ol>`;
    if (b.stack) return `<ul class="stack">${b.stack.map(([l, items]) => `<li><span class="dim">${esc(l)}</span><span class="wh">${esc(items)}</span></li>`).join('')}</ul>`;
    if (b.quotes) return b.quotes.map(q => `<figure class="quote">
      <blockquote>“${esc(q.text)}”</blockquote>
      <figcaption><span class="hi">${esc(q.name)}</span> · ${esc(q.title)}<br><span class="dim">${esc(q.relation)} · ${esc(q.date)}</span></figcaption>
    </figure>`).join('');
    if (b.projects) return `<nav class="menu one" aria-label="Projects">${PROJECTS.map(p =>
      `<a href="#/projects/${p.slug}"><span>▸ ${esc(p.name.toUpperCase())}</span><span>&lt;DIR&gt;</span></a>`).join('')}</nav>`;
    if (b.download) return PROFILE.cv
      ? `<p><a class="btn" href="${esc(PROFILE.cv)}" download>Download CV</a></p>`
      : `<p>CV.PDF ${TBA}</p>`;
    return '';
  }

  const zoom = docked => `<button type="button" class="foot-btn" data-act="dock">${docked ? 'Zoom out' : 'Zoom in'}</button>`;

  return {
    boot(lines) {
      at({ kind: 'boot' });
      frame(`${BRAND} BIOS`, '', `<div class="post">${lines.map(l => `<p>${l}</p>`).join('')}</div>`,
        '<span>Press any key to skip</span>');
    },

    menu({ docked, machine }) {
      at({ kind: 'menu' });
      frame(`${BRAND} BIOS SETUP UTILITY`, '', `
        <p class="wh">${esc(PROFILE.name)} — ${esc(PROFILE.role)}<br><span class="dim">${SECTIONS.length} components detected</span></p>
        <nav class="menu" aria-label="Sections">${SECTIONS.map(s =>
          `<a href="#/${s.slug}" data-part="${s.id}">▸ ${esc(s.title)}</a>`).join('')}</nav>
        <p>C:\\&gt;<span class="cursor"></span></p>`,
        `<span>${machine ? 'Pick a section, or a part in the machine' : 'Pick a section'}</span>${zoom(docked)}`);
    },

    section(s, { preview, docked }) {
      at({ kind: 'section', s });
      frame(`${BRAND} BIOS · ${s.title.toUpperCase()}`, s.part,
        `<h2 tabindex="-1">${esc(s.heading)}</h2>${s.blocks.map(block).join('')}`,
        preview
          ? '<span>Click the part to open it</span>'
          : `<span><button type="button" class="foot-btn" data-act="prev">← Prev</button> <button type="button" class="foot-btn" data-act="next">Next →</button> <a class="foot-btn" href="#/">Esc: menu</a></span>${zoom(docked)}`);
    },

    project(p) {
      at({ kind: 'project' });
      el.classList.add('is-proj');
      let media;
      const live = p.url && p.embed && (!p.embedOrigins || p.embedOrigins.includes(location.origin));
      if (live) media = `<iframe src="${esc(p.url)}" title="${esc(p.name)} live site" loading="lazy" referrerpolicy="no-referrer" sandbox="allow-scripts allow-same-origin allow-forms allow-popups"></iframe>`;
      else if (p.recording) media = `<video src="${esc(p.recording)}"${p.poster ? ` poster="${esc(p.poster)}"` : ''} muted loop playsinline autoplay preload="metadata" aria-label="Screen recording of ${esc(p.name)}"></video>`;
      else if (p.poster) media = `<img src="${esc(p.poster)}" alt="Screenshot of ${esc(p.name)}">`;
      else media = `<div class="ph">Preview of ${esc(p.name)}<br>coming soon</div>`;

      const facts = [p.role, p.status].filter(Boolean).map(esc).join(' · ');
      title.textContent = ''; part.textContent = ''; foot.innerHTML = '';
      body.innerHTML = `
        <div class="win" role="group" aria-label="${esc(p.name)}">
          <div class="win-bar"><h2 tabindex="-1">${esc(p.name)} — ${esc(PROFILE.name)} Navigator</h2><span>
            <button type="button" data-act="prev" aria-label="Previous project">◂</button><button type="button" data-act="next" aria-label="Next project">▸</button><a href="#/projects" aria-label="Close">×</a></span></div>
          <div class="win-addr"><span>Location:</span><span>${p.url ? esc(p.url) : `C:\\PROJECTS\\${esc(p.slug.toUpperCase())}`}</span></div>
          <div class="win-page">${media}</div>
          <div class="win-readme" tabindex="0" aria-label="About ${esc(p.name)}">
            <div class="readme-head">
              <p><b>${esc(p.name)}</b>${facts ? `<br><span class="readme-facts">${facts}</span>` : ''}</p>
              ${p.url || p.links?.length ? `<span class="readme-btns">${p.url ? `<a class="wbtn" href="${esc(p.url)}" target="_blank" rel="noopener">${esc(p.urlLabel || 'Open live site')}</a>` : ''}${(p.links || []).map(([label, href]) => `<a class="wbtn" href="${esc(href)}" target="_blank" rel="noopener">${esc(label)}</a>`).join('')}</span>` : ''}
            </div>
            ${p.install ? `<p class="readme-install"><code>$ ${esc(p.install)}</code></p>` : ''}
            <p class="readme-lead">${esc(p.summary || 'Description to be added.')}</p>
            ${p.about ? `<p>${esc(p.about)}</p>` : ''}
            ${p.did?.length ? `<h3>What I did</h3><ul>${p.did.map(d => `<li>${esc(d)}</li>`).join('')}</ul>` : ''}
            ${p.stack?.length ? `<h3>Stack</h3><p class="readme-tags">${p.stack.map(t => `<span>${esc(t)}</span>`).join('')}</p>` : ''}
          </div>
          <div class="win-status"><span class="readme-more">Scroll for more ▼</span><span>README.TXT</span></div>
        </div>`;
      const rd = body.querySelector('.win-readme'), st = body.querySelector('.win-status');
      const more = () => st.classList.toggle('has-more', rd.scrollHeight - rd.clientHeight - rd.scrollTop > 6);
      rd.addEventListener('scroll', more, { passive: true }); requestAnimationFrame(more);
      body.querySelector('video')?.play?.().catch(() => {});
    },

    power,

    focus() { body.querySelector('h2')?.focus({ preventScroll: true }); },
  };
}
