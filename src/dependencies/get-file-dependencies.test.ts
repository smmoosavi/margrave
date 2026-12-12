import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { useProject } from '../../test/project.ts';
import { getAppContext } from '../app/get-app-context.ts';
import { getFileContext } from '../files/get-file-context.ts';
import { getFileDependencies } from './get-file-dependencies.ts';
import { tsProject } from './__fixtures__/roots.ts';

describe('get-file-dependencies', () => {
  const project = useProject();
  describe('for empty file', () => {
    it('should returns empty array', () => {
      const nodePath = project({
        src: tsProject,
      });
      const ctx = getFileContext(
        getAppContext(nodePath, 'src'),
        'src/empty.ts',
      );

      const dependencies = getFileDependencies(ctx);
      assert.deepEqual(dependencies, []);
    });
  });
  describe('for non existent file', () => {
    it('should returns null', () => {
      const nodePath = project({
        src: tsProject,
      });
      const ctx = getFileContext(
        getAppContext(nodePath, 'src'),
        'src/no-file.ts',
      );

      const dependencies = getFileDependencies(ctx);
      assert.equal(dependencies, null);
    });
  });
  describe('for bad syntax', () => {
    it('should returns null', () => {
      const nodePath = project({
        src: tsProject,
      });
      const ctx = getFileContext(getAppContext(nodePath, 'src'), 'src/bad.ts');

      const dependencies = getFileDependencies(ctx);
      assert.equal(dependencies, null);
    });
  });
  it('should returns all dependencies', () => {
    const nodePath = project({
      src: tsProject,
    });
    const ctx = getFileContext(getAppContext(nodePath, 'src'), 'src/app.tsx');

    const dependencies = getFileDependencies(ctx);
    assert.deepEqual(dependencies, ['abc', 'abc', 'xyz', './utils']);
  });
});

describe('modern TypeScript syntax', () => {
  const project = useProject();
  it('finds imports and re-exports in typed TSX without treating strings as imports', () => {
    const nodePath = project({
      src: {
        'view.tsx': `
import type { Props } from './props';
export { helper } from './helper';
export * from './public';
const config = { enabled: true } satisfies { enabled: boolean };
const view = <section>{config.enabled ? 'enabled' : 'disabled'}</section>;
const text = "import 'not-a-dependency'";
const lazy = import('./lazy');
`,
      },
    });
    const ctx = getFileContext(getAppContext(nodePath, 'src'), 'src/view.tsx');
    assert.deepEqual(getFileDependencies(ctx), [
      './props',
      './helper',
      './public',
      './lazy',
    ]);
  });
});

