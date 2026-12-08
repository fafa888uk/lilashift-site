// Read-only site health check (Aurora Web 2.0 long-term maintenance).
// Verifies: generated pages exist, internal file links resolve, release
// data freshness, OTA channel consistency, and that every screenshot
// referenced by the generator exists. Exit 1 with an alert list when any
// check fails; designed for manual runs and CI (site-check workflow).
// Alert policy: any failure here is a "site health" alert — data stale
// (>24h since last successful sync), a published channel whose package is
// unverified, a broken internal link, or a missing image must be fixed
// before the next release announcement.
import { existsSync, readFileSync, statSync } from 'node:fs';

const base = new URL('../', import.meta.url);
const read = name => readFileSync(new URL(name, base), 'utf8');
const problems = [];
const pages = ['', 'ota', 'downloads', 'changelog', 'status', 'compatibility', 'help', 'about', 'legal', 'experience', 'guide'];

for (const p of pages) {
  const path = p ? p + '/' : '';
  if (!existsSync(new URL(path + 'index.html', base))) { problems.push(`missing page ${path}`); continue; }
  const html = read(path + 'index.html');
  for (const ref of html.matchAll(/(?:href|src)="(\/[^"#?]+)"/g)) {
    const target = ref[1].split('?')[0].replace(/\/$/, '/index.html');
    if (!existsSync(new URL('.' + target, base))) problems.push(`${path} -> missing ${ref[1]}`);
  }
}

const sync = JSON.parse(read('data/sync.json'));
const ageH = (Date.now() - Date.parse(sync.lastSuccess)) / 36e5;
if (sync.state !== 'verified') problems.push(`sync state is ${sync.state} (warnings: ${sync.warnings.join('; ')})`);
if (ageH > 24) problems.push(`release data stale: last success ${sync.lastSuccess} (${ageH.toFixed(1)}h ago)`);

const catalog = JSON.parse(read('data/releases.json'));
for (const c of catalog.ota.channels) {
  if (c.status === 'published' && !c.packageVerified) problems.push(`OTA channel ${c.id} published but package unverified`);
  if (c.status === 'published' && !c.location) problems.push(`OTA channel ${c.id} published without download location`);
}
const stable = catalog.releases.find(r => r.tag === catalog.latest.stable);
if (!stable?.asset?.url) problems.push(`latest stable ${catalog.latest.stable} has no verified download`);

for (const shot of ['intelligence', 'connectivity', 'diagnostics', 'creative', 'system', 'backup']) {
  if (!existsSync(new URL(`assets/shots/${shot}.webp`, base))) problems.push(`missing screenshot assets/shots/${shot}.webp`);
}
for (const asset of ['assets/lila-icon.webp', 'assets/lila-mark-dark.webp', 'assets/lila-mark-light.webp']) {
  if (!existsSync(new URL(asset, base))) problems.push(`missing brand asset ${asset}`);
}

if (problems.length) {
  console.error(`HEALTH CHECK FAILED (${problems.length}):`);
  for (const p of problems) console.error('- ' + p);
  process.exit(1);
}
console.log(`Health check passed: ${pages.length} pages, links resolve, sync verified ${sync.lastSuccess}, ${catalog.ota.channels.length} OTA channels consistent.`);
