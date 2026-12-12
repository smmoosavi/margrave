import glob from 'glob';
import type { AppContext } from '../app/app-context.ts';

export function getTsFiles(ctx: AppContext): string[] {
  const { nodePath, root } = ctx;
  return glob.sync(
    (root === '.' || root === '' ? '' : root + '/') + '**/*.{ts,tsx}',
    {
      cwd: nodePath,
    },
  );
}
