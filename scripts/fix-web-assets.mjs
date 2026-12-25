// Cloudflare Pages does not upload folders named "node_modules", and Expo puts
// the icon fonts in dist/assets/node_modules. Rename it and update the paths.
import {existsSync, readdirSync, readFileSync, renameSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';

const dist = process.argv[2] ?? 'dist';
const from = join(dist, 'assets', 'node_modules');
if (existsSync(from)) {
  renameSync(from, join(dist, 'assets', 'vendor'));
  for (const file of readdirSync(dist, {recursive: true})) {
    if (!/\.(js|html|css|json)$/.test(file)) continue;
    const path = join(dist, file);
    const text = readFileSync(path, 'utf8');
    if (text.includes('assets/node_modules/')) writeFileSync(path, text.replaceAll('assets/node_modules/', 'assets/vendor/'));
  }
}
