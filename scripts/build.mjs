// Builds release artifacts from extension/:
//   dist/firefox/                                — unpacked Firefox 128+ add-on
//   dist/playlist-vibe-sorter-chrome-<ver>.zip   — Chrome Web Store / Edge upload
//   dist/playlist-vibe-sorter-firefox-<ver>.zip  — Firefox Add-ons (AMO) upload
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { join, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const ext = join(root, 'extension');
const dist = join(root, 'dist');
const manifest = JSON.parse(await readFile(join(ext, 'manifest.json'), 'utf8'));
const ver = manifest.version;

await rm(dist, { recursive: true, force: true });
await mkdir(join(dist, 'firefox', 'icons'), { recursive: true });

const fx = {
  ...manifest,
  browser_specific_settings: {
    gecko: { id: 'playlist-vibe-sorter@local', strict_min_version: '128.0' },
  },
};
delete fx.minimum_chrome_version;

await writeFile(join(dist, 'firefox', 'manifest.json'), JSON.stringify(fx, null, 2) + '\n');
await cp(join(ext, 'sorter.js'), join(dist, 'firefox', 'sorter.js'));
await cp(join(ext, 'icons'), join(dist, 'firefox', 'icons'), { recursive: true });

function zip(srcDir, out) {
  execFileSync('powershell', [
    '-NoProfile', '-Command',
    `Compress-Archive -Path '${srcDir}\\*' -DestinationPath '${out}' -Force`,
  ], { stdio: 'inherit' });
}

// Stage a clean chrome folder so no stray files end up in the zip.
await mkdir(join(dist, 'chrome'), { recursive: true });
await writeFile(join(dist, 'chrome', 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
await cp(join(ext, 'sorter.js'), join(dist, 'chrome', 'sorter.js'));
await cp(join(ext, 'icons'), join(dist, 'chrome', 'icons'), { recursive: true });

zip(join(dist, 'chrome'), join(dist, `playlist-vibe-sorter-chrome-${ver}.zip`));
zip(join(dist, 'firefox'), join(dist, `playlist-vibe-sorter-firefox-${ver}.zip`));

console.log('built:');
console.log('  dist/firefox/');
console.log(`  dist/playlist-vibe-sorter-chrome-${ver}.zip`);
console.log(`  dist/playlist-vibe-sorter-firefox-${ver}.zip`);
