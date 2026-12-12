import type { AppContext } from './app-context.ts';

export function getAppContext(nodePath: string, root: string = ''): AppContext {
  return { nodePath, root: root || '.' };
}
