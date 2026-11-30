import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, writeFileSync, rmSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { buildDossier } from '../vendor/makefun-game.ts';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const output = mkdtempSync('/work/lullock-handin-');
const env = { ...process.env, MAKEFUN_OUTPUT_DIR: output };
const run = () => execFileSync(process.execPath, [join(root, 'main.ts')], { env });
run();
const first = readFileSync(join(output, 'dossier.json'));
const caps = { text_max_bytes: 163840, screenshots: { max: 4, max_bytes: 262144 }, game_max_files: 993, game_max_bytes: 50331648, game_path_max_bytes: 1000 };
assert.ok(first.equals(Buffer.from(buildDossier(output, caps))));
assert.ok(first.length <= 1572864);
writeFileSync(join(output, 'screenshots', 'stale.jpg'), readFileSync(join(output, 'screenshots', '01-tideglass.jpg')));
run();
assert.ok(first.equals(readFileSync(join(output, 'dossier.json'))), 'Repeated hand-in is byte deterministic and removes stale screenshots');
assert.equal(readdirSync(join(output, 'screenshots')).length, 4);
for (const destination of [root, join(root, 'accidental-output'), resolve(root, '..')]) {
  const rejected = spawnSync(process.execPath, [join(root, 'main.ts')], { env: { ...env, MAKEFUN_OUTPUT_DIR: destination } });
  assert.notEqual(rejected.status, 0);
  assert.match(rejected.stderr.toString(), /must not overlap/);
}
assert.ok(statSync(join(root, 'game', 'index.html')).isFile());
console.log(JSON.stringify({ handin: 'passed', deterministic: true, dossier_bytes: first.length, dossier_sha256: createHash('sha256').update(first).digest('hex'), stale_output_cleanup: 'passed', output_overlap_guards: 'passed' }));
rmSync(output, { recursive: true });
