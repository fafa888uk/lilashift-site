// Read-only site health check (LilaShift public site).
// Verifies: generated pages exist, internal file links resolve, release
// data freshness, OTA channel consistency, and that every screenshot
// referenced by the generator exists. Exit 1 with an alert list when any
// check fails; designed for manual runs and CI (site-check workflow).
// Alert policy: any failure here is a "site health" alert — data stale
// (>24h since last successful sync), a published channel whose package is
// unverified, a broken internal link, or a missing image must be fixed
// before the next release announcement.
import { existsSync, readFileSync, statSync } from 'node:fs';

import { redirects } from './learn.mjs';

const base = new URL('../', import.meta.url);
const read = name => readFileSync(new URL(name, base), 'utf8');
const problems = [];
const pages = ['', 'ota', 'downloads', 'changelog', 'status', 'compatibility', 'help', 'about', 'legal', 'experience', 'guide', 'tutorial', 'community'];
const {features,archived} = JSON.parse(read('features.json'));
pages.push(...[...[...features,...archived].map(f=>f.route), ...redirects.keys()].map(n=>'features/'+n));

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
if (!Number.isFinite(ageH) || ageH > 24) problems.push(`release data stale: last success ${sync.lastSuccess} (${ageH.toFixed(1)}h ago)`);

const catalog = JSON.parse(read('data/releases.json'));
for (const c of catalog.ota.channels) {
  if (c.status === 'published' && !c.packageVerified) problems.push(`OTA channel ${c.id} published but package unverified`);
  if (c.status === 'published' && !c.location) problems.push(`OTA channel ${c.id} published without download location`);
}
const stable = catalog.releases.find(r => r.tag === catalog.latest.stable);
for (const [name,asset] of [['Full',stable?.asset],['Free',stable?.freeAsset]]) {
  // The sync source only emits a Free sibling when one exists for this build.
  // Absence is distinct from a failed verification; never accept a guessed URL.
  if (name==='Free' && stable && !Object.hasOwn(stable,'freeAsset')) {
    const pinPath=new URL('data/download-pin.json',base);
    const pin=existsSync(pinPath)?JSON.parse(read('data/download-pin.json')):null;
    for(const file of ['index.html','downloads/index.html','help/index.html']){
      const doc=read(file);
      const links=[...doc.matchAll(/data-ipa href="([^"]+_Free_[^"]+)"/g)];
      const unavailable=doc.includes('此构建暂无已校验的 Free 包');
      if(pin ? links.length!==1 || links[0][1]!==pin.free?.url || pin.free?.status!=='verified'
             : !unavailable || links.length || doc.includes('data-free-sha256=')){
        problems.push(file+' Free availability conflicts with release data');
      }
    }
    console.warn('Free: no sibling in '+stable.tag+'; checking published download state separately.');
    continue;
  }
  if (asset?.status !== 'verified' || !asset.url || !/^[a-f0-9]{64}$/i.test(asset.sha256) || !(asset.bytes>0)) {
    problems.push('latest stable '+catalog.latest.stable+' has no verified '+name+' download');
  }
}
const shots = new Set(JSON.parse(read('data/captures.json')).captures[0].files);
for (const f of features) for (const {shot} of f.frames) {
  if (!shots.has(shot)) problems.push(f.title+' references unlisted screenshot '+shot);
}
for (const shot of shots) {
  const file=shot==='native-tour'?'assets/native-tour.mp4':'assets/shots/'+shot+'.webp';
  const url=new URL(file,base);
  if (!existsSync(url) || statSync(url).size===0) problems.push('missing media '+file);
}
for (const asset of ['assets/lila-icon.webp', 'assets/lila-mark-dark.webp', 'assets/lila-mark-light.webp', 'assets/glass-sky.webp', 'assets/native-tour.vtt', 'assets/native.css', 'assets/native.js']) {
  if (!existsSync(new URL(asset, base))) problems.push(`missing site asset ${asset}`);
}

if (problems.length) {
  console.error(`HEALTH CHECK FAILED (${problems.length}):`);
  for (const p of problems) console.error('- ' + p);
  process.exit(1);
}
console.log(`Health check passed: ${pages.length} pages, links resolve, sync verified ${sync.lastSuccess}, ${catalog.ota.channels.length} OTA channels consistent.`);
