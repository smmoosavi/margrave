import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { getAppContext } from '../app/get-app-context.ts';
import { getDependencyContext } from './get-dependency-context.ts';
import { getFileContext } from '../files/get-file-context.ts';
import { resolveDependency } from './resolve-dependency.ts';

describe('resolve-dependency', () => {
  describe('absolute dependency', () => {
    it('should returns relative path', () => {
      const appCtx = getAppContext('/path-to-project/', 'src');
      const fileCtx = getFileContext(appCtx, 'src/app.ts');
      const ctx = getDependencyContext(fileCtx, 'src/utils/a.ts');
      const relativePath = resolveDependency(ctx);
      assert.equal(relativePath, 'src/utils/a.ts');
    });
  });
  describe('relative dependency', () => {
    it('should returns relative path', () => {
      const appCtx = getAppContext('/path-to-project/', 'src');
      const fileCtx = getFileContext(appCtx, 'src/app.ts');
      const ctx = getDependencyContext(fileCtx, './utils/a.ts');
      const relativePath = resolveDependency(ctx);
      assert.equal(relativePath, 'src/utils/a.ts');
    });
  });
});
