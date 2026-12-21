// Draws the favicon (Floppy, the tour guide, as a 16 × 16 pixel icon) as SVG. The PNG sizes are made from it once.
import { writeFileSync } from 'node:fs';
const COLOUR = { k: '#0b1430', b: '#2f5bd0', s: '#c9ced2', w: '#ffffff', p: '#f4f0e2', r: '#e3221b', y: '#ffd34d' };
const ART = [
  '.....rrrrrr.....',
  '...rrrrrrrrrr...',
  '..kyyyyyyyyyykrr',
  '.kbbbbbbbbbbbbk.',
  '.kbbssssssbbbbk.',
  '.kbbssssbsbbbbk.',
  '.kbbbbbbbbbbbbk.',
  '.kbppppppppppbk.',
  '.kbpwwwppwwwpbk.',
  '.kbpwkkppwkkpbk.',
  '.kbpwkkppwkkpbk.',
  '.kbppppppppppbk.',
  '.kbppkppppkppbk.',
  '.kbpppkkkkpppbk.',
  '.kbbbbbbbbbbbbk.',
  '..kkkkkkkkkkkk..',
];
const rects = ART.flatMap((row, y) => [...row.matchAll(/([a-z])\1*/g)].map(m => `<rect x="${m.index}" y="${y}" width="${m[0].length}" height="1" fill="${COLOUR[m[1]]}"/>`)).join('');
const svg = (view, back = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${view}" shape-rendering="crispEdges">${back}${rects}</svg>\n`;
writeFileSync('media/img/favicon.svg', svg('0 0 16 16'));
writeFileSync(process.argv[2] || '/dev/null', svg('-3 -3 22 22', '<rect x="-3" y="-3" width="22" height="22" fill="#008080"/>'));   // for the phone home screen
