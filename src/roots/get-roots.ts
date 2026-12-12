import { globSync } from 'node:fs';
import type { AppContext } from '../app/app-context.ts';

export function getRoots(ctx: AppContext) {
  const { root, nodePath } = ctx;
  if (root === '.') {
    return globSync('*', {
      cwd: nodePath,
    });
  }
  return [root];
}
