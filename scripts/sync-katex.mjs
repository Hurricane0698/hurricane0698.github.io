/**
 * Copies KaTeX stylesheet & woff2 fonts from `node_modules/katex/dist` into
 * `public/vendor/` so KaTeX CSS is loaded strictly on articles containing math.
 */
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const candidates = [
  path.join(root, 'node_modules', 'rehype-katex', 'node_modules', 'katex', 'dist'),
  path.join(root, 'node_modules', 'katex', 'dist'),
];
const srcDir = candidates.find((dir) => fs.existsSync(dir));
const dstDir = path.join(root, 'public', 'vendor');
const dstFonts = path.join(dstDir, 'fonts');

if (!srcDir) {
  console.warn('[sync-katex] katex/dist not found; skipping.');
  process.exit(0);
}

fs.mkdirSync(dstFonts, { recursive: true });
fs.copyFileSync(path.join(srcDir, 'katex.min.css'), path.join(dstDir, 'katex.min.css'));

for (const file of fs.readdirSync(path.join(srcDir, 'fonts'))) {
  if (file.endsWith('.woff2') || file.endsWith('.woff')) {
    fs.copyFileSync(path.join(srcDir, 'fonts', file), path.join(dstFonts, file));
  }
}
