// Builds the files that let crawlers and AI agents read the site without running its 3D scene:
//   llms.txt        short Markdown index (https://llmstxt.org)
//   llms-full.txt   every section and project as plain Markdown
//   sitemap.xml     the pages and files worth indexing
//   index.html      the JSON-LD block and the no-JavaScript fallback, between <!-- agent:… --> markers
// Everything comes from js/content.js. Run from the repository root after editing it:
//   node scripts/build-agent-files.mjs
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { PROFILE, SECTIONS, PROJECTS, PROJECT_GROUPS } from '../js/content.js';
import { redrawCvPreview } from './cv-preview.mjs';

const SITE = 'https://ddxkalin.github.io/';
const today = new Date().toISOString().slice(0, 10);
const abs = href => (/^(https?:|mailto:|tel:)/.test(href) ? href : SITE + href.replace(/^\.?\//, ''));
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const sectionUrl = s => `${SITE}#/${s.slug}`;
const projectUrl = p => `${SITE}#/projects/${p.slug}`;
// a new project or skill area must not go missing from its window
const same = (what, all, grouped) => { const a = [...all].sort().join(), g = [...grouped].sort().join(); if (a !== g) throw new Error(`${what}: the groups in js/content.js do not match the list`); };
same('Projects', PROJECTS.map(p => p.slug), PROJECT_GROUPS.flatMap(g => g[1]));
const skills = SECTIONS.flatMap(s => s.blocks).find(b => b.stack);
same('Skills', skills.stack.map(s => s[0]), skills.groups.flatMap(g => g[2]));
redrawCvPreview(PROFILE.cv, PROFILE.cvPreview);
const companies = ['xHeal', 'ApplauseLab'];
const summary = `${PROFILE.name} is a ${PROFILE.role} based in ${PROFILE.city}. Co-founder of xHeal (an AI workspace for health practices) and ApplauseLab (human-supervised AI workflows for businesses), where he leads engineering of Atelier, the AI operating system the company builds on.`;

/* ------------------------------------------------------------ Markdown */
function blockMd(b) {
  if (b.p) return b.p;
  if (b.h) return `### ${b.h}`;
  if (b.dl) return b.dl.filter(([, v]) => v).map(([k, v]) => `- **${k}:** ${v}`).join('\n');
  if (b.list) return b.list.filter(([, r]) => r).map(([l, r, href]) => `- ${l}: ${href ? `[${r.replace(/\s*↗$/, '')}](${abs(href)})` : r}`).join('\n');
  if (b.steps) return b.steps.map(([, t, d], i) => `${i + 1}. **${t}:** ${d}`).join('\n');
  if (b.cards) return b.cards.map(([, t, d]) => `- **${t}:** ${d}`).join('\n');
  if (b.pictures) return b.pictures.map(([, t, d]) => `- ${t}${d ? ` (${d})` : ''}`).join('\n');
  if (b.tasks) return b.tasks.map(([n, st, d]) => `- **${n}** (${st.toLowerCase()}): ${d}`).join('\n');
  if (b.stack) return b.stack.map(([l, items]) => `- **${l}:** ${items}`).join('\n');
  if (b.jobs) return b.jobs.map(j => `- **${j.role}**, ${j.org}${j.dates ? ` (${j.dates}${j.place ? `, ${j.place}` : ''})` : ''}${j.note ? `. ${j.note}` : ''}`).join('\n');
  if (b.quotes) return b.quotes.map(q => `> ${q.text}\n>\n> — ${q.name}, ${q.title} (${q.relation}, ${q.date})`).join('\n\n');
  if (b.projects) return PROJECTS.map(p => `- [${p.name}](${projectUrl(p)}): ${p.summary}`).join('\n');
  if (b.download) return `- [Download the CV (PDF)](${abs(PROFILE.cv)})`;
  return '';
}
function projectMd(p) {
  const out = [`### ${p.name}`, '', p.summary];
  const facts = [p.role, p.status].filter(Boolean).join(' · ');
  if (facts) out.push('', `*${facts}*`);
  if (p.about) out.push('', p.about);
  if (p.did?.length) out.push('', p.did.map(d => `- ${d}`).join('\n'));
  if (p.stack?.length) out.push('', `Stack: ${p.stack.join(', ')}`);
  const links = [p.url && [p.urlLabel || 'Website', p.url], ...(p.links || [])].filter(Boolean);
  if (links.length) out.push('', links.map(([l, h]) => `- [${l}](${h})`).join('\n'));
  if (p.install) out.push('', `Install: \`${p.install}\``);
  return out.join('\n');
}
const contactMd = [
  `- Website: ${SITE}`,
  `- GitHub: ${PROFILE.github}`,
  `- LinkedIn: ${PROFILE.linkedin}`,
  PROFILE.devto && `- DEV Community: ${PROFILE.devto}`,
  PROFILE.email && `- Email: ${PROFILE.email}`,
  PROFILE.phone && `- Phone: ${PROFILE.phone}`,
  `- CV (PDF): ${abs(PROFILE.cv)}`,
].filter(Boolean).join('\n');

const llms = `# ${PROFILE.name}

> ${summary}

This is the personal portfolio of ${PROFILE.name}. The site is an interactive 3D scene of a 90s PC: its monitor runs KS/OS, a small desktop where each icon opens a section. The links below reach the same content as plain text.

## Read this first

- [Full profile as Markdown](${SITE}llms-full.txt): every section and project on one page
- [CV (PDF)](${abs(PROFILE.cv)})

## Sections

${SECTIONS.map(s => `- [${s.title}](${sectionUrl(s)}): ${s.guide || s.heading}`).join('\n')}

## Projects

${PROJECTS.map(p => `- [${p.name}](${p.url || projectUrl(p)}): ${p.summary}`).join('\n')}

## Contact

${contactMd}
`;

const full = `# ${PROFILE.name} — ${PROFILE.role}

> ${summary}

Source: ${SITE} (generated from the site's content on ${today}).

${SECTIONS.filter(s => s.slug !== 'projects').map(s => `## ${s.title}\n\n${s.blocks.map(blockMd).filter(Boolean).join('\n\n')}`).join('\n\n')}

## Projects

${PROJECTS.map(projectMd).join('\n\n')}
`;

/* ------------------------------------------------------------ sitemap */
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[[SITE, '1.0'], [`${SITE}llms.txt`, '0.6'], [`${SITE}llms-full.txt`, '0.8'], [abs(PROFILE.cv), '0.7']]
  .map(([loc, pr]) => `  <url><loc>${loc}</loc><lastmod>${today}</lastmod><priority>${pr}</priority></url>`).join('\n')}
</urlset>
`;

/* ------------------------------------------------------------ index.html */
const stack = SECTIONS.flatMap(s => s.blocks).find(b => b.stack)?.stack || [];
const knowsAbout = [...new Set(stack.flatMap(([, items]) => items.replace(/\([^)]*\)/g, '').split(/,|·/).map(t => t.replace(/^.*?:/, '').trim())).filter(t => t && t.length < 40))];
const jsonld = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Person', '@id': `${SITE}#person`,
      name: PROFILE.name, jobTitle: PROFILE.role, url: SITE, image: `${SITE}media/img/og.png`,
      email: PROFILE.email ? `mailto:${PROFILE.email}` : undefined,
      address: { '@type': 'PostalAddress', addressLocality: PROFILE.city.split(',')[0].trim(), addressCountry: 'BG' },
      worksFor: companies.map(name => ({ '@type': 'Organization', name, url: PROJECTS.find(p => p.name === name)?.url })),
      sameAs: [PROFILE.github, PROFILE.linkedin, PROFILE.devto].filter(Boolean),
      knowsAbout,
      description: summary,
    },
    { '@type': 'WebSite', '@id': `${SITE}#site`, url: SITE, name: `${PROFILE.name} — ${PROFILE.role}`, author: { '@id': `${SITE}#person` } },
  ],
};
const blockHtml = b => {
  if (b.p) return `<p>${esc(b.p)}</p>`;
  if (b.h) return `<h3>${esc(b.h)}</h3>`;
  if (b.dl) return `<ul>${b.dl.filter(([, v]) => v).map(([k, v]) => `<li>${esc(k)}: ${esc(v)}</li>`).join('')}</ul>`;
  if (b.list) return `<ul>${b.list.filter(([, r]) => r).map(([l, r, h]) => `<li>${esc(l)}: ${h ? `<a href="${esc(abs(h))}">${esc(r.replace(/\s*↗$/, ''))}</a>` : esc(r)}</li>`).join('')}</ul>`;
  if (b.steps) return `<ol>${b.steps.map(([, t, d]) => `<li>${esc(t)}: ${esc(d)}</li>`).join('')}</ol>`;
  if (b.cards) return `<ul>${b.cards.map(([, t, d]) => `<li>${esc(t)}: ${esc(d)}</li>`).join('')}</ul>`;
  if (b.pictures) return `<ul>${b.pictures.map(([, t, d]) => `<li>${esc(t)}${d ? ` (${esc(d)})` : ''}</li>`).join('')}</ul>`;
  if (b.tasks) return `<ul>${b.tasks.map(([n, st, d]) => `<li>${esc(n)} (${esc(st.toLowerCase())}): ${esc(d)}</li>`).join('')}</ul>`;
  if (b.stack) return `<ul>${b.stack.map(([l, i]) => `<li>${esc(l)}: ${esc(i)}</li>`).join('')}</ul>`;
  if (b.jobs) return `<ul>${b.jobs.map(j => `<li>${esc(j.role)}, ${esc(j.org)}${j.dates ? ` (${esc(j.dates)})` : ''}${j.note ? `. ${esc(j.note)}` : ''}</li>`).join('')}</ul>`;
  if (b.quotes) return b.quotes.map(q => `<blockquote>${esc(q.text)} — ${esc(q.name)}, ${esc(q.title)}</blockquote>`).join('');
  if (b.projects) return `<ul>${PROJECTS.map(p => `<li>${p.url ? `<a href="${esc(p.url)}">${esc(p.name)}</a>` : esc(p.name)}: ${esc(p.summary)}</li>`).join('')}</ul>`;
  if (b.download) return `<p><a href="${esc(PROFILE.cv)}">Download the CV (PDF)</a></p>`;
  return '';
};
const fallback = `<p class="wh">${esc(PROFILE.name)} — ${esc(PROFILE.role)}, ${esc(PROFILE.city)}.</p>
        <p>This site is a 3D scene and needs JavaScript. The full profile is also available as <a href="llms-full.txt">plain text</a>.</p>
        ${SECTIONS.map(s => `<h2>${esc(s.title)}</h2>${s.blocks.map(blockHtml).join('')}`).join('\n        ')}`;

