/* eslint-disable no-console */
// Installs the packed tarball into an empty project, so only what consumers get from
// npm is available: devDependencies (e.g. @types/*) in this repo can't mask gaps.

import { execFileSync } from 'node:child_process';
import { cpSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const tsc = path.join(root, 'node_modules', '.bin', 'tsc');
const dir = mkdtempSync(path.join(tmpdir(), 'api-rate-limit-consumer-'));
const run = (cmd, args, cwd = dir) =>
  execFileSync(cmd, args, { cwd, stdio: ['ignore', 'pipe', 'pipe'] }).toString();

const failures = [];
try {
  run('npm', ['pack', '--pack-destination', dir], root);
  const tarball = readdirSync(dir).find((f) => f.endsWith('.tgz'));
  writeFileSync(path.join(dir, 'package.json'), '{"type":"module","private":true}');
  run('npm', ['install', '--no-audit', '--no-fund', `./${tarball}`]);
  cpSync(
    path.join(root, 'tests', 'package', 'isolated.ts'),
    path.join(dir, 'app.ts'),
  );

  for (const [module, resolution] of [
    ['node16', 'node16'],
    ['esnext', 'bundler'],
    ['commonjs', 'node10'],
  ]) {
    try {
      run(tsc, [
        '--noEmit',
        '--strict',
        '--module',
        module,
        '--moduleResolution',
        resolution,
        'app.ts',
      ]);
    } catch (err) {
      const [out] = `${err.stdout}`.trim().split('\n');
      failures.push(`tsc (moduleResolution ${resolution}): ${out}`);
    }
  }

  const probe =
    'const l = new m.RateLimiter({ windowMs: 1000, maxRequests: 1 });' +
    "if (!l.isAllowed('a') || l.isAllowed('a')) throw new Error('limiter broken');";
  for (const [label, code] of [
    ['import', `import('@the-node-forge/api-rate-limit').then((m) => { ${probe} })`],
    ['require', `const m = require('@the-node-forge/api-rate-limit'); ${probe}`],
  ]) {
    try {
      run('node', ['--input-type=commonjs', '-e', code]);
    } catch (err) {
      failures.push(`${label}(): ${`${err.stderr}`.trim().split('\n')[0]}`);
    }
  }
} finally {
  rmSync(dir, { recursive: true, force: true });
}

if (failures.length) {
  console.error(`✖ tarball verification failed (${failures.length}):`);
  for (const f of failures) console.error(`  - ${f}`);
  process.exit(1);
}
console.log(
  '✔ tarball verification passed (strict TS x3 resolutions, import, require)',
);
