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
