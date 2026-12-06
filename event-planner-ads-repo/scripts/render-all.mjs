// Usage: node scripts/render-all.mjs [fromDay] [toDay]
// Renders every ad in src/data/monthAds.json to ./out/ad-XX.mp4 via the Remotion CLI.
import {spawnSync} from 'node:child_process';
import {mkdirSync, readFileSync, writeFileSync} from 'node:fs';

const ads = JSON.parse(readFileSync('src/data/monthAds.json', 'utf8'));
const [from = 1, to = ads.length] = process.argv.slice(2).map(Number);

mkdirSync('out', {recursive: true});
mkdirSync('.tmp-props', {recursive: true});

const failed = [];
for (const ad of ads) {
  if (ad.day < from || ad.day > to) continue;
  const name = `ad-${String(ad.day).padStart(2, '0')}`;
  const propsFile = `.tmp-props/${name}.json`;
  writeFileSync(propsFile, JSON.stringify(ad));
  console.log(`\n▶ Rendering ${name} (${ad.theme})`);
  const r = spawnSync(
    'npx',
    ['remotion', 'render', 'src/index.ts', 'EventPlannerAd', `out/${name}.mp4`, `--props=${propsFile}`],
    {stdio: 'inherit', shell: true},
  );
  if (r.status !== 0) failed.push(name);
}

console.log(failed.length ? `\n✖ Failed: ${failed.join(', ')}` : '\n✔ All ads rendered to ./out');
process.exit(failed.length ? 1 : 0);