describe('dependency syntax', () => {
  const project = useProject();
  function dependencies(source: string, extension = 'ts') {
    const filename = `imports.${extension}`;
    const nodePath = project({ src: { [filename]: source } });
    const ctx = getFileContext(
      getAppContext(nodePath, 'src'),
      `src/${filename}`,
    );
    return getFileDependencies(ctx);
  }

  for (const extension of ['ts', 'tsx']) {
    it(`preserves source order and duplicates across dependency forms in .${extension}`, () => {
      assert.deepEqual(
        dependencies(
          `
import value, { named } from './static';
import './side-effect';
import type { Shape } from './types';
import { type OtherShape } from './inline-types';
export { value as renamed } from './named-export';
export * from './star-export';
export * as namespace from './namespace-export';
export type { PublicShape } from './type-export';
export type * from './type-star-export';
import legacy = require('./legacy');
import type LegacyShape = require('./legacy-types');
import alias = namespace.member;
type Imported = import('./import-type').Shape;
type Module = typeof import('./typeof-import');
const load = (arg: import('./parameter').Arg): import('./result').Result => {
  return import('./dynamic');
};
const nested = { [import('./key')]: import('./value') };
import './static';
`,
          extension,
        ),
        [
          './static',
          './side-effect',
          './types',
          './inline-types',
          './named-export',
          './star-export',
          './namespace-export',
          './type-export',
          './type-star-export',
          './legacy',
          './legacy-types',
          './import-type',
          './typeof-import',
          './parameter',
          './result',
          './dynamic',
          './key',
          './value',
          './static',
        ],
      );
    });
  }

  it('ignores comments, strings, computed imports, and ordinary require calls', () => {
    assert.deepEqual(
      dependencies(`
// import './line-comment';
/* export * from './block-comment'; */
const text = "import './string'";
const template = \`import './template'\`;
const path = './variable';
const variable = import(path);
const computed = import('./prefix/' + path);
const interpolated = import(\`./prefix/\${path}\`);
const templateImport = import(\`./constant-template\`);
const required = require('./commonjs');
import './real';
`),
      ['./real'],
    );
  });

  it('parses TypeScript assertions and unresolved types without type checking', () => {
    assert.deepEqual(
      dependencies(`
export { Missing };
const value: Missing = <Missing>{};
const identity = <T>(value: T): T => value;
import './dependency';
`),
      ['./dependency'],
    );
  });

  it('finds imports nested in JSX expressions', () => {
    assert.deepEqual(
      dependencies(
        `const view = <section title="import './attribute'">{import('./jsx-child')}</section>;`,
        'tsx',
      ),
      ['./jsx-child'],
    );
  });

  it('finds imports in decorators, namespaces, and import attributes', () => {
    assert.deepEqual(
      dependencies(`
@decorate(import('./decorator'))
class Example {}
namespace Nested {
  export type Shape = import('./nested-type').Shape;
}
import data from './data.json' with { type: 'json' };
const lazy = import('./lazy.json', { with: { type: 'json' } });
`),
      ['./decorator', './nested-type', './data.json', './lazy.json'],
    );
  });

  it('keeps top-level returns and ignores empty dependency paths', () => {
    assert.deepEqual(
      dependencies(
        "import ''; const empty = import(''); return import('./return');",
      ),
      ['./return'],
    );
  });

  it('finds import types in ambient declaration files', () => {
    assert.deepEqual(
      dependencies("export const value: import('./model').Model;", 'd.ts'),
      ['./model'],
    );
  });

  it('finds deferred static imports', () => {
    assert.deepEqual(
      dependencies("import defer * as dependency from './dep';"),
      ['./dep'],
    );
  });

  it('supports decorators before and after export and parameter decorators', () => {
    assert.deepEqual(
      dependencies(`
@decorate(import('./before'))
export class Before {}
export @decorate(import('./after')) class After {
  constructor(@decorate(import('./constructor')) public value: string) {}
  method(@decorate(import('./parameter')) value: string) {}
  #privateMethod(@decorate(import('./private')) value: string) {}
}
export default @decorate(import('./default')) class Default {}
import './unrelated';
`),
      [
        './before',
        './after',
        './constructor',
        './parameter',
        './private',
        './default',
        './unrelated',
      ],
    );
  });

  it('supports legacy import assertions', () => {
    assert.deepEqual(
      dependencies("import data from './data.json' assert { type: 'json' };"),
      ['./data.json'],
    );
  });

  it('supports decorated class parameters with types and default values', () => {
    assert.deepEqual(
      dependencies(`
import './dep';
class Example {
  method(@decorate(import('./decorator')) value: string = '') {}
}
`),
      ['./dep', './decorator'],
    );
  });

  it('rejects recovered syntax errors alongside parameter decorators', () => {
    assert.equal(
      dependencies(`
class Example { method(@decorate value: string) {} }
const missingInitializer;
import './dep';
`),
      null,
    );
  });

  it('rejects parameter decorators outside class methods', () => {
    for (const source of [
      'function foo(@dec x: number) {}',
      'const object = { method(@dec x: number) {} };',
      'class A { method(@dec x = function(@bad p: number) {}) {} }',
    ]) {
      assert.equal(dependencies(`import './dep'; ${source}`), null);
    }
  });

  for (const extension of ['ts', 'tsx']) {
    it(`returns null for invalid syntax even after a valid import in .${extension}`, () => {
      assert.equal(
        dependencies("import './valid'; const broken = ;", extension),
        null,
      );
    });
  }
});
