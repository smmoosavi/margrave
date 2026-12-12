import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { useProject } from '../../test/project.ts';
import { getAppContext } from '../app/get-app-context.ts';
import { emptyRoot, otherRoot, tsProject } from './__fixtures__/roots.ts';
import { getRoots } from './get-roots.ts';

describe('get-borders', () => {
  const project = useProject();

  describe('in empty root', () => {
    it('should returns root', () => {
      const nodePath = project({
        src: emptyRoot,
        other: otherRoot,
      });
      const ctx = getAppContext(nodePath, 'src');

      const files = getRoots(ctx);
      assert.deepEqual(files.sort(), ['src'].sort());
    });
  });
  describe('in root with ts and tsx files', () => {
    it('should returns empty array', () => {
      const nodePath = project({
        src: tsProject,
        other: otherRoot,
      });
      const ctx = getAppContext(nodePath, 'src');

      const files = getRoots(ctx);
      assert.deepEqual(files.sort(), ['src'].sort());
    });
  });
  describe('without root option', () => {
    it('should returns empty array', () => {
      const nodePath = project({
        src: tsProject,
        other: otherRoot,
      });
      const ctx = getAppContext(nodePath);

      const files = getRoots(ctx);
      assert.deepEqual(files.sort(), ['src', 'other'].sort());
    });
    it('should returns files', () => {
      const nodePath = project({
        'index.ts': '',
        src: tsProject,
        other: otherRoot,
      });
      const ctx = getAppContext(nodePath);

      const files = getRoots(ctx);
      assert.deepEqual(files.sort(), ['src', 'other', 'index.ts'].sort());
    });
  });
});
