import { globSync } from 'node:fs';
import type { AppContext } from '../app/app-context.ts';

export function getTsFiles(ctx: AppContext): string[] {
  const { nodePath, root } = ctx;
  return globSync(
    (root === '.' || root === '' ? '' : root + '/') + '**/*.{ts,tsx}',
    {
      cwd: nodePath,
    },
  )
    .map((file) => file.replaceAll('\\', '/'))
    .sort((a, b) => a.localeCompare(b));
}
