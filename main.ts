import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve, join, relative, isAbsolute, sep } from 'node:path';
import { buildDossier } from './vendor/makefun-game.ts';

const repository = resolve(fileURLToPath(new URL('.', import.meta.url)));
const output = resolve(process.env.MAKEFUN_OUTPUT_DIR || '/output');
function inside(parent: string, child: string) {
  const path = relative(parent, child);
  return path === '' || (!isAbsolute(path) && path !== '..' && !path.startsWith('..' + sep));
}
if (inside(repository, output) || inside(output, repository)) throw new Error('Output must not overlap the repository');
const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
const expected = buildDossier(repository, caps);
if (expected.byteLength > 1572864) throw new Error('Dossier exceeds competition cap');
mkdirSync(output, { recursive: true });
for (const folder of ['game', 'screenshots']) {
  rmSync(join(output, folder), { recursive: true, force: true });
  cpSync(join(repository, folder), join(output, folder), { recursive: true });
}
const dossier = buildDossier(output, caps);
if (!Buffer.from(dossier).equals(Buffer.from(expected))) throw new Error('Output did not reproduce the source dossier');
writeFileSync(join(output, 'dossier.json'), dossier);
console.log('Lullock hand-in ready');
