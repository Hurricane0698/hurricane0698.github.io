#!/usr/bin/env node
/**
 * Generate archival A4 PDF editions for all Chinese & English articles using
 * locally installed Chrome/Chromium headless against the built `dist/` output.
 *
 * Strips external Google Fonts links on the local loopback server so offline /
 * restricted networks never stall Chrome; uses bundled Source Serif 4, Inter,
 * JetBrains Mono, KaTeX woff2, and crisp OS CJK serif/sans fonts.
 *
 * Output (language-suffixed so ZH & EN PDFs can be uploaded together to Zenodo):
 *   public/pdf/<slug>-zh.pdf       (Chinese edition)
 *   public/pdf/en/<slug>-en.pdf    (English edition)
 *
 * Usage:
 *   npm run build && npm run export:pdf
 *   npm run export:pdf -- --slug how-learning-is-possible-and-designed
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';

const root = process.cwd();
const distDir = path.join(root, 'dist');
const outRoot = path.join(root, 'public', 'pdf');

if (!fs.existsSync(distDir)) {
  console.error('[export-pdf] `dist/` not found. Run `npm run build` first.');
  process.exit(1);
}

const args = process.argv.slice(2);
const onlySlugIdx = args.indexOf('--slug');
const onlySlug = onlySlugIdx >= 0 ? args[onlySlugIdx + 1] : null;
const keepRemoteFonts = args.includes('--remote-fonts');

function findChrome() {
  const envPath = process.env.CHROME_PATH;
  if (envPath && fs.existsSync(envPath)) return envPath;
  const candidates = [
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
  ];
  return candidates.find((p) => fs.existsSync(p)) || null;
}

const chromeBin = findChrome();
if (!chromeBin) {
  console.error(
    '[export-pdf] No Chrome/Chromium binary found. Set CHROME_PATH=/path/to/chrome or use browser Print -> Save as PDF.',
  );
  process.exit(1);
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.json': 'application/json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.pdf': 'application/pdf',
};

function startStaticServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const reqPath = decodeURIComponent((req.url || '/').split('?')[0]);
      let filePath = path.join(distDir, reqPath);
      if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
        filePath = path.join(filePath, 'index.html');
      }
      if (!filePath.startsWith(distDir) || !fs.existsSync(filePath)) {
        res.writeHead(404);
        res.end('Not found');
        return;
      }
      const ext = path.extname(filePath).toLowerCase();
      if (ext === '.html' && !keepRemoteFonts) {
        let html = fs.readFileSync(filePath, 'utf-8');
        // Avoid hanging offline headless Chrome on Google Fonts CDN
        html = html.replace(/<link[^>]+fonts\.google(?:apis|static)\.com[^>]*>/gi, '');
        // Ensure lazy images decode eagerly when printing to PDF
        html = html.replace(/\sloading="lazy"/gi, ' loading="eager"');
        res.writeHead(200, { 'Content-Type': MIME['.html'] });
        res.end(html);
        return;
      }
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, port: addr.port });
    });
  });
}

function discoverRoutes() {
  const jobs = [];
  const sets = [
    { dir: path.join(distDir, 'articles'), urlPrefix: '/articles', outPrefix: outRoot, lang: 'zh-CN' },
    { dir: path.join(distDir, 'en', 'articles'), urlPrefix: '/en/articles', outPrefix: path.join(outRoot, 'en'), lang: 'en' },
  ];
  for (const s of sets) {
    if (!fs.existsSync(s.dir)) continue;
    for (const entry of fs.readdirSync(s.dir, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      const slug = entry.name;
      if (onlySlug && slug !== onlySlug) continue;
      if (!fs.existsSync(path.join(s.dir, slug, 'index.html'))) continue;
      const suffix = s.lang === 'en' ? '-en' : '-zh';
      jobs.push({
        lang: s.lang,
        slug,
        route: `${s.urlPrefix}/${slug}/`,
        outFile: path.join(s.outPrefix, `${slug}${suffix}.pdf`),
        distFile: path.join(distDir, 'pdf', s.lang === 'en' ? 'en' : '', `${slug}${suffix}.pdf`),
      });
    }
  }
  return jobs;
}

const jobs = discoverRoutes();
if (jobs.length === 0) {
  console.error('[export-pdf] No matching built articles found.');
  process.exit(1);
}

const tmpProfile = fs.mkdtempSync(path.join(os.tmpdir(), 'rj-chrome-pdf-'));
const { server, port } = await startStaticServer();
console.log(`[export-pdf] Using Chrome: ${chromeBin}`);
console.log(`[export-pdf] Serving dist/ on http://127.0.0.1:${port} (${jobs.length} article PDFs)`);

function runChromeAsync(bin, chromeArgs, timeoutMs = 45000) {
  return new Promise((resolve) => {
    const child = spawn(bin, chromeArgs, { stdio: ['ignore', 'pipe', 'pipe'] });
    let stderr = '';
    child.stderr.on('data', (chunk) => {
      stderr += chunk.toString();
      if (stderr.length > 4000) stderr = stderr.slice(-4000);
    });
    let timedOut = false;
    const timer = setTimeout(() => {
      timedOut = true;
      child.kill('SIGKILL');
    }, timeoutMs);
    child.on('close', (code, signal) => {
      clearTimeout(timer);
      resolve({ status: code, signal: timedOut ? 'TIMEOUT' : signal, stderr });
    });
  });
}

let failures = 0;
try {
  for (const job of jobs) {
    fs.mkdirSync(path.dirname(job.outFile), { recursive: true });
    fs.mkdirSync(path.dirname(job.distFile), { recursive: true });
    const url = `http://127.0.0.1:${port}${job.route}`;
    const htmlContent = fs.readFileSync(
      path.join(distDir, job.route.replace(/^\//, ''), 'index.html'),
      'utf-8',
    );
    const hasMermaid = htmlContent.includes('class="mermaid"');

    const chromeArgs = [
      '--headless=new',
      `--user-data-dir=${tmpProfile}`,
      '--disable-gpu',
      '--no-first-run',
      '--no-default-browser-check',
      '--disable-extensions',
      '--disable-background-networking',
      '--disable-sync',
      '--metrics-recording-only',
      '--no-pdf-header-footer',
      '--virtual-time-budget=' + (hasMermaid ? '6000' : '2000'),
      `--print-to-pdf=${job.outFile}`,
      url,
    ];

    const result = await runChromeAsync(chromeBin, chromeArgs, 45000);

    const exists = fs.existsSync(job.outFile) && fs.statSync(job.outFile).size > 1000;
    if (!exists) {
      failures += 1;
      console.error(`  ✗ [${job.lang}] ${job.slug} failed (status=${result.status}, signal=${result.signal})`);
      if (result.stderr) console.error(result.stderr.trim().slice(-400));
    } else {
      fs.copyFileSync(job.outFile, job.distFile);
      const kb = Math.round(fs.statSync(job.outFile).size / 1024);
      console.log(`  ✓ [${job.lang}] ${path.relative(root, job.outFile)} (${kb} KB)`);
    }
  }
} finally {
  server.close();
  fs.rmSync(tmpProfile, { recursive: true, force: true });
}

if (failures > 0) process.exit(1);
console.log('[export-pdf] All PDFs generated cleanly.');
