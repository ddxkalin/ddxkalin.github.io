// Renders everything shown on the monitor: boot lines, BIOS menu, sections, project window.
import { PROFILE, SECTIONS, PROJECTS } from './content.js';

const TBA = '<span class="dim">to be added</span>';
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const val = v => (v == null || v === '' ? TBA : esc(v));
const BRAND = PROFILE.name.toUpperCase();

export function createScreen(el) {
  const title = el.querySelector('[data-s-title]');
  const part = el.querySelector('[data-s-part]');
  const body = el.querySelector('[data-s-body]');
  const foot = el.querySelector('[data-s-foot]');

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
      frame(`${BRAND} BIOS`, '', `<div class="post">${lines.map(l => `<p>${l}</p>`).join('')}</div>`,
        '<span>Press any key to skip</span>');
    },

    menu({ docked, machine }) {
      frame(`${BRAND} BIOS SETUP UTILITY`, '', `
        <p class="wh">${esc(PROFILE.name)} — ${esc(PROFILE.role)}<br><span class="dim">${SECTIONS.length} components detected</span></p>
        <nav class="menu" aria-label="Sections">${SECTIONS.map(s =>
          `<a href="#/${s.slug}" data-part="${s.id}">▸ ${esc(s.title)}</a>`).join('')}</nav>
        <p>C:\\&gt;<span class="cursor"></span></p>`,
        `<span>${machine ? 'Pick a section, or a part in the machine' : 'Pick a section'}</span>${zoom(docked)}`);
    },

    section(s, { preview, docked }) {
      frame(`${BRAND} BIOS · ${s.title.toUpperCase()}`, s.part,
        `<h2 tabindex="-1">${esc(s.heading)}</h2>${s.blocks.map(block).join('')}`,
        preview
          ? '<span>Click the part to open it</span>'
          : `<span><button type="button" class="foot-btn" data-act="prev">← Prev</button> <button type="button" class="foot-btn" data-act="next">Next →</button> <a class="foot-btn" href="#/">Esc: menu</a></span>${zoom(docked)}`);
    },

    project(p) {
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

    focus() { body.querySelector('h2')?.focus({ preventScroll: true }); },
  };
}
