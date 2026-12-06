#!/usr/bin/env node
/**
 * Import an Obsidian Markdown note (and its referenced `![[...]]` attachments)
 * into `src/content/articles/` without modifying the original vault file.
 *
 * Usage:
 *   npm run import:obsidian -- "/path/to/note.md" [--slug my-slug] [--category research|essay|note] [--vault "/path/to/vault"]
 */
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const sourceArg = args.find((a) => !a.startsWith('--'));
if (!sourceArg) {
  console.error(
    'Usage: npm run import:obsidian -- "/path/to/note.md" [--slug my-slug] [--category essay] [--vault "/path/to/vault"]',
  );
  process.exit(1);
}

function getFlag(name, fallback = '') {
  const idx = args.indexOf(`--${name}`);
  return idx >= 0 && args[idx + 1] ? args[idx + 1] : fallback;
}

const sourcePath = path.resolve(sourceArg);
if (!fs.existsSync(sourcePath)) {
  console.error(`File not found: ${sourcePath}`);
  process.exit(1);
}

const raw = fs.readFileSync(sourcePath, 'utf-8');
const hasFrontmatter = /^---\r?\n[\s\S]*?\r?\n---/.test(raw);
const baseName = path.basename(sourcePath, path.extname(sourcePath));
const stat = fs.statSync(sourcePath);
const dateStr = stat.mtime.toISOString().slice(0, 10);

const slug =
  getFlag('slug') ||
  baseName
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .trim()
    .replace(/\s+/g, '-');

const category = getFlag('category', 'essay');
const vaultRoot = getFlag('vault') || findVaultRoot(path.dirname(sourcePath));

function findVaultRoot(startDir) {
  let cur = startDir;
  for (let i = 0; i < 6; i++) {
    if (fs.existsSync(path.join(cur, '.obsidian')) || fs.existsSync(path.join(cur, '附件'))) {
      return cur;
    }
    const parent = path.dirname(cur);
    if (parent === cur) break;
    cur = parent;
  }
  return startDir;
}

// Copy any ![[...]] attachment images into src/assets/attachments/
const attachDestDir = path.resolve(process.cwd(), 'src/assets/attachments');
fs.mkdirSync(attachDestDir, { recursive: true });

const embedRe = /!\[\[([^\]|#]+?)(?:#[^\]|]+)?(?:\|[^\]]+)?\]\]/g;
const copied = [];
const missing = [];
let match;

while ((match = embedRe.exec(raw)) !== null) {
  const rel = match[1].trim().replace(/\\/g, '/');
  const candidates = [
    path.join(path.dirname(sourcePath), rel),
    path.join(vaultRoot, rel),
    path.join(vaultRoot, '附件', path.basename(rel)),
  ];
  const found = candidates.find((p) => fs.existsSync(p) && fs.statSync(p).isFile());
  if (found) {
    const targetFile = path.join(attachDestDir, path.basename(found));
    fs.copyFileSync(found, targetFile);
    copied.push(path.basename(found));
  } else {
    missing.push(rel);
  }
}

let output = raw;
if (!hasFrontmatter) {
  const h1Match = /^#\s+(.+)$/m.exec(raw);
  const title = (h1Match ? h1Match[1] : baseName).trim().replace(/"/g, '\\"');
  const fm = [
    '---',
    `title: "${title}"`,
    `description: "（请补充 1–2 句文章摘要，用于首页索引与 SEO / RSS）"`,
    `pubDate: ${dateStr}`,
    'lang: zh-CN',
    `category: ${category}`,
    'status: published',
    'topics: []',
    'license: "CC BY 4.0"',
    'licenseUrl: "https://creativecommons.org/licenses/by/4.0/"',
    '# doi: "10.5281/zenodo.xxxxxxx"',
    '# aiStatement: ""',
    '---',
    '',
  ].join('\n');
  output = fm + raw;
}

const outPath = path.resolve(process.cwd(), 'src/content/articles', `${slug}.md`);
fs.writeFileSync(outPath, output, 'utf-8');

console.log(`Imported note -> ${path.relative(process.cwd(), outPath)}`);
if (copied.length) console.log(`Copied attachments (${copied.length}): ${copied.join(', ')}`);
if (missing.length) console.warn(`Missing attachments (${missing.length}): ${missing.join(', ')}`);
