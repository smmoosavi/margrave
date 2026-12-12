import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { useProject } from '../../test/project.ts';
import { getAppContext } from '../app/get-app-context.ts';
import { emptyRoot, otherRoot, tsProject } from './__fixtures__/roots.ts';
import { getTsFiles } from './get-ts-files.ts';

describe('get-all-files', () => {
  const project = useProject();

  describe('in empty root', () => {
    it('should returns empty array', () => {
      const nodePath = project({
        src: emptyRoot,
        other: otherRoot,
      });
      const ctx = getAppContext(nodePath, 'src');

      const files = getTsFiles(ctx);
      assert.deepEqual(files, []);
    });
  });
  describe('in root with ts and tsx files', () => {
    it('should returns ts and tsx files', () => {
      const nodePath = project({
        src: tsProject,
        other: otherRoot,
      });
      const ctx = getAppContext(nodePath, 'src');

      const files = getTsFiles(ctx);
      assert.deepEqual(
        files.sort(),
        ['src/index.ts', 'src/util.ts', 'src/app.tsx'].sort(),
      );
    });
  });
  describe('without root option', () => {
    it('should returns ts and tsx files', () => {
      const nodePath = project({
        src: tsProject,
        other: otherRoot,
      });
      const ctx = getAppContext(nodePath);

      const files = getTsFiles(ctx);
      assert.deepEqual(
        files.sort(),
        ['src/index.ts', 'src/util.ts', 'src/app.tsx', 'other/index.ts'].sort(),
      );
    });
  });
});
