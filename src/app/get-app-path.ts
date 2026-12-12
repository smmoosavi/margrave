import path from 'path';
import type { AppContext } from './app-context.ts';

export function getAppPath(ctx: AppContext) {
  const { nodePath } = ctx;
  return path.join(nodePath, '.');
}
