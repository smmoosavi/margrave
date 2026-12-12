import assert from 'node:assert/strict';
import fs from 'node:fs';
import { syncBuiltinESMExports } from 'node:module';
import { it } from 'node:test';
import { getAppContext } from '../app/get-app-context.ts';
import { getBorders } from '../borders/get-borders.ts';
import { getTsFiles } from './get-ts-files.ts';

it('normalizes native Windows glob paths and preserves alphabetical file order', (t) => {
  t.mock.method(fs, 'globSync', () => ['src\\z\\index.ts', 'src\\a\\index.ts']);
  syncBuiltinESMExports();
  t.after(() => {
    t.mock.restoreAll();
    syncBuiltinESMExports();
  });
  const ctx = getAppContext('/project', 'src');
  assert.deepEqual(getTsFiles(ctx), ['src/a/index.ts', 'src/z/index.ts']);
  assert.deepEqual(getBorders(ctx), ['src/z', 'src/a']);
});
