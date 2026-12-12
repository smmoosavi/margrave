import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFileSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { describe, it } from 'node:test';
import { tsProject } from '../src/load-store/__fixtures__/roots.ts';
import { useProject } from './project.ts';

const bundle = resolve('dist/margrave.cjs');

describe('standalone Node CLI', () => {
  const project = useProject();
  for (const [name, tree] of [
    ['valid project', { src: { 'index.ts': '' } }],
    ['invalid imports', { src: tsProject }],
  ] as const) {
    it(`checks ${name} without node_modules, including inside an ESM project`, () => {
      const cwd = project({ ...tree, 'package.json': '{"type":"module"}' });
      const executable = join(cwd, 'margrave.cjs');
      copyFileSync(bundle, executable);
      const result = spawnSync(process.execPath, [executable], {
        cwd,
        encoding: 'utf8',
        env: {
          ...process.env,
          NODE_OPTIONS: '',
          NODE_PATH: '',
          FORCE_COLOR: '0',
        },
      });
      assert.ifError(result.error);
      assert.equal(result.status, 0, result.stderr);
      assert.equal(result.stderr, '');
      if (name === 'valid project') {
        assert.equal(result.stdout, '0 errors found in 0 files\n');
      } else {
        assert.equal(
          result.stdout,
          [
            'src/pages/Page.tsx',
            '    invalid relative import: ../user -> src/user',
            '    invalid relative import: ../user/type -> src/user',
            '    invalid absolute import: src/user/type -> src/user',
            'src/user/User.tsx',
            '    invalid absolute import: src/user/type -> ./type',
            '    invalid border import: src/user ->  ?',
            '    invalid border import: . ->  ?',
            '6 errors found in 2 files',
            '',
          ].join('\n'),
        );
      }
    });
  }
});
