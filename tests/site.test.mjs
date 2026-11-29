// The built site: sitemap page, sitemap.xml, robots.txt and noindex per environment, and the icon set.
// Builds dist/ twice (as the live copy, then as a test copy) and serves it with `vite preview`.
// Run with: node --test tests/
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { createServer as netServer } from 'node:net';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer, preview } from 'vite';

const root = fileURLToPath(new URL('..', import.meta.url));
const dist = join(root, 'dist');
const VERSION = readFileSync(join(root, 'VERSION.md'), 'utf8').trim();

const vite = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', logLevel: 'silent' });
const { sitemapPages, sitemapGroups } = await vite.ssrLoadModule('/src/routes.js');
const { SITE_URL } = await vite.ssrLoadModule('/src/config.js');
await vite.close();

function build(env) {
  const r = spawnSync('npm', ['run', 'build'], {
    cwd: root,
    shell: true,
    encoding: 'utf8',
    env: { ...process.env, VITE_SITE_ENV: env, VITE_DEV_MODE: '' },
  });
  assert.equal(r.status, 0, `npm run build (${env}) failed:\n${r.stdout}\n${r.stderr}`);
}

const read = (p) => readFileSync(join(dist, p), 'utf8');

function htmlFiles(dir = dist) {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) return htmlFiles(p);
    return f.endsWith('.html') ? [p] : [];
  });
}

const ICON_TAGS = [
  `<link rel="icon" href="/favicon.ico?v=${VERSION}" sizes="48x48"`,
  `<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png?v=${VERSION}"`,
  `<link rel="icon" type="image/png" sizes="192x192" href="/icon-192.png?v=${VERSION}"`,
  `<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png?v=${VERSION}"`,
  `<link rel="manifest" href="/site.webmanifest?v=${VERSION}"`,
];

function freePort() {
  return new Promise((resolve) => {
    const s = netServer().listen(0, '127.0.0.1', () => {
      const { port } = s.address();
      s.close(() => resolve(port));
    });
  });
}

test('every visible page is in exactly one sitemap group', () => {
  const ids = new Set(sitemapGroups.map(([id]) => id));
  for (const p of sitemapPages) assert.ok(ids.has(p.group), `${p.path} has a known group`);
  for (const id of ids) assert.ok(sitemapPages.some((p) => p.group === id), `group ${id} isn't empty`);
  for (const sub of ['privacy', 'terms', 'cookies', 'imprint', 'disclaimer', 'opt-out']) {
    assert.ok(sitemapPages.some((p) => p.path === `/legal/${sub}/` && p.group === 'legal'), `/legal/${sub}/ listed`);
  }
});

test('live build', async (t) => {
  build('live');

  await t.test('/sitemap/ links every page, grouped, and points to sitemap.xml', () => {
    const html = read('sitemap/index.html');
    for (const [, heading] of sitemapGroups) assert.ok(html.includes(`<h2>${heading}</h2>`), `heading ${heading}`);
    for (const p of sitemapPages) assert.ok(html.includes(`href="${p.path}"`), `links ${p.path}`);
    assert.ok(html.includes('href="/sitemap.xml"'));
  });

  await t.test('sitemap.xml lists the same pages with absolute URLs from SITE_URL', () => {
    const xml = read('sitemap.xml');
    assert.ok(xml.includes('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'));
    const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    assert.deepEqual(locs.sort(), sitemapPages.map((p) => SITE_URL + p.path).sort());
  });

  await t.test('robots.txt allows everything and advertises the sitemap', () => {
    const robots = read('robots.txt');
    assert.match(robots, /^User-agent: \*$/m);
    assert.match(robots, /^Allow: \/$/m);
    assert.ok(robots.includes(`Sitemap: ${SITE_URL}/sitemap.xml`));
    assert.doesNotMatch(robots, /Disallow/);
  });

  await t.test('no visible page carries noindex', () => {
    for (const p of sitemapPages) {
      const html = read(p.path === '/' ? 'index.html' : join(p.path, 'index.html'));
      assert.doesNotMatch(html, /name="robots"/, `${p.path} has no robots meta`);
    }
  });

  await t.test('every page head has the five icon tags', () => {
    const files = htmlFiles();
    assert.ok(files.length > sitemapPages.length);
    for (const f of files) {
      const head = readFileSync(f, 'utf8').split('</head>')[0];
      for (const tag of ICON_TAGS) assert.ok(head.includes(tag), `${f}: ${tag}`);
    }
  });

  await t.test('the footer links Sitemap next to Boring Legal Stuff', () => {
    for (const p of sitemapPages) {
      const html = read(p.path === '/' ? 'index.html' : join(p.path, 'index.html'));
      assert.match(html, /href="\/legal\/"[^>]*>Boring Legal Stuff<\/a><a[^>]*href="\/sitemap\/"[^>]*>Sitemap<\/a>/, p.path);
    }
  });

  await t.test('the icon files are served', async () => {
    const port = await freePort();
    const server = await preview({ root, logLevel: 'silent', preview: { port, strictPort: true, host: '127.0.0.1' } });
    try {
      const base = `http://127.0.0.1:${port}`;
      for (const f of ['favicon.ico', 'favicon-32.png', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png']) {
        const r = await fetch(`${base}/${f}?v=${VERSION}`);
        assert.equal(r.status, 200, f);
        assert.ok(existsSync(join(root, 'public', f)), `public/${f} committed`);
      }
      const m = await fetch(`${base}/site.webmanifest?v=${VERSION}`);
      assert.equal(m.status, 200);
      assert.match(m.headers.get('content-type'), /^application\/manifest\+json/);
      const manifest = await m.json();
      assert.equal(manifest.start_url, '/');
      assert.equal(manifest.display, 'standalone');
      assert.ok(manifest.background_color && manifest.theme_color);
      const icons = manifest.icons.map((i) => `${i.sizes} ${i.purpose || 'any'}`);
      assert.deepEqual(icons, ['192x192 any', '512x512 any', '512x512 maskable']);
      // vite preview is a local copy, so it says noindex
      assert.equal((await fetch(`${base}/`)).headers.get('x-robots-tag'), 'noindex, nofollow');
    } finally {
      await new Promise((resolve) => server.httpServer.close(resolve));
    }
  });
});

test('test build (staging, test and local copies)', async (t) => {
  build('test');

  await t.test('robots.txt allows crawling but has no Sitemap and no Disallow', () => {
    const robots = read('robots.txt');
    assert.match(robots, /^User-agent: \*$/m);
    assert.match(robots, /^Allow: \/$/m);
    assert.doesNotMatch(robots, /Sitemap:/);
    assert.doesNotMatch(robots, /Disallow/);
  });

  await t.test('every page carries noindex, nofollow', () => {
    for (const f of htmlFiles()) {
      assert.ok(readFileSync(f, 'utf8').includes('<meta name="robots" content="noindex, nofollow"/>'), f);
    }
  });
});