let html = readFileSync('index.html', 'utf8');
/* Version numbers: ?v=<content hash> on every script and stylesheet, so a browser can never mix files from two
   releases. Modules keep importing each other by plain path; the import map adds the version. */
const ver = f => `${f}?v=${createHash('sha256').update(readFileSync(f)).digest('hex').slice(0, 8)}`;
const modules = readdirSync('js', { recursive: true }).map(f => `js/${f}`).filter(f => f.endsWith('.js') && f !== 'js/main.js').sort();
const imports = {
  three: `./${ver('vendor/three/three.module.min.js')}`,
  'three/addons/': './vendor/three/addons/',
  ...Object.fromEntries(modules.map(f => [`./${f}`, `./${ver(f)}`])),
};
html = html.replace(/(<script type="importmap">)[\s\S]*?(<\/script>)/, `$1\n${JSON.stringify({ imports }, null, 2)}\n$2`)
  .replace(/(?<=(?:href|src)=")((?:css|js)\/[\w/.-]+\.(?:css|js))(?:\?v=\w+)?(?=")/g, (_, f) => ver(f));
const swap = (name, body, indent = '') => {
  const re = new RegExp(`(<!-- agent:${name} -->)[\\s\\S]*?(<!-- /agent:${name} -->)`);
  if (!re.test(html)) throw new Error(`index.html is missing the <!-- agent:${name} --> markers`);
  html = html.replace(re, `$1\n${body}\n${indent}$2`);
};
swap('jsonld', `<script type="application/ld+json">\n${JSON.stringify(jsonld, null, 2)}\n</script>`);
swap('fallback', `        ${fallback}`, '        ');

writeFileSync('llms.txt', llms);
writeFileSync('llms-full.txt', full);
writeFileSync('sitemap.xml', sitemap);
writeFileSync('index.html', html);
console.log(`llms.txt ${llms.length} B · llms-full.txt ${full.length} B · sitemap.xml · index.html (JSON-LD, fallback)`);
