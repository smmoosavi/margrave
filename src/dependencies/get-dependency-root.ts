import type { DependenciesContext } from './dependencies-context.ts';

export function getDependencyRoot(ctx: DependenciesContext) {
  if (ctx.dependency.startsWith('.')) {
    return ctx.filePath.split('/')[0] ?? '';
  }
  return ctx.dependency.split('/')[0] ?? '';
}
