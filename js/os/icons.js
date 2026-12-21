// Original 16 × 16 pixel icons for KS/OS. One string per row; each letter is a palette colour.

const PAL = {
  k: '#000', w: '#fff', g: '#c0c0c0', d: '#808080', y: '#ffd800', o: '#a07800', b: '#000080', B: '#1d4fd8',
  c: '#008080', C: '#5fe0e0', r: '#e3221b', R: '#8a1010', G: '#3ddc68', n: '#1f7a3a', t: '#c8a060', p: '#fffbe6',
  m: '#c040c0', s: '#d8cdb0', S: '#a8996f', e: '#ff7a00',
};

const ART = {
  picture: ['................', 'kkkkkkkkkkkkkkkk', 'kwwwwwwwwwwwwwwk', 'kwCCCCCCCCCCCCwk', 'kwCCCCCCCCyyCCwk', 'kwCCCCCCCCyyCCwk', 'kwCCCnCCCCCCCCwk', 'kwCCnnnCCCCCCCwk', 'kwCnnnnnCCnCCCwk', 'kwnnnnnnnnnnCCwk', 'kwBBBBBBBBBBBBwk', 'kwBBBBBBBBBBBBwk', 'kwwwwwwwwwwwwwwk', 'kkkkkkkkkkkkkkkk'],
  tower: ['...kkkkkkkkkk...', '...kssssssssk...', '...kskkkkkksk...', '...kskggggksk...', '...kskkkkkksk...', '...kssssssssk...', '...kskkkkkksk...', '...kssssssssk...', '...ksGsrsSSsk...', '...kssssssssk...', '...ksSSSSSSsk...', '...kssssssssk...', '...ksSSSSSSsk...', '...kssssssssk...', '...kkkkkkkkkk...'],
  plane: ['................', '.......kk.......', '......kwwk......', '......kwwk......', '......kwwk......', '.....kkwwkk.....', '...kkwwwwwwkk...', '.kkwwwwwwwwwwkk.', 'kwwwwwwwwwwwwwwk', 'kkkkkkwwwwkkkkkk', '......kwwk......', '......kwwk......', '.....kwwwwk.....', '....kwwrrwwk....', '....kkkkkkkk....', '................'],
  heart: ['................', '..kkkk....kkkk..', '.krrrrk..krrrrk.', 'krwwrrrkkrrrrrrk', 'krwrrrrrrrrrrrrk', 'krrrrrrrrrrrrrrk', 'krrrrrrrrrrrrrRk', '.krrrrrrrrrrrRk.', '..krrrrrrrrrRk..', '...krrrrrrrRk...', '....krrrrrRk....', '.....krrrRk.....', '......krRk......', '.......kk.......'],
  wave: ['................', '...........yy...', '......kkk.yyyy..', '....kkwwwkyyyy..', '...kwwBBBwkyy...', '..kwBBBkBBwk....', '..kBBBk.kBk.....', '.kBBBBk..k......', '.kBBBBBkk...kkk.', 'kBBBBBBBBkkkBBBk', 'kBBCCBBBBBBBBCBk', 'kBCBBCCBBCCBCBBk', 'kBBBBBBCCBBCBBBk', 'kkkkkkkkkkkkkkkk'],
  computer: ['................', '..kkkkkkkkkkkk..', '..ksssssssssk...', '..ksbbbbbbbsk...', '..ksbCCbbbbsk...', '..ksbbGbbbbsk...', '..ksbbbbbbbsk...', '..ksssssssssk...', '..kkkkkkkkkkk...', '.....kSSSk......', '...kkkkkkkkk....', '..ksssssssssk...', '..ksSSSSSGSsk...', '..kkkkkkkkkkk...'],
  folder: ['................', '..kkkkk.........', '.kyyyyyk........', '.kyyyyyykkkkkkk.', '.kywwwwwwwwwwyk.', '.kyyyyyyyyyyyok.', '.kyyyyyyyyyyyok.', '.kyyyyyyyyyyyok.', '.kyyyyyyyyyyyok.', '.kyyyyyyyyyyyok.', '.kyyyyyyyyyyyok.', '.kooooooooooook.', '.kkkkkkkkkkkkkk.'],
  notepad: ['..kkkkkkkkkk....', '..kwwwwwwwwkk...', '..kwkkkkkwwkwk..', '..kwwwwwwwwkkkk.', '..kwkkkkkkkwwwk.', '..kwwwwwwwwwwwk.', '..kwkkkkkkkkwwk.', '..kwwwwwwwwwwwk.', '..kwkkkkkkwwwwk.', '..kwwwwwwwwwwwk.', '..kwkkkkkkkkwwk.', '..kwwwwwwwwwwwk.', '..kkkkkkkkkkkkk.'],
  terminal: ['.kkkkkkkkkkkkkk.', '.kddddddddddddk.', '.kbbbbbbbbbbwbk.', '.kkkkkkkkkkkkkk.', '.kkGkkkkkkkkkkk.', '.kkkGkkkkkkkkkk.', '.kkkkGkkkkkkkkk.', '.kkkGkkkkkkkkkk.', '.kkGkkGGGGkkkkk.', '.kkkkkkkkkkkkkk.', '.kkkkkkkkkkkkkk.', '.kddddddddddddk.', '.kkkkkkkkkkkkkk.'],
  floppy: ['.kkkkkkkkkkkkk..', '.kBBkgggggkBBBk.', '.kBBkgggkgkBBBk.', '.kBBkgggkgkBBBk.', '.kBBkgggggkBBBk.', '.kBBBkkkkkBBBBk.', '.kBBBBBBBBBBBBk.', '.kBwwwwwwwwwwBk.', '.kBwkkkkkkkkwBk.', '.kBwwwwwwwwwwBk.', '.kBwrrrrrrwwwBk.', '.kBwwwwwwwwwwBk.', '.kkkkkkkkkkkkkk.'],
  bug: ['......k..k......', '.......kk.......', '.....kkkkkk.....', '..k.krrkkrrk.k..', '...krrrrrrrrk...', '.kkkrkrrrrkrkkk.', '...krrrrrrrrk...', '.kkkrrkrrkrrkkk.', '...krrrrrrrrk...', '..k.krrrrrrk.k..', '.....kkkkkk.....'],
  flag: ['....kk..........', '....krrr........', '....krrrrr......', '....krrrrrrr....', '....krrrrr......', '....krrr........', '....kk..........', '....kk..........', '..kkkkkk........', '.kkkkkkkk.......'],
  globe: ['.....kkkkkk.....', '...kkcCcCcCkk...', '..kcCnnCcnncCk..', '.kcnnnncCnnnCck.', '.kCnnnCcCcnnCck.', 'kcCnnCcCcCcCcCck', 'kCcCnnnCcCnnnCck', 'kcCcnnnnCnnnnCck', 'kCcCcnnCcCnnCcCk', '.kCcCcCcCnnCcCk.', '.kcCcCcCcnCcCck.', '..kcCcCcCcCcCk..', '...kkcCcCcCkk...', '.....kkkkkk.....'],
  trash: ['......kkkk......', '..kkkkkkkkkkkk..', '..kggggggggggk..', '..kkkkkkkkkkkk..', '...kgwgdgwgdk...', '...kgwgdgwgdk...', '...kgwgdgwgdk...', '...kgwgdgwgdk...', '...kgwgdgwgdk...', '...kgwgdgwgdk...', '...kgwgdgwgdk...', '....kkkkkkkk....'],
  cd: ['.....kkkkkk.....', '...kkgwwwwgkk...', '..kgwCwwwwmwgk..', '.kgwCCwwwwmmwgk.', '.kwwCwwkkwwmwwk.', 'kgwwwwkddkwwwwgk', 'kwwwwkd..dkwwwwk', 'kwwwwkd..dkwwwwk', 'kgwwwwkddkwwwwgk', '.kwwywwkkwwGwwk.', '.kgwyywwwwGGwgk.', '..kgwywwwwGwgk..', '...kkgwwwwgkk...', '.....kkkkkk.....'],
  coffee: ['....k..k........', '.....k..k.......', '....k..k........', '..kkkkkkkkk.....', '..kwwwwwwwkkk...', '..kwrrwrrwk.k...', '..kwwwwwwwk.k...', '..kwrrwrrwkkk...', '..kwwwwwwwk.....', '...kwwwwwk......', '....kkkkk.......'],
  chip: ['....k.k.k.k.....', '...kkkkkkkkk....', '.kkkdddddddkk...', '..kdGkkkkkdk....', '.kkdkCCCCkdkk...', '..kdkCbbCkdk....', '.kkdkCbbCkdkk...', '..kdkCCCCkdk....', '.kkdkkkkkkdkk...', '..kdddddddddk...', '...kkkkkkkkk....', '....k.k.k.k.....'],
  ks: ['kkkkkkkkkkkkkkkk', 'krrrrrrrkGGGGGGk', 'krrwwrrrkGGwwGGk', 'krrwrrwrkGwGGGGk', 'krrwwrrrkGGwwGGk', 'krrwrwrrkGGGGwGk', 'krrwrrwrkGwwwGGk', 'kkkkkkkkkkkkkkkk', 'kBBBBBBBkyyyyyyk', 'kBBBBBBBkyyyyyyk', 'kBBBBBBBkyyyyyyk', 'kkkkkkkkkkkkkkkk'],
  speaker: ['......k.........', '.....kk.....k...', '....kwk...k..k..', 'kkkkwwk....k..k.', 'kwwwwwk..k.k..k.', 'kwwwwwk..k.k..k.', 'kkkkwwk....k..k.', '....kwk...k..k..', '.....kk.....k...', '......k.........'],
  mute: ['......k.........', '.....kk.........', '....kwk.........', 'kkkkwwk..r...r..', 'kwwwwwk...r.r...', 'kwwwwwk....r....', 'kkkkwwk...r.r...', '....kwk..r...r..', '.....kk.........', '......k.........'],
  net: ['kkkkkk..........', 'kCCCCk..........', 'kCCCCk..........', 'kkkkkk..........', '..kk............', '.kkkk...kkkkkk..', '........kCCCCk..', '........kCCCCk..', '........kkkkkk..', '..........kk....', '.........kkkk...'],
  zoom: ['....kkkk........', '..kkwwwwkk......', '.kwwCCCCwwk.....', '.kwCCwwCCwk.....', 'kwCCwwwwCCwk....', 'kwCwwwwwwCwk....', 'kwCCwwwwCCwk....', '.kwCCwwCCwk.....', '.kwwCCCCwwkk....', '..kkwwwwkkkkk...', '....kkkk..kkkk..', '...........kkkk.', '............kkk.'],
  warn: ['.......kk.......', '......kyyk......', '......kyyk......', '.....kyyyyk.....', '.....kykkyk.....', '....kyykkyyk....', '....kyykkyyk....', '...kyyykkyyyk...', '...kyyyyyyyyk...', '..kyyyykkyyyyk..', '..kyyyykkyyyyk..', '.kyyyyyyyyyyyyk.', '.kkkkkkkkkkkkkk.'],
  info: ['.....kkkkkk.....', '...kkBBBBBBkk...', '..kBBBBwwBBBBk..', '.kBBBBBwwBBBBBk.', '.kBBBBBBBBBBBBk.', 'kBBBBBwwwBBBBBBk', 'kBBBBBBwwBBBBBBk', 'kBBBBBBwwBBBBBBk', 'kBBBBBBwwBBBBBBk', '.kBBBBBwwBBBBBk.', '.kBBBBwwwwBBBBk.', '..kBBBBBBBBBBk..', '...kkBBBBBBkk...', '.....kkkkkk.....'],
  books: ['..kk............', '.kRRk.kkk.......', '.kRRkkBBBk.kk...', '.kRwkkBwBkkGGk..', '.kRRkkBBBkkGGk..', '.kRwkkBwBkkGwk..', '.kRRkkBBBkkGGk..', '.kRRkkBBBkkGGk..', '.kRwkkBwBkkGwk..', '.kRRkkBBBkkGGk..', '.kkkkkkkkkkkkk..', 'tttttttttttttttt'],
  ram: ['................', '.kkkkkkkkkkkkkk.', '.knnnnnnnnnnnnk.', '.knkkknkkknkkkk.', '.knkkknkkknkkkk.', '.knkkknkkknkkkk.', '.knnnnnnnnnnnnk.', '.knnnnnnnnnGnnk.', '.kykykykykykykk.', '.kkkkkkkkkkkkkk.'],
  log: ['..kkkkkkkkkk....', '..kpppppppppk...', '..kpGpkkkkppk...', '..kpppppppppk...', '..kpGpkkkkkppk..', '..kppppppppppk..', '..kprpkkkpppk...', '..kppppppppppk..', '..kpGpkkkkkppk..', '..kppppppppppk..', '..kkkkkkkkkkkk..'],
  gear: ['......kkkk......', '..kk..kggk..kk..', '..kgkkkggkkkgk..', '...kggggggggk...', '.kkkggkkkkggkkk.', '.kggggk..kggggk.', '.kggggk..kggggk.', '.kkkggkkkkggkkk.', '...kggggggggk...', '..kgkkkggkkkgk..', '..kk..kggk..kk..', '......kkkk......'],
  bolt: ['.......kkkk.....', '......kyyyk.....', '.....kyyyk......', '....kyyyk.......', '...kyyyykkkk....', '..kyyyyyyyyk....', '..kkkkyyyyk.....', '.....kyyyk......', '....kyyk........', '...kyyk.........', '...kyk..........', '...kk...........'],
  quote: ['................', '.kkkkkkkkkkkkk..', '.kwwwwwwwwwwwk..', '.kwkkwwwkkwwwk..', '.kwkkwwwkkwwwk..', '.kwwkwwwwkwwwk..', '.kwkwwwwkwwwwk..', '.kwwwwwwwwwwwk..', '.kkkkwkkkkkkkk..', '....kwk.........', '....kk..........'],
  modem: ['................', '................', '..kkkkkkkkkkkk..', '.kddddddddddddk.', '.kdGdrdydGdddk..', '.kddddddddddddk.', '.kkkkkkkkkkkkkk.', '..kk........kk..'],
  saver: ['kkkkkkkkkkkkkkkk', 'kbbbbbbbbbbbbbbk', 'kbwbbbbbbbbbbbbk', 'kbbbbbbBBBbbbwbk', 'kbbbbbBkkkBbbbbk', 'kbbwbbBkwkBbbbbk', 'kbbbbbBwwwBbbbbk', 'kbbbbbbBBBbbbbbk', 'kbbbbbbbbbbbwbbk', 'kbwbbbbbbbbbbbbk', 'kkkkkkkkkkkkkkkk'],
};

const cache = {};
/** An icon as an inline SVG string. */
export function icon(name, cls = '') {
  if (!cache[name]) {
    const rows = ART[name] || ART.notepad;
    const w = Math.max(...rows.map(r => r.length)), h = rows.length, s = Math.max(w, h), ox = (s - w) / 2, oy = (s - h) / 2;
    let body = '';
    rows.forEach((row, y) => [...row].forEach((c, x) => { if (PAL[c]) body += `<rect x="${x + ox}" y="${y + oy}" width="1.02" height="1.02" fill="${PAL[c]}"/>`; }));
    cache[name] = `viewBox="0 0 ${s} ${s}" aria-hidden="true" focusable="false">${body}</svg>`;
  }
  return `<svg class="px ${cls}" ${cache[name]}`;
}
