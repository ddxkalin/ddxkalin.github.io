// Draws the first page of the CV for the preview window. Runs only when the PDF is newer than the picture.
// Uses macOS Quick Look and cwebp; without them the old picture stays and a warning is printed.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

export function redrawCvPreview(pdf, out) {
  if (existsSync(out) && statSync(out).mtimeMs >= statSync(pdf).mtimeMs) return;
  try {
    const dir = mkdtempSync(join(tmpdir(), 'cv-'));
    execFileSync('qlmanage', ['-t', '-s', '1400', '-o', dir, pdf], { stdio: 'ignore' });
    execFileSync('cwebp', ['-quiet', '-q', '82', join(dir, readdirSync(dir).find(f => f.endsWith('.png'))), '-o', out]);
    console.log(`${out} redrawn from the PDF`);
  } catch (e) { console.warn(`Could not redraw ${out}: ${e.message}`); }
}
