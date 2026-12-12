import glob from 'glob';
import type { AppContext } from '../app/app-context.ts';

export function getRoots(ctx: AppContext) {
  const { root, nodePath } = ctx;
  if (root === '.') {
    return glob.sync('*', {
      cwd: nodePath,
    });
  }
  return [root];
}
