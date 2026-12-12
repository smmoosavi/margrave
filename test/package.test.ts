import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { useProject } from './project.ts';

describe('npm package', () => {
  const project = useProject();
  it('ships only the CLI and documentation and installs without runtime dependencies', () => {
    const destination = project({ src: { 'index.ts': '' } });
    const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
    function run(command: string, args: string[], cwd: string) {
      const result = spawnSync(command, args, {
        cwd,
        encoding: 'utf8',
        shell: process.platform === 'win32',
        env: {
          ...process.env,
          NODE_OPTIONS: '',
          NODE_PATH: '',
          FORCE_COLOR: '0',
        },
      });
      assert.ifError(result.error);
      assert.equal(result.status, 0, result.stderr);
      return result.stdout;
    }
    const [packed] = JSON.parse(
      run(
        npm,
        [
          'pack',
          '--ignore-scripts',
          '--json',
          '--pack-destination',
          destination,
        ],
        process.cwd(),
      ),
    );
    assert.deepEqual(
      packed.files.map((file: { path: string }) => file.path).sort(),
      ['LICENSE', 'README.md', 'dist/margrave.cjs', 'package.json'],
    );
    run(
      npm,
      [
        'install',
        '--offline',
        '--ignore-scripts',
        '--no-audit',
        '--no-fund',
        '--omit=dev',
        join(destination, packed.filename),
      ],
      destination,
    );
    const installed = join(destination, 'node_modules/margrave');
    const manifest = JSON.parse(
      readFileSync(join(installed, 'package.json'), 'utf8'),
    );
    assert.equal(manifest.dependencies, undefined);
    const launcher = join(
      destination,
      'node_modules/.bin',
      process.platform === 'win32' ? 'margrave.cmd' : 'margrave',
    );
    assert.equal(run(launcher, [], destination), '0 errors found in 0 files\n');
  });
});
