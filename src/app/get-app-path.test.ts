import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { getAppContext } from './get-app-context.ts';
import { getAppPath } from './get-app-path.ts';

describe('get-app-path', () => {
  it('should returns joined path', () => {
    const ctx = getAppContext('/path-to-project/', 'src');

    const appPath = getAppPath(ctx);
    assert.equal(appPath, '/path-to-project');
  });
  it('should returns joined path without root option', () => {
    const ctx = getAppContext('/path-to-project/');
    const appPath = getAppPath(ctx);
    assert.equal(appPath, '/path-to-project');
  });
});
