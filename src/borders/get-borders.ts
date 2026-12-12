import { globSync } from 'node:fs';
import { posix } from 'node:path';
import type { AppContext } from '../app/app-context.ts';

export function getBorders(ctx: AppContext): string[] {
  const { nodePath, root } = ctx;
  return globSync(
    (root === '.' || root === '' ? '' : root + '/') + '**/index.ts',
    {
      cwd: nodePath,
    },
  ).map((file) => posix.dirname(file.replaceAll('\\', '/')));
}
