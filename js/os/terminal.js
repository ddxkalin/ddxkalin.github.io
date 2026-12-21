// MS-KS Prompt: a small DOS-style shell over the site's own content.
// Sections are 8.3 files in C:\, projects are folders in C:\PROJECTS. Opening anything goes through
// the address (#/...), so the terminal and the icons always show the same windows.
import { PROFILE, SECTIONS, PROJECTS } from '../content.js';
import { sys, sfx } from '../system.js';
import { esc, sectionText } from './blocks.js';

const DATE = '12-19-26';
const FILES = SECTIONS.filter(s => s.slug !== 'cv' && s.slug !== 'projects');
const short = p => p.slug.replace(/[^a-z0-9]/gi, '').toUpperCase().slice(0, 8);
const n = x => x.toLocaleString('en-US');
const y = s => `<span class="y">${s}</span>`;
const history = [];                                   // survives closing the window, like DOSKEY

export function createTerminal(el, ctx) {
  let cwd = 'C:\\', pending = null, hi = history.length;

  const COMMANDS = {
    help: { about: 'list commands', run: arg => arg && COMMANDS[arg] ? `${arg.toUpperCase()}: ${COMMANDS[arg].about}${COMMANDS[arg].usage ? `\nUsage: ${COMMANDS[arg].usage}` : ''}` : [
      y('MS-KS Prompt · commands'),
      '  dir [/s|/w]    list files           cd DIR         change directory',
      '  type FILE      print a file         start FILE     open it in a window',
      '  tree           folder tree          a:             the floppy drive',
      '  find TEXT      search everything',
      '  whoami  ver  mem  date  time        ping HOST      tracert HOST',
      '  cv  mail  github  linkedin  dev     play  web  log  trash  saver',
      '  turbo [on|off] sound [on|off]       degauss  bios  shutdown',
      '  history  echo  cls  exit',
      `Tab completes, ↑ ↓ recall. Some commands are not listed. ${y('Old habits are rewarded.')}`,
    ].join('\n') },
    dir: { about: 'list the files in the current directory', usage: 'dir [/s] [/w]', run: dir },
    cd: { about: 'change directory', usage: 'cd projects | cd ..', run: arg => {
      const a = arg.toLowerCase().replace(/^c:\\?/, '').replace(/\\$/, '');
      if (!arg) return cwd;
      if (a === '..' || a === '' || a === '\\' || a === '/') { cwd = 'C:\\'; return ''; }
      if (a === 'projects' && cwd === 'C:\\') { cwd = 'C:\\PROJECTS'; return ''; }
      if (cwd === 'C:\\PROJECTS' && findProject(a)) return `${y(findProject(a).name)} is a folder of screenshots and a README. Try ${y(`start ${short(findProject(a)).toLowerCase()}`)}`;
      return 'Invalid directory';
    } },
    type: { about: 'print a text file', usage: 'type about.txt', run: arg => {
      if (!arg) return 'Required parameter missing';
      const p = cwd === 'C:\\PROJECTS' && findProject(arg.replace(/\\?readme\.txt$/i, ''));
      if (p) return esc([p.name, p.summary, p.about, ...(p.did || []).map(d => `* ${d}`), p.stack?.length ? `Stack: ${p.stack.join(', ')}` : ''].filter(Boolean).join('\n'));
      const s = findFile(arg);
      if (s === 'cv') return `CV.PDF is on drive A:. Type ${y('a:')}`;
      if (s?.slug === 'projects') return 'Access denied - PROJECTS is a directory';
      return s ? esc(sectionText(s)) : 'File not found';
    } },
    start: { about: 'open a file or project in a window', usage: 'start about | start xheal', run: arg => {
      if (!arg) return 'Required parameter missing';
      const p = findProject(arg);
      if (p && (cwd === 'C:\\PROJECTS' || !findFile(arg))) { ctx.go(`#/projects/${p.slug}`); return `Starting ${esc(p.name)}...`; }
      const s = findFile(arg);
      if (s === 'cv') { ctx.go('#/cv'); return 'Starting A:\\CV.PDF...'; }
      if (s) { ctx.go(`#/${s.slug}`); return `Starting ${s.desk.file}...`; }
      const app = { terminal: 'terminal', sweeper: 'sweeper', bugsweep: 'sweeper', web: 'homepage', homepage: 'homepage', changes: 'changelog', 'changes.log': 'changelog', trash: 'trash', find: 'find', mypc: 'mypc', programs: 'programs', display: 'display' }[arg.toLowerCase()];
      if (app) { ctx.open(app); return ''; }
      return 'Bad command or file name';
    } },
    tree: { about: 'show the folder tree', run: () => ['C:\\', ...FILES.map(s => `├── ${s.desk.file}`), '└── PROJECTS', ...PROJECTS.map((p, i) => `    ${i === PROJECTS.length - 1 ? '└' : '├'}── ${short(p).padEnd(9)} ${esc(p.name)}`)].join('\n') },
    'a:': { about: 'switch to the floppy drive', run: () => { sfx.seek(); pending = 'a'; return '\nNot ready reading drive A\nAbort, Retry, Fail?'; } },
    'c:': { about: 'back to the hard drive', run: () => { cwd = 'C:\\'; return ''; } },
    whoami: { about: 'who is logged in', run: () => `kalin\\stoev — ${esc(PROFILE.role)}, ${esc(PROFILE.city)}` },
    ver: { about: 'version', run: () => `\nKS/OS Version 1.0  (c) 1997-${new Date().getFullYear()} ${esc(PROFILE.name)}\n` },
    mem: { about: 'memory report', run: () => `   65,536K total memory\n   65,535K used by ideas\n        1K free for sleep\n\n   Largest executable program size: one more feature` },
    date: { about: 'current date', run: () => `Current date is ${new Date().toLocaleDateString('en-US', { weekday: 'short', month: '2-digit', day: '2-digit', year: 'numeric' })}` },
    time: { about: 'current time', run: () => `Current time is ${new Date().toLocaleTimeString('en-US')}` },
    ping: { about: 'ping a host', usage: 'ping xheal.ai', run: arg => {
      const h = esc(arg || 'xheal.ai'), t = () => 3 + Math.floor(Math.random() * 4);
      return `Pinging ${h} with 32 bytes of data:\n${[0, 1, 2, 3].map(() => `Reply from ${h}: bytes=32 time=${t()}ms TTL=57`).join('\n')}\n\nPackets: Sent = 4, Received = 4, Lost = 0 (0% loss)`;
    } },
    tracert: { about: 'trace the route to a host', usage: 'tracert xheal.ai', run: arg => {
      const h = esc(arg || 'xheal.ai');
      return [`Tracing route to ${h} over a maximum of 30 hops\n`, '  1    1 ms   gateway.balchik.home', '  2   14 ms   modem.56k.local', '  3   22 ms   coffee-machine.kitchen', '  4   31 ms   idea.head-of-engineering', `  5   38 ms   ${h}`, '\nTrace complete.'].join('\n');
    } },
    echo: { about: 'print text', run: arg => esc(arg || 'ECHO is on.') },
    history: { about: 'commands you typed', run: () => history.length ? history.map((c, i) => `${String(i + 1).padStart(3)}  ${esc(c)}`).join('\n') : 'No history yet.' },
    turbo: { about: 'turbo on or off', usage: 'turbo [on|off]', run: arg => { sys.setTurbo(arg ? arg === 'on' : !sys.turbo); return `Turbo ${sys.turbo ? 'ON' : 'OFF'} · ${sys.mhz} MHz. Look at the front of the PC.`; } },
    sound: { about: 'speaker on or off', usage: 'sound [on|off]', run: arg => { sys.setSound(arg ? arg !== 'off' : !sys.sound); return `Speaker ${sys.sound ? 'on' : 'off'}.`; } },
    degauss: { about: 'fix the colours', run: () => { ctx.degauss(); return '*thunk*'; } },
    bios: { about: 'the classic BIOS menu', run: () => { setTimeout(ctx.classic, 250); return 'Entering BIOS setup...'; } },
    shutdown: { about: 'shut down KS/OS', run: () => { setTimeout(ctx.shutdown, 250); return 'Shutting down...'; } },
    reboot: { about: 'restart the machine', run: () => { setTimeout(ctx.reboot, 250); return 'Rebooting...'; } },
    cls: { about: 'clear the screen', run: () => null },
    exit: { about: 'close the prompt', run: () => { setTimeout(ctx.close, 80); return ''; } },
    cv: { about: 'download the CV', run: () => PROFILE.cv ? `A:\\CV.PDF  ${link(PROFILE.cv, 'download it', true)}` : 'CV.PDF not found' },
    mail: { about: 'write an email', run: () => PROFILE.email ? `Opening a new message... ${link(`mailto:${PROFILE.email}`, PROFILE.email)}` : 'No mail account set up' },
    github: { about: 'GitHub profile', run: () => link(PROFILE.github, PROFILE.github) },
    linkedin: { about: 'LinkedIn profile', run: () => link(PROFILE.linkedin, PROFILE.linkedin) },
    dev: { about: 'DEV Community posts', run: () => link(PROFILE.devto, PROFILE.devto) },
    find: { about: 'search the whole site', usage: 'find temporal', run: arg => { ctx.open('find', arg); return 'Searching...'; } },
    play: { about: 'Bug Sweeper', run: () => { ctx.open('sweeper'); return 'Loading BUGSWEEP.EXE...'; } },
    web: { about: 'my 1999 homepage', run: () => { ctx.open('homepage'); return 'Dialing in...'; } },
    log: { about: 'this site’s change log', run: () => { ctx.open('changelog'); return 'Opening CHANGES.LOG...'; } },
    trash: { about: 'the trash', run: () => { ctx.open('trash'); return ''; } },
    saver: { about: 'start the screen saver', run: () => { setTimeout(() => ctx.open('saver'), 300); return ''; } },
  };
  // aliases and old habits
  const ALIAS = { open: 'start', edit: 'start', notepad: 'start', run: 'start', '?': 'help', cls: 'cls', clear: 'cls', quit: 'exit', win: 'exit', doskey: 'history', email: 'mail', sweep: 'play', bugsweep: 'play', homepage: 'web', changes: 'log', screensaver: 'saver', email_me: 'mail', restart: 'reboot' };
  const HABITS = {
    ls: () => `Bad command or file name. Did you mean ${y('dir')}?`,
    cat: () => `Bad command or file name. Did you mean ${y('type')}?`,
    pwd: () => cwd,
    sudo: () => 'sudo: Bad command or file name. This is DOS. You are already the only user.',
    rm: () => 'Bad command or file name. (Nice try. Also, this is DOS.)',
    del: () => 'Access denied. Kalin needs those files.',
    deltree: () => 'Access denied. Kalin needs those files.',
    format: () => '<span class="r">WARNING, ALL DATA ON NON-REMOVABLE DISK\nDRIVE C: WILL BE LOST!</span>\nProceed with Format (Y/N)? N\nGood call.',
    vim: () => 'There is no vim. There is only EDIT.COM, and you cannot quit that either.',
    vi: () => 'There is no vim. There is only EDIT.COM, and you cannot quit that either.',
    emacs: () => 'Out of memory. (It is 1997, and that is emacs.)',
    nano: () => `Bad command or file name. Try ${y('start about')}, it opens in a window.`,
    man: () => `No manual entry. Try ${y('help')}.`,
    git: () => `git: Bad command or file name. Version control arrives in 2005. Try ${y('log')}.`,
    npm: () => 'npm: Bad command or file name. node_modules is already 1,204,331 files. See the Trash.',
    ssh: () => 'Connection refused. Use the modem: start contact.',
    coffee: () => `Brewing........... <span class="g">done.</span> Productivity +12%.`,
    hello: () => 'Hello, fellow developer.',
    hi: () => 'Hello, fellow developer.',
    xyzzy: () => 'Nothing happens.',
    beep: () => { sfx.post(); return '\u0007'; },
    color: () => 'Colours locked by the degauss coil. Try degauss.',
    qbasic: () => '?Syntax error',
    matrix: () => `<span class="g">Wake up, Neo...</span> wrong decade. Try ${y('dir /s')}.`,
    google: () => 'Google is still a research project at Stanford. Try ping.',
  };

  function findFile(arg) {
    const a = arg.toLowerCase().replace(/^c:\\/, '').trim(); if (!a) return null;
    if (/^(a:\\?)?cv(\.pdf)?$/.test(a)) return 'cv';
    return SECTIONS.find(s => {
      const f = s.desk.file.toLowerCase();
      return f === a || f.split('.')[0] === a || s.slug === a || s.title.toLowerCase() === a;
    }) || null;
  }
  function findProject(arg) {
    const a = arg.toLowerCase().replace(/^c:\\projects\\/, '').replace(/\\$/, '').trim();
    return a ? PROJECTS.find(p => p.slug === a || short(p).toLowerCase() === a || p.name.toLowerCase() === a) : null;
  }
  function link(href, text, download) {
    return `<a href="${esc(href)}"${/^https?:/.test(href) ? ' target="_blank" rel="noopener"' : ''}${download ? ' download' : ''}>${esc(text)}</a>`;
  }
  function dir(arg) {
    const a = (arg || '').toLowerCase();
    if (a.includes('/s')) return [' Directory of C:\\PROJECTS', '', ...PROJECTS.map(p => `${short(p).padEnd(9)}    &lt;DIR&gt;        ${DATE}  ${esc(p.name)}`), '',
      ...PROJECTS.slice(0, 3).flatMap(p => [` Directory of C:\\PROJECTS\\${short(p)}`, `README   TXT   ${n((p.about || p.summary || '').length).padStart(10)}  ${DATE}`,
        ...(p.stack || []).slice(0, 4).map(t => `${t.replace(/[^A-Za-z0-9]/g, '').toUpperCase().slice(0, 8).padEnd(8)} DLL   ${n(4096 + t.length * 1337).padStart(10)}  ${DATE}`), '']),
      `  ...and ${PROJECTS.length - 3} more directories.`, `     ${PROJECTS.length} dir(s)            0 bytes free`].join('\n');
    if (cwd === 'C:\\PROJECTS') {
      if (a.includes('/w')) return PROJECTS.map(p => `[${short(p)}]`.padEnd(13)).join('').replace(/(.{65})/g, '$1\n');
      return [' Volume in drive C is KALIN', ' Directory of C:\\PROJECTS', '', `.            &lt;DIR&gt;        ${DATE}`, `..           &lt;DIR&gt;        ${DATE}`,
        ...PROJECTS.map(p => `${short(p).padEnd(9)}    &lt;DIR&gt;        ${DATE}  ${esc(p.name)}`), `     ${PROJECTS.length} dir(s)   Type ${y('start NAME')} to open one.`].join('\n');
    }
    if (a.includes('/w')) return [...FILES.map(s => s.desk.file), '[PROJECTS]'].map(f => f.padEnd(15)).join('').replace(/(.{60})/g, '$1\n');
    const rows = FILES.map(s => { const [nm, x] = s.desk.file.split('.'); return `${nm.padEnd(8)} ${x}   ${n(sectionText(s).length).padStart(9)}  ${DATE}`; });
    const total = FILES.reduce((t, s) => t + sectionText(s).length, 0);
    return [' Volume in drive C is KALIN', ' Volume Serial Number is 1997-C0DE', ' Directory of C:\\', '', ...rows, `PROJECTS     &lt;DIR&gt;        ${DATE}`,
      `     ${FILES.length} file(s)    ${n(total)} bytes`, '     1 dir(s)    1,337,420 bytes free'].join('\n');
  }

  function run(raw) {
    if (pending === 'a') {
      pending = null;
      const k = raw.trim().toLowerCase()[0];
      if (k === 'r') { sfx.seek(); return ` Volume in drive A is KALIN CV\n Directory of A:\\\n\nCV       PDF      143,360  ${DATE}\n        1 file(s)    143,360 bytes\n\nType ${y('start cv')} to open it, or ${link(PROFILE.cv, 'download it', true)}.`; }
      if (k === 'f') return `Current drive is no longer valid. Just kidding: ${y('start cv')}`;
      return '';
    }
    const line = raw.trim(); if (!line) return '';
    let [cmd, ...rest] = line.split(/\s+/); cmd = cmd.toLowerCase(); let arg = rest.join(' ');
    const glued = cmd.match(/^(dir|cd|type)([\\/.].*)$/);            // dir/s, cd.., cd\
    if (glued) { cmd = glued[1]; arg = glued[2] + (arg ? ` ${arg}` : ''); }
    cmd = ALIAS[cmd] || cmd;
    if (COMMANDS[cmd]) return COMMANDS[cmd].run(arg.trim(), arg);
    if (HABITS[cmd]) return HABITS[cmd](arg);
    const p = cwd === 'C:\\PROJECTS' && findProject(line);
    if (p) { ctx.go(`#/projects/${p.slug}`); return `Starting ${esc(p.name)}...`; }
    const s = findFile(line);
    if (s) return `Bad command or file name\nTip: ${y(`start ${s === 'cv' ? 'cv' : s.desk.file.toLowerCase()}`)}`;
    return 'Bad command or file name';
  }

  /* Tab completion: commands first, then files and projects for the argument */
  function complete(value) {
    const parts = value.split(/\s+/), last = parts.pop().toLowerCase();
    const pool = parts.length
      ? [...FILES.map(s => s.desk.file.toLowerCase()), 'projects', 'cv.pdf', ...(cwd === 'C:\\PROJECTS' || ['start', 'open'].includes(parts[0]?.toLowerCase()) ? PROJECTS.map(p => short(p).toLowerCase()) : [])]
      : [...Object.keys(COMMANDS), ...Object.keys(ALIAS)];
    const hits = [...new Set(pool.filter(c => c.startsWith(last)))];
    if (hits.length === 1) return [...parts, hits[0]].join(' ') + (parts.length ? '' : ' ');
    if (hits.length > 1) { print(hits.join('   ')); return value; }
    return value;
  }

  /* screen */
  el.innerHTML = `KS/OS Version 1.0\n(C) Copyright 1997-${new Date().getFullYear()} ${esc(PROFILE.name)}.\nType ${y('help')} for a list of commands.\n\n`;
  function print(html) { const s = document.createElement('span'); s.innerHTML = `${html}\n\n`; el.insertBefore(s, el.querySelector('form')); }
  function prompt() {
    const f = document.createElement('form');
    f.innerHTML = `<label><span>${cwd}&gt;</span><input aria-label="Command" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="send"></label>`;
    el.append(f);
    const inp = f.querySelector('input');
    inp.focus({ preventScroll: true }); el.scrollTop = el.scrollHeight;
    inp.addEventListener('keydown', e => {
      if (e.key.length === 1 || e.key === 'Backspace') sfx.key();
      if (e.key === 'ArrowUp') { e.preventDefault(); if (history.length) { hi = Math.max(0, hi - 1); inp.value = history[hi]; } }
      else if (e.key === 'ArrowDown') { e.preventDefault(); hi = Math.min(history.length, hi + 1); inp.value = history[hi] || ''; }
      else if (e.key === 'Tab') { e.preventDefault(); inp.value = complete(inp.value); }
      if (e.key !== 'Escape') e.stopPropagation();          // arrows must not flip sections; Esc still closes the window
    });
    f.addEventListener('submit', e => {
      e.preventDefault(); sfx.key();
      const raw = inp.value;
      f.replaceWith(Object.assign(document.createElement('span'), { textContent: `${cwd}>${raw}\n` }));
      if (raw.trim()) { history.push(raw.trim()); if (history.length > 50) history.shift(); }
      hi = history.length;
      const out = run(raw);
      if (out === null) el.innerHTML = '';
      else if (out) { const s = document.createElement('span'); s.innerHTML = `${out}\n\n`; el.append(s); }
      if (el.isConnected) prompt();
    });
  }
  prompt();
  el.addEventListener('pointerup', () => { if (!getSelection()?.toString()) el.querySelector('input')?.focus({ preventScroll: true }); });
  return { focus: () => el.querySelector('input')?.focus({ preventScroll: true }) };
}
