import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { getAppContext } from '../app/get-app-context.ts';
import { getFileContext } from './get-file-context.ts';
import { getFilePath } from './get-file-path.ts';

describe('get-file-path', () => {
  it('should returns full file path', () => {
    const ctx = getFileContext(
      getAppContext('/path-to-project/', 'src'),
      'src/index.ts',
    );
    const filePath = getFilePath(ctx);
    assert.equal(filePath, 'src/index.ts');
  });
  describe('without root', () => {
    it('should returns full file path', () => {
      const ctx = getFileContext(
        getAppContext('/path-to-project/'),
        'index.ts',
      );
      const filePath = getFilePath(ctx);
      assert.equal(filePath, 'index.ts');
    });
  });
});
