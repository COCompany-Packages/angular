import { existsSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';

const DIST = resolve(process.cwd(), 'dist');
const NESTED_DIRS = [
  'components',
  'directives',
  'forms',
  'guards',
  'interceptors',
  'media',
  'pipes',
  'services',
];

function stripNestedReadmes(dir) {
  if (!existsSync(dir)) return 0;
  let removed = 0;
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    const st = statSync(full);
    if (st.isDirectory()) {
      removed += stripNestedReadmes(full);
    } else if (/^readme(\..+)?\.md$/i.test(entry)) {
      rmSync(full, { force: true });
      removed += 1;
    }
  }
  return removed;
}

let totalRemoved = 0;
for (const sub of NESTED_DIRS) {
  totalRemoved += stripNestedReadmes(join(DIST, sub));
}

const rootReadme = join(DIST, 'README.md');
if (!existsSync(rootReadme) || readFileSync(rootReadme, 'utf8').trim().length === 0) {
  throw new Error('dist/README.md is missing or empty after APF build.');
}

const rootAgents = join(DIST, 'AGENTS.md');
if (!existsSync(rootAgents) || readFileSync(rootAgents, 'utf8').trim().length === 0) {
  throw new Error('dist/AGENTS.md is missing or empty after APF build.');
}

const rootClaude = join(DIST, 'CLAUDE.md');
if (!existsSync(rootClaude) || readFileSync(rootClaude, 'utf8').trim().length === 0) {
  throw new Error('dist/CLAUDE.md is missing or empty after APF build.');
}

if (totalRemoved > 0) {
  console.log(`Finalized dist/: removed ${totalRemoved} nested secondary-entry README(s), preserved root dist/README.md.`);
}
