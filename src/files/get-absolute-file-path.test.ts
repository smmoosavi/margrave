import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { getAppContext } from '../app/get-app-context.ts';
import { getAbsoluteFilePath } from './get-absolute-file-path.ts';
import { getFileContext } from './get-file-context.ts';

describe('get-absolute-file-path', () => {
  it('should returns full file path', () => {
    const ctx = getFileContext(
      getAppContext('/path-to-project/', 'src'),
      'src/index.ts',
    );
    const filePath = getAbsoluteFilePath(ctx);
    assert.equal(filePath, '/path-to-project/src/index.ts');
  });
  describe('without root', () => {
    it('should returns full file path', () => {
      const ctx = getFileContext(
        getAppContext('/path-to-project/'),
        'index.ts',
      );
      const filePath = getAbsoluteFilePath(ctx);
      assert.equal(filePath, '/path-to-project/index.ts');
    });
  });
});
