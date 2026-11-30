// Honest size report: raw and gzip per module group.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
const groups = { core: 'src/core', data: 'src/data', signals: 'src/signals', providers: 'src/providers', ui: 'src/ui', react: 'src/react', server: 'src/server' };
let all = '';
for (const [name, dir] of Object.entries(groups)) {
  const code = readdirSync(dir).filter((f) => f.endsWith('.js')).map((f) => readFileSync(join(dir, f), 'utf8')).join('\n');
  all += code;
  console.log(`${name.padEnd(10)} ${(code.length / 1024).toFixed(1).padStart(6)} KB  ${(gzipSync(code, { level: 9 }).length / 1024).toFixed(1).padStart(5)} KB gzip`);
}
console.log(`${'total'.padEnd(10)} ${(all.length / 1024).toFixed(1).padStart(6)} KB  ${(gzipSync(all, { level: 9 }).length / 1024).toFixed(1).padStart(5)} KB gzip`);
