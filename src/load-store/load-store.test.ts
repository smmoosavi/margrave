import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { useProject } from '../../test/project.ts';
import { getAppContext } from '../app/get-app-context.ts';
import { createStore } from '../store/create-store.ts';
import { tsProject } from './__fixtures__/roots.ts';
import { loadStore } from './laod-store.ts';

describe('get-borders', () => {
  const project = useProject();
  describe('in root with ts and tsx files', () => {
    it('should returns empty array', () => {
      const nodePath = project({
        src: tsProject,
      });
      const store = createStore();

      const ctx = getAppContext(nodePath, 'src');
      loadStore(ctx, store);
      const messages = store.getMessages();

      assert.partialDeepStrictEqual(messages, [
        {
          file: 'src/pages/Page.tsx',
          dependency: '../user',
          correctDependency: 'src/user',
        },
      ]);

      assert.partialDeepStrictEqual(messages, [
        {
          file: 'src/pages/Page.tsx',
          dependency: '../user/type',
          correctDependency: 'src/user',
        },
      ]);

      assert.partialDeepStrictEqual(messages, [
        {
          file: 'src/pages/Page.tsx',
          dependency: 'src/user/type',
          correctDependency: 'src/user',
        },
      ]);

      assert.partialDeepStrictEqual(messages, [
        {
          file: 'src/user/User.tsx',
          dependency: 'src/user/type',
          correctDependency: './type',
        },
      ]);

      assert.partialDeepStrictEqual(messages, [
        {
          file: 'src/user/User.tsx',
          dependency: 'src/user',
          correctDependency: null,
        },
      ]);

      assert.partialDeepStrictEqual(messages, [
        {
          file: 'src/user/User.tsx',
          dependency: '.',
          correctDependency: null,
        },
      ]);
    });
  });
});
