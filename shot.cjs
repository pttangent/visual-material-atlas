// Usage: node shot.cjs URL OUTDIR [--cats=key,key] [--detail=key:j,key:j] [--mobile] [--wait=ms] [--prefix=name]
// env: NODE_PATH=~/workspace/.shot/node_modules CHROMIUM=<headless shell>. CDN three is served from ../v2/.cache.
const { chromium } = require('playwright-core');
const fs = require('fs'), path = require('path');
const [url, out = 'shots'] = process.argv.slice(2);
const arg = (k) => (process.argv.find(a => a.startsWith('--' + k + '=')) || '').slice(k.length + 3);
const mobile = process.argv.includes('--mobile'), wait = +(arg('wait') || 2500), prefix = arg('prefix');
fs.mkdirSync(out, { recursive: true });
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM || (process.env.HOME + '/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell'), args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await b.newContext(mobile ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true } : { viewport: { width: 1440, height: 1000 } });
  const LOCAL = path.join(__dirname, '..', 'v2', '.cache', 'three-0.170.0');
  await ctx.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', r => { const rel = r.request().url().split('three@0.170.0/')[1]; r.fulfill({ path: path.join(LOCAL, rel), contentType: 'text/javascript' }); });
  await ctx.route(/^https:\/\/(upload\.wikimedia\.org|dl\.polyhaven\.org)\//, r => r.abort());
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push('pageerror ' + e));
  p.on('console', m => { const t = m.text(); if ((m.type() === 'error' || m.type() === 'warning') && !/GPU stall|ReadPixels|GL Driver Message/.test(t)) errs.push(m.type() + ' ' + t.slice(0, 400)); });
  await p.goto(url, { waitUntil: 'load' });
  await p.waitForFunction(() => window.__atlas, null, { timeout: 60000 }).catch(() => { console.log(JSON.stringify({ errs })); process.exit(1); });
  if (process.argv.includes('--top')) { await p.waitForTimeout(wait); await p.screenshot({ timeout: 120000, path: path.join(out, (prefix || 'top') + (mobile ? '-m' : '') + '.png') }); }
  for (const k of arg('cats').split(',').filter(Boolean)) {
    const id = '#c-' + k;
    await p.evaluate(id => { document.documentElement.style.scrollBehavior = 'auto'; document.querySelector(id).scrollIntoView({ block: 'start' }); }, id);
    await p.waitForFunction(id => [...document.querySelectorAll(id + ' .card')].filter(c => c.getBoundingClientRect().top < innerHeight).every(c => c.classList.contains('ready')), id, { timeout: 180000 }).catch(() => errs.push('timeout ready ' + id));
    await p.waitForTimeout(wait);
    const el = await p.$(id);
    await el.screenshot({ timeout: 300000, path: path.join(out, `${prefix}cat-${k}${mobile ? '-m' : ''}.png`) }).catch(e => errs.push('shot-timeout cat ' + k));
  }
  for (const d of arg('detail').split(',').filter(Boolean)) {
    const [key, j] = d.split(':');
    const ok = await p.evaluate(([key, j]) => { const c = document.querySelector(`.card[data-key="${key}"][data-j="${j}"]`); if (!c) return false; window.__atlas.openDetail(c._i); return true; }, [key, j]);
    if (!ok) { errs.push('no card ' + d); continue; }
    await p.waitForTimeout(wait + 1500);
    await p.screenshot({ timeout: 300000, path: path.join(out, `${prefix}detail-${key}-${j}${mobile ? '-m' : ''}.png`) }).catch(e => errs.push('shot-timeout detail ' + d));
    await p.evaluate(() => window.__atlas.closeDetail());
    await p.waitForTimeout(300);
  }
  console.log(JSON.stringify({ errs: [...new Set(errs)].slice(0, 30) }, null, 1));
  await b.close();
})();
