import assert from 'node:assert/strict';
import { execFileSync, execSync } from 'node:child_process';
import { mkdtempSync, rmSync, existsSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const ROOT = process.cwd();
const DIST = resolve(ROOT, 'dist');
const tmp = mkdtempSync(join(tmpdir(), 'co-angular-integration-'));

try {
  // 1. Verify APF dist/package.json and partial compilation mode
  const distPkgPath = resolve(DIST, 'package.json');
  assert.ok(existsSync(distPkgPath), 'dist/package.json missing — run npm run build first.');
  const distPkg = JSON.parse(readFileSync(distPkgPath, 'utf8'));

  assert.equal(distPkg.name, '@co-company/angular');
  assert.equal(distPkg.engines?.node, '>=26.0.0');
  assert.equal(
    Boolean(distPkg.scripts?.prepublishOnly?.includes('full compilation mode')),
    false,
    'Library must be built in APF partial compilation mode.',
  );

  // 2. Verify all 18 APF entry points exist on disk
  const expectedEntryPoints = [
    '.',
    './components/audio',
    './components/video',
    './components/ui',
    './components/table',
    './components/modals',
    './components/toast',
    './components/charts',
    './components/pipeline',
    './components/background-tasks',
    './components/image',
    './directives',
    './forms',
    './guards',
    './interceptors',
    './media',
    './pipes',
    './services',
  ];

  for (const ep of expectedEntryPoints) {
    const target = distPkg.exports?.[ep];
    assert.ok(target, `Missing APF export entry point: ${ep}`);
    assert.ok(existsSync(resolve(DIST, target.default)), `Missing FESM2022 bundle for ${ep}: ${target.default}`);
    assert.ok(existsSync(resolve(DIST, target.types)), `Missing DTS file for ${ep}: ${target.types}`);
  }

  // 3. Verify CSS/SCSS theme assets & bilingual docs in dist/
  const tokensCss = resolve(DIST, 'styles/tokens.css');
  const themingScss = resolve(DIST, 'styles/_theming.scss');
  assert.ok(existsSync(tokensCss), 'Missing dist/styles/tokens.css');
  assert.ok(existsSync(themingScss), 'Missing dist/styles/_theming.scss');
  assert.ok(readFileSync(tokensCss, 'utf8').includes('--co-player-accent'));
  assert.ok(readFileSync(themingScss, 'utf8').includes('@mixin theme'));

  for (const docFile of ['README.md', 'README.es.md', 'LICENSE']) {
    assert.ok(existsSync(resolve(DIST, docFile)), `Missing ${docFile} in dist/`);
  }
  assert.ok(
    readFileSync(resolve(DIST, 'README.md'), 'utf8').trim().length > 100,
    'dist/README.md must not be empty',
  );
  assert.equal(
    existsSync(resolve(DIST, 'components/ui/README.md')),
    false,
    'Nested entry-point README.md files must not be packed into dist/',
  );

  // 4. Typecheck the HMR showcase consumer app against the library
  const tscJs = resolve(ROOT, 'node_modules/typescript/bin/tsc');
  execFileSync(process.execPath, [tscJs, '-p', 'showcase/tsconfig.app.json', '--noEmit'], {
    cwd: ROOT,
    stdio: 'pipe',
  });

  // 5. Pack APF dist/ tarball
  const cacheDir = join(tmp, 'npm-cache');
  const packOut = execSync(`npm pack --pack-destination "${tmp}" --cache "${cacheDir}"`, {
    cwd: DIST,
    encoding: 'utf8',
  }).trim();
  const tgzName = packOut.split(/\r?\n/).pop();
  assert.ok(tgzName && existsSync(join(tmp, tgzName)), `Packed APF tarball not found: ${packOut}`);

  console.log(`Integration smoke test passed for @co-company/angular (${tgzName}, 18 APF entry points + showcase verified).`);
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
