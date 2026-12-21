// Turns the section blocks in content.js into HTML (for windows) or plain text (for the terminal).
import { PROFILE, PROJECTS } from '../content.js';
import { icon } from './icons.js';

export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const TBA = '<span class="dim">to be added</span>';
const val = v => (v == null || v === '' ? TBA : esc(v));
const link = (href, text) => `<a href="${esc(href)}"${/^https?:/.test(href) ? ' target="_blank" rel="noopener"' : ''}>${esc(text)}</a>`;

export function blockHTML(b) {
  if (b.p) return `<p class="${b.dim ? 'dim' : ''}">${esc(b.p)}</p>`;
  if (b.h) return `<h3>${esc(b.h)}</h3>`;
  if (b.dl) return `<dl>${b.dl.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${val(v)}</dd>`).join('')}</dl>`;
  if (b.list) return `<ul class="rows">${b.list.map(([l, r, href]) => `<li><span>${esc(l)}</span><span>${href && r ? link(href, r) : val(r)}</span></li>`).join('')}</ul>`;
  if (b.steps) return `<ol class="ks-steps">${b.steps.map(([ico, t, d], i) => `<li><span class="n">${i + 1}</span>${icon(ico)}<b>${esc(t)}</b><span>${esc(d)}</span></li>`).join('')}</ol>`;
  if (b.cards) return `<ul class="ks-cards">${b.cards.map(([ico, t, d]) => `<li>${icon(ico)}<span><b>${esc(t)}</b><br>${esc(d)}</span></li>`).join('')}</ul>`;
  if (b.jobs) return `<ol class="jobs">${b.jobs.map(j => `<li><span><b>${esc(j.role)}</b> · ${esc(j.org)}${j.now ? ' <span class="now">NOW</span>' : ''}</span>${j.dates ? `<span class="dim">${esc(j.dates)}${j.place ? ` · ${esc(j.place)}` : ''}</span>` : ''}${j.note ? `<span>${esc(j.note)}</span>` : ''}</li>`).join('')}</ol>`;
  if (b.stack) return `<ul class="stack">${b.stack.map(([l, items]) => `<li><span class="slot">${esc(l)}</span><span>${esc(items)}</span></li>`).join('')}</ul>`;
  if (b.quotes) return b.quotes.map(q => `<figure><blockquote>“${esc(q.text)}”</blockquote><figcaption><b>${esc(q.name)}</b> · ${esc(q.title)}<br>${esc(q.relation)} · ${esc(q.date)}</figcaption></figure>`).join('');
  if (b.download) return PROFILE.cv ? `<p><a class="ks-btn" href="${esc(PROFILE.cv)}" download>Download CV</a></p>` : `<p>CV.PDF ${TBA}</p>`;
  return '';
}

/** A section as plain text, the way `type FILE.TXT` prints it. */
export function sectionText(s) {
  return s.blocks.map(b => {
    if (b.p) return b.p;
    if (b.h) return `\n${b.h.toUpperCase()}`;
    if (b.dl) return b.dl.map(([k, v]) => `${k}: ${v ?? 'to be added'}`).join('\n');
    if (b.list) return b.list.map(([l, r]) => `  ${l.padEnd(20)} ${r ?? ''}`).join('\n');
    if (b.steps) return b.steps.map(([, t, d], i) => `  ${i + 1}. ${t}: ${d}`).join('\n');
    if (b.cards) return b.cards.map(([, t, d]) => `  * ${t}: ${d}`).join('\n');
    if (b.pictures) return b.pictures.map(([, t, d]) => `  * ${t}${d ? ` (${d})` : ''}`).join('\n');
    if (b.tasks) return b.tasks.map(([n, st, d]) => `${n} [${st}]\n  ${d}`).join('\n\n');
    if (b.projects) return PROJECTS.map(p => `* ${p.name}\n  ${p.summary}`).join('\n');
    if (b.jobs) return b.jobs.map(j => `* ${j.role} · ${j.org}${j.dates ? `  (${j.dates})` : ''}${j.note ? `\n  ${j.note}` : ''}`).join('\n');
    if (b.stack) return b.stack.map(([l, i]) => `[${l}]\n  ${i}`).join('\n');
    if (b.quotes) return b.quotes.map(q => `"${q.text}"\n  — ${q.name}, ${q.title}`).join('\n\n');
    if (b.download) return `Download: ${PROFILE.cv}`;
    return '';
  }).filter(Boolean).join('\n');
}

/** What the project window's page area shows: the live site, a recording, a still or a placeholder. */
export function projectMedia(p) {
  const live = p.url && p.embed && (!p.embedOrigins || p.embedOrigins.includes(location.origin));
  if (live) return `<iframe src="${esc(p.url)}" title="${esc(p.name)} live site" loading="lazy" referrerpolicy="no-referrer" sandbox="allow-scripts allow-same-origin allow-forms allow-popups"></iframe>`;
  if (p.recording) return `<video src="${esc(p.recording)}"${p.poster ? ` poster="${esc(p.poster)}"` : ''} muted loop playsinline autoplay preload="metadata" aria-label="Screen recording of ${esc(p.name)}"></video>`;
  if (p.poster) return `<img src="${esc(p.poster)}" alt="Screenshot of ${esc(p.name)}">`;
  return `<div class="ph">Preview of ${esc(p.name)}<br>coming soon</div>`;
}
