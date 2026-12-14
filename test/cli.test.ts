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
    [
      'TypeScript dependency forms',
      {
        src: {
          'index.ts': '',
          pages: {
            'index.ts': '',
            'Page.tsx': `
import value from '../user/type';
import '../user/type';
import type { Shape } from '../user/type';
export { helper } from '../user/type';
const view = <section>{import('../user/type')}</section>;
import legacy = require('../user/type');
type Imported = import('../user/type').Shape;
`,
          },
          user: { 'index.ts': '', 'type.ts': '' },
        },
      },
    ],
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
      assert.equal(
        result.status,
        name === 'valid project' ? 0 : 1,
        result.stderr,
      );
      assert.equal(result.stderr, '');
      if (name === 'valid project') {
        assert.equal(result.stdout, '0 errors found in 0 files\n');
      } else if (name === 'invalid imports') {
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
      } else {
        assert.equal(
          result.stdout,
          [
            'src/pages/Page.tsx',
            ...Array(7).fill(
              '    invalid relative import: ../user/type -> src/user',
            ),
            '7 errors found in 1 files',
            '',
          ].join('\n'),
        );
      }
    });
  }

  for (const [args, status] of [
    [['--max-errors', '5'], 1],
    [['--max-errors=6'], 0],
    [['--max-errors', '-1'], 0],
    [['--max-errors', '-2'], 2],
    [['--max-errors', '1.5'], 2],
    [['--max-errors'], 2],
  ] as const) {
    it(`exits with ${status} for ${args.join(' ')}`, () => {
      const result = spawnSync(process.execPath, [bundle, ...args], {
        cwd: project({ src: tsProject }),
        encoding: 'utf8',
      });
      assert.ifError(result.error);
      assert.equal(result.status, status, result.stderr);
      if (status === 2) {
        assert.match(result.stderr, /--max-errors requires/);
      } else {
        assert.match(result.stdout, /6 errors found in 2 files/);
      }
    });
  }
});
